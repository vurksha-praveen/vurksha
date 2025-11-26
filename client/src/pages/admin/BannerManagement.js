import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Save, 
  X,
  Upload,
  Download,
  Filter,
  BarChart3,
  Calendar,
  Image as ImageIcon,
  Monitor,
  Tablet,
  Smartphone,
  Copy,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const BannerManagement = () => {
  const [banners, setBanners] = useState([]);
  const [filteredBanners, setFilteredBanners] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPosition, setFilterPosition] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedBanners, setSelectedBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    description: '',
    desktopImage: '',
    tabletImage: '',
    mobileImage: '',
    ctaText: '',
    ctaLink: '',
    position: 'hero',
    isActive: true,
    priority: 1,
    startDate: '',
    endDate: '',
    targetAudience: 'all',
    backgroundColor: '#ffffff',
    textColor: '#000000',
    overlay: true,
    overlayOpacity: 0.3
  });

  const positions = [
    { value: 'hero', label: 'Hero Section' },
    { value: 'header', label: 'Header Banner' },
    { value: 'sidebar', label: 'Sidebar Banner' },
    { value: 'footer', label: 'Footer Banner' },
    { value: 'popup', label: 'Popup Banner' },
    { value: 'category', label: 'Category Banner' }
  ];

  const targetAudiences = [
    { value: 'all', label: 'All Users' },
    { value: 'new', label: 'New Users' },
    { value: 'returning', label: 'Returning Users' },
    { value: 'premium', label: 'Premium Users' }
  ];

  useEffect(() => {
    loadBanners();
  }, []);

  useEffect(() => {
    filterBanners();
  }, [banners, searchQuery, filterStatus, filterPosition]);

  const loadBanners = () => {
    const sampleBanners = [
      {
        id: 'BNR001',
        title: 'Fresh Organic Fruits',
        subtitle: 'Up to 30% OFF on Premium Quality Fruits',
        description: 'Get the freshest organic fruits delivered to your doorstep',
  desktopImage: '/images/banners/default-banner.jpg',
  tabletImage: '/images/banners/default-banner.jpg',
  mobileImage: '/images/banners/default-banner.jpg',
        ctaText: 'Shop Now',
        ctaLink: '/products?category=fruits',
        position: 'hero',
        isActive: true,
        priority: 1,
        startDate: '2025-11-01',
        endDate: '2025-12-31',
        targetAudience: 'all',
        backgroundColor: '#f8f9fa',
        textColor: '#212529',
        overlay: true,
        overlayOpacity: 0.4,
        clicks: 1250,
        impressions: 15000,
        createdAt: '2025-11-01T10:00:00Z',
        updatedAt: '2025-11-01T10:00:00Z'
      },
      {
        id: 'BNR002',
        title: 'Farm Fresh Vegetables',
        subtitle: 'Direct from Farm to Your Table',
        description: 'Premium quality vegetables at best prices',
  desktopImage: '/images/banners/default-banner.jpg',
  tabletImage: '/images/banners/default-banner.jpg',
  mobileImage: '/images/banners/default-banner.jpg',
        ctaText: 'Explore',
        ctaLink: '/products?category=vegetables',
        position: 'hero',
        isActive: true,
        priority: 2,
        startDate: '2025-11-01',
        endDate: '2025-12-31',
        targetAudience: 'all',
        backgroundColor: '#e8f5e8',
        textColor: '#2d5a2d',
        overlay: true,
        overlayOpacity: 0.3,
        clicks: 980,
        impressions: 12000,
        createdAt: '2025-11-01T11:00:00Z',
        updatedAt: '2025-11-01T11:00:00Z'
      }
    ];
    setBanners(sampleBanners);
  };

  const filterBanners = () => {
    let filtered = banners;
    
    if (searchQuery) {
      filtered = filtered.filter(banner =>
        banner.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        banner.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        banner.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(banner => 
        filterStatus === 'active' ? banner.isActive : !banner.isActive
      );
    }
    
    if (filterPosition !== 'all') {
      filtered = filtered.filter(banner => banner.position === filterPosition);
    }
    
    // Sort banners
    filtered.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    
    setFilteredBanners(filtered);
  };

  const handleCreateBanner = () => {
    if (!newBanner.title || !newBanner.desktopImage) {
      toast.error('Please fill in required fields (title and desktop image)');
      return;
    }

    const banner = {
      ...newBanner,
      id: `BNR${Date.now()}`,
      clicks: 0,
      impressions: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setBanners([...banners, banner]);
    resetNewBanner();
    setShowCreateModal(false);
    toast.success('Banner created successfully!');
  };

  const handleEditBanner = (banner) => {
    setSelectedBanner(banner);
    setNewBanner({ ...banner });
    setShowEditModal(true);
  };

  const handleUpdateBanner = () => {
    if (!newBanner.title || !newBanner.desktopImage) {
      toast.error('Please fill in required fields (title and desktop image)');
      return;
    }

    const updatedBanners = banners.map(banner =>
      banner.id === selectedBanner.id 
        ? { ...newBanner, updatedAt: new Date().toISOString() } 
        : banner
    );
    setBanners(updatedBanners);
    resetNewBanner();
    setShowEditModal(false);
    setSelectedBanner(null);
    toast.success('Banner updated successfully!');
  };

  const handleDeleteBanner = (banner) => {
    setSelectedBanner(banner);
    setShowDeleteModal(true);
  };

  const confirmDeleteBanner = () => {
    const updatedBanners = banners.filter(banner => banner.id !== selectedBanner.id);
    setBanners(updatedBanners);
    setShowDeleteModal(false);
    setSelectedBanner(null);
    toast.success('Banner deleted successfully!');
  };

  const handleToggleStatus = (banner) => {
    const updatedBanners = banners.map(b =>
      b.id === banner.id ? { ...b, isActive: !b.isActive, updatedAt: new Date().toISOString() } : b
    );
    setBanners(updatedBanners);
    toast.success(`Banner ${banner.isActive ? 'deactivated' : 'activated'} successfully!`);
  };

  const handleDuplicateBanner = (banner) => {
    const duplicatedBanner = {
      ...banner,
      id: `BNR${Date.now()}`,
      title: `${banner.title} (Copy)`,
      isActive: false,
      clicks: 0,
      impressions: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setBanners([...banners, duplicatedBanner]);
    toast.success('Banner duplicated successfully!');
  };

  const resetNewBanner = () => {
    setNewBanner({
      title: '',
      subtitle: '',
      description: '',
      desktopImage: '',
      tabletImage: '',
      mobileImage: '',
      ctaText: '',
      ctaLink: '',
      position: 'hero',
      isActive: true,
      priority: 1,
      startDate: '',
      endDate: '',
      targetAudience: 'all',
      backgroundColor: '#ffffff',
      textColor: '#000000',
      overlay: true,
      overlayOpacity: 0.3
    });
  };

  const exportBanners = () => {
    const dataStr = JSON.stringify(banners, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `banners_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast.success('Banners exported successfully!');
  };

  const getDeviceIcon = (device) => {
    switch(device) {
      case 'desktop': return <Monitor className="w-4 h-4" />;
      case 'tablet': return <Tablet className="w-4 h-4" />;
      case 'mobile': return <Smartphone className="w-4 h-4" />;
      default: return <ImageIcon className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banner Management</h1>
          <p className="text-gray-600">Create and manage website banners</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={exportBanners}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Banner</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Banners</p>
              <p className="text-2xl font-bold text-gray-900">{banners.length}</p>
            </div>
            <ImageIcon className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Banners</p>
              <p className="text-2xl font-bold text-green-600">{banners.filter(b => b.isActive).length}</p>
            </div>
            <ToggleRight className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Clicks</p>
              <p className="text-2xl font-bold text-purple-600">
                {banners.reduce((sum, b) => sum + (b.clicks || 0), 0)}
              </p>
            </div>
            <BarChart3 className="w-8 h-8 text-purple-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Impressions</p>
              <p className="text-2xl font-bold text-orange-600">
                {banners.reduce((sum, b) => sum + (b.impressions || 0), 0)}
              </p>
            </div>
            <Eye className="w-8 h-8 text-orange-600" />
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
              placeholder="Search banners..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            value={filterPosition}
            onChange={(e) => setFilterPosition(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Positions</option>
            {positions.map(pos => (
              <option key={pos.value} value={pos.value}>{pos.label}</option>
            ))}
          </select>
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="title-asc">Title A-Z</option>
            <option value="title-desc">Title Z-A</option>
            <option value="priority-asc">Priority Low-High</option>
            <option value="priority-desc">Priority High-Low</option>
          </select>
        </div>
      </div>

      {/* Banners Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredBanners.map((banner) => (
          <div key={banner.id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="relative">
              <img
                src={banner.desktopImage || '/images/banners/default-banner.jpg'}
                alt={banner.title}
                className="w-full h-48 object-cover"
              />
              <div className="absolute top-2 right-2 flex space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  banner.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {banner.isActive ? 'Active' : 'Inactive'}
                </span>
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {positions.find(p => p.value === banner.position)?.label}
                </span>
              </div>
              {banner.overlay && (
                <div 
                  className="absolute inset-0 bg-black"
                  style={{ opacity: banner.overlayOpacity }}
                ></div>
              )}
            </div>
            
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-1">{banner.title}</h3>
              <p className="text-sm text-gray-600 mb-2">{banner.subtitle}</p>
              
              {/* Device Images */}
              <div className="flex space-x-2 mb-3">
                {banner.desktopImage && (
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    {getDeviceIcon('desktop')}
                    <span>Desktop</span>
                  </div>
                )}
                {banner.tabletImage && (
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    {getDeviceIcon('tablet')}
                    <span>Tablet</span>
                  </div>
                )}
                {banner.mobileImage && (
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    {getDeviceIcon('mobile')}
                    <span>Mobile</span>
                  </div>
                )}
              </div>
              
              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-gray-500">Clicks</p>
                  <p className="font-semibold">{banner.clicks || 0}</p>
                </div>
                <div>
                  <p className="text-gray-500">Impressions</p>
                  <p className="font-semibold">{banner.impressions || 0}</p>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditBanner(banner)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDuplicateBanner(banner)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleToggleStatus(banner)}
                    className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                    title={banner.isActive ? 'Deactivate' : 'Activate'}
                  >
                    {banner.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleDeleteBanner(banner)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-xs text-gray-500">
                  Priority: {banner.priority}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredBanners.length === 0 && (
        <div className="text-center py-12">
          <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No banners found</p>
        </div>
      )}

      {/* Create/Edit Modal would go here - truncated for brevity */}
      {/* Delete Confirmation Modal would go here - truncated for brevity */}
    </div>
  );
};

export default BannerManagement;
