import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Shield, 
  Users, 
  Crown,
  UserPlus,
  UserMinus,
  Filter,
  Download,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { adminAPI } from '../../services/api';

const AdminRoles = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const roles = [
    { value: 'user', label: 'User', color: 'blue', icon: Users },
    { value: 'admin', label: 'Admin', color: 'purple', icon: Shield },
    { value: 'super-admin', label: 'Super Admin', color: 'red', icon: Crown }
  ];

  const permissions = {
    user: ['view_products', 'place_orders', 'manage_profile'],
    admin: [
      'view_products', 'place_orders', 'manage_profile',
      'manage_products', 'manage_orders', 'manage_users',
      'view_analytics', 'manage_combos', 'manage_banners',
      'manage_feedback', 'export_data'
    ],
    'super-admin': [
      'view_products', 'place_orders', 'manage_profile',
      'manage_products', 'manage_orders', 'manage_users',
      'view_analytics', 'manage_combos', 'manage_banners',
      'manage_feedback', 'export_data', 'manage_admins',
      'system_settings', 'manage_roles', 'delete_data'
    ]
  };

  useEffect(() => {
    loadUsers();
    getStats();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchQuery, roleFilter, statusFilter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAllUsers();
      if (response.data?.status === 'success') {
        // Transform data to match frontend expectations
        const transformedUsers = response.data.data.map(user => ({
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone || 'N/A',
          role: user.role,
          status: user.isActive ? 'active' : 'inactive',
          joinedAt: user.createdAt,
          lastLogin: user.lastLogin || user.createdAt,
          ordersCount: 0, // This would need to be calculated from orders collection
          totalSpent: 0, // This would need to be calculated from orders collection
          avatar: user.avatar || null
        }));
        setUsers(transformedUsers);
      } else {
        toast.error('Failed to load users');
        setUsers([]);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users from server');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;
    
    if (searchQuery) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }
    
    setFilteredUsers(filtered);
  };

  const handlePromoteUser = (user) => {
    setSelectedUser(user);
    setShowPromoteModal(true);
  };

  const confirmPromotion = async (newRole) => {
    if (!selectedUser) return;

    try {
      console.log('🎯 confirmPromotion called with:', { userId: selectedUser.id, newRole });
      setLoading(true);
      const response = await adminAPI.updateUserRole(selectedUser.id, newRole);
      console.log('📡 Promotion API Response:', response);
      
      if (response.data?.status === 'success') {
        // Update local state
        const updatedUsers = users.map(user =>
          user.id === selectedUser.id 
            ? { 
                ...user, 
                role: newRole,
                promotedAt: new Date().toISOString(),
                promotedBy: 'Current Admin' // In real app, get from auth context
              } 
            : user
        );
        
        setUsers(updatedUsers);
        setShowPromoteModal(false);
        setSelectedUser(null);
        toast.success(`User promoted to ${newRole} successfully!`);
        
        // Refresh stats
        await getStats();
      } else {
        console.log('❌ Promotion API returned error:', response.data);
        toast.error('Failed to update user role');
      }
    } catch (error) {
      console.error('❌ confirmPromotion error:', error);
      console.error('❌ Error response:', error.response?.data);
      toast.error('Failed to update user role');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoteUser = async (user) => {
    if (user.role === 'user') {
      toast.error('User is already at the lowest role level');
      return;
    }

    const newRole = user.role === 'super-admin' ? 'admin' : 'user';
    
    if (window.confirm(`Are you sure you want to demote ${user.name} from ${user.role} to ${newRole}?`)) {
      try {
        console.log('🎯 handleDemoteUser called with:', { userId: user.id, currentRole: user.role, newRole });
        setLoading(true);
        const response = await adminAPI.updateUserRole(user.id, newRole);
        console.log('📡 Demotion API Response:', response);
        
        if (response.data?.status === 'success') {
          const updatedUsers = users.map(u =>
            u.id === user.id 
              ? { 
                  ...u, 
                  role: newRole,
                  demotedAt: new Date().toISOString(),
                  demotedBy: 'Current Admin'
                } 
              : u
          );
          
          setUsers(updatedUsers);
          toast.success(`User demoted to ${newRole} successfully!`);
          
          // Refresh stats
          await getStats();
        } else {
          console.log('❌ Demotion API returned error:', response.data);
          toast.error('Failed to demote user');
        }
      } catch (error) {
        console.error('❌ handleDemoteUser error:', error);
        console.error('❌ Error response:', error.response?.data);
        toast.error('Failed to demote user');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      console.log('🎯 handleStatusChange called with:', { userId, newStatus });
      setLoading(true);
      const response = await adminAPI.toggleUserStatus(userId);
      console.log('📡 API Response:', response);
      
      if (response.data?.status === 'success') {
        const updatedUsers = users.map(user =>
          user.id === userId 
            ? { ...user, status: newStatus } 
            : user
        );
        setUsers(updatedUsers);
        toast.success(`User status updated to ${newStatus}`);
        
        // Refresh stats
        await getStats();
      } else {
        console.log('❌ API returned error:', response.data);
        toast.error('Failed to update user status');
      }
    } catch (error) {
      console.error('❌ handleStatusChange error:', error);
      console.error('❌ Error response:', error.response?.data);
      toast.error('Failed to update user status');
    } finally {
      setLoading(false);
    }
  };

  const exportUsers = () => {
    const dataStr = JSON.stringify(filteredUsers, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `users_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast.success('Users exported successfully!');
  };

  const getRoleInfo = (role) => {
    return roles.find(r => r.value === role) || roles[0];
  };

  const [stats, setStats] = useState({
    total: 0,
    admins: 0,
    superAdmins: 0,
    activeUsers: 0
  });

  const getStats = async () => {
    try {
      const response = await adminAPI.getRoleStats();
      if (response.data?.status === 'success') {
        const data = response.data.data;
        const roleStats = data.byRole || [];
        
        const adminCount = roleStats.find(r => r._id === 'admin')?.count || 0;
        const superAdminCount = roleStats.find(r => r._id === 'super-admin')?.count || 0;
        
        setStats({
          total: data.total || 0,
          admins: adminCount,
          superAdmins: superAdminCount,
          activeUsers: data.active || 0
        });
      }
    } catch (error) {
      console.error('Error fetching role stats:', error);
      // Fallback to local calculation
      const localStats = {
        total: users.length,
        admins: users.filter(u => u.role === 'admin').length,
        superAdmins: users.filter(u => u.role === 'super-admin').length,
        activeUsers: users.filter(u => u.status === 'active').length
      };
      setStats(localStats);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Roles & User Management</h1>
          <p className="text-gray-600">Manage user roles and permissions</p>
        </div>
        <button
          onClick={exportUsers}
          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <Download className="w-4 h-4" />
          <span>Export Users</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <Users className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Admins</p>
              <p className="text-2xl font-bold text-purple-600">{stats.admins}</p>
            </div>
            <Shield className="w-8 h-8 text-purple-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Super Admins</p>
              <p className="text-2xl font-bold text-red-600">{stats.superAdmins}</p>
            </div>
            <Crown className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-green-600">{stats.activeUsers}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Roles</option>
            {roles.map(role => (
              <option key={role.value} value={role.value}>{role.label}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading users...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Activity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user) => {
                  const roleInfo = getRoleInfo(user.role);
                  const IconComponent = roleInfo.icon;
                  
                  return (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                              <Users className="w-5 h-5 text-gray-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                            <div className="text-xs text-gray-400">{user.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${roleInfo.color}-100 text-${roleInfo.color}-800`}>
                            <IconComponent className="w-3 h-3 mr-1" />
                            {roleInfo.label}
                          </span>
                        </div>
                        {user.promotedAt && (
                          <div className="text-xs text-gray-500 mt-1">
                            Promoted: {new Date(user.promotedAt).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {user.status === 'active' ? (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          ) : (
                            <XCircle className="w-3 h-3 mr-1" />
                          )}
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>Last login: {new Date(user.lastLogin).toLocaleDateString()}</div>
                        <div>Orders: {user.ordersCount} | Spent: ₹{user.totalSpent}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {user.role !== 'super-admin' && (
                            <button
                              onClick={() => handlePromoteUser(user)}
                              className="text-green-600 hover:text-green-900"
                              title="Promote User"
                              disabled={loading}
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>
                          )}
                          {user.role !== 'user' && (
                            <button
                              onClick={() => handleDemoteUser(user)}
                              className="text-orange-600 hover:text-orange-900"
                              title="Demote User"
                              disabled={loading}
                            >
                              <UserMinus className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleStatusChange(user.id, user.status === 'active' ? 'inactive' : 'active')}
                            className={`${user.status === 'active' ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                            title={user.status === 'active' ? 'Deactivate' : 'Activate'}
                            disabled={loading}
                          >
                            {user.status === 'active' ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No users found</p>
        </div>
      )}

      {/* Promote User Modal */}
      {showPromoteModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Promote User</h3>
              <button
                onClick={() => setShowPromoteModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Promote <strong>{selectedUser.name}</strong> from <strong>{selectedUser.role}</strong> to:
              </p>
            </div>
            
            <div className="space-y-3">
              {roles
                .filter(role => role.value !== selectedUser.role && role.value !== 'user')
                .map(role => {
                  const IconComponent = role.icon;
                  return (
                    <button
                      key={role.value}
                      onClick={() => confirmPromotion(role.value)}
                      className={`w-full flex items-center space-x-3 p-3 border rounded-lg hover:bg-${role.color}-50 hover:border-${role.color}-200`}
                    >
                      <IconComponent className={`w-5 h-5 text-${role.color}-600`} />
                      <div className="text-left">
                        <div className="font-medium">{role.label}</div>
                        <div className="text-sm text-gray-500">
                          {permissions[role.value].length} permissions
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowPromoteModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRoles;
