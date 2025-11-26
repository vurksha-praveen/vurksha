import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Filter, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Package,
  Plus,
  Minus,
  RefreshCw,
  Download,
  Upload,
  Edit,
  Trash2,
  Eye,
  Save,
  X,
  CheckSquare,
  Square
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import Pagination from '../../components/admin/Pagination';

const InventoryManagement = () => {

  const [inventory, setInventory] = useState([]);
  const [filteredInventory, setFilteredInventory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [updateQuantity, setUpdateQuantity] = useState('');
  const [updateType, setUpdateType] = useState('add');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: 'vegetables',
    subcategory: '',
    basePrice: 0,
    stock: 0,
    unit: 'kg',
    tags: '',
    isOrganic: false,
    isFeatured: false,
    shelfLife: 7,
    image: ''
  });
  const [editProduct, setEditProduct] = useState({});

  const stockFilters = ['all', 'in-stock', 'low-stock', 'out-of-stock'];
  const categories = ['all', 'vegetables', 'fruits', 'leafy-greens', 'dairy', 'combo'];

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    filterInventory();
  }, [inventory, searchQuery, stockFilter, categoryFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, stockFilter, categoryFilter]);

  useEffect(() => {
    if (itemsPerPage === 'all') {
      if (currentPage !== 1) {
        setCurrentPage(1);
      }
      return;
    }

    const perPageValue = Number(itemsPerPage) || 1;
    const totalPages = Math.max(1, Math.ceil(filteredInventory.length / perPageValue));

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [filteredInventory.length, itemsPerPage, currentPage]);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/inventory', {
        params: { limit: 'all' }
      });
      const payload = response?.data ?? {};
      const success = payload.status === 'success' || payload.success === true;

      if (success) {
        const serverProducts = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.products)
            ? payload.products
            : [];

        if (!Array.isArray(payload.data) && !Array.isArray(payload.products)) {
          console.warn('InventoryManagement: inventory response missing products array, defaulting to []');
        }

        const inventoryData = serverProducts.map(product => {
          const basePrice = Number(product?.basePrice ?? 0);
          const stock = Number(product?.stock ?? 0);
          const expiryISO = product?.expiryDate
            ? new Date(product.expiryDate).toISOString()
            : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

          return {
            id: product?._id,
            productId: product?._id,
            productName: product?.name ?? 'Unnamed Product',
            category: product?.category ?? 'uncategorized',
            currentStock: stock,
            minStockLevel: 10,
            maxStockLevel: 100,
            unit: product?.unit || 'kg',
            costPrice: Math.round(basePrice * 0.7),
            sellingPrice: basePrice,
            supplier: product?.farmer?.farmName || 'Unknown Supplier',
            location: 'Warehouse A',
            expiryDate: expiryISO.split('T')[0],
            image: Array.isArray(product?.images) && product.images.length > 0
              ? (product.images[0]?.url || product.images[0])
              : null,
            variants: Array.isArray(product?.variants) ? product.variants : [],
            status: stock > 10 ? 'in-stock' : stock > 0 ? 'low-stock' : 'out-of-stock',
            isActive: product?.isActive ?? true,
            isFeatured: product?.isFeatured ?? false
          };
        });

        setInventory(inventoryData);
      } else {
        toast.error('Failed to load inventory');
        setInventory([]);
      }
    } catch (error) {
      console.error('Error loading inventory:', error);
      toast.error('Failed to load inventory from server');
      setInventory([]);
    } finally {
      setLoading(false);
    }
  };

  const filterInventory = () => {
    let filtered = inventory;

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(item => item.category === categoryFilter);
    }

    if (stockFilter !== 'all') {
      filtered = filtered.filter(item => item.status === stockFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredInventory(filtered);
  };

  const handleItemsPerPageChange = useCallback((value, newPage) => {
    setItemsPerPage(value);
    setCurrentPage(newPage);
  }, []);

  const totalInventory = filteredInventory.length;
  const isAllItems = itemsPerPage === 'all';
  const perPage = isAllItems ? (totalInventory || 1) : (Number(itemsPerPage) || 1);
  const startIndex = isAllItems ? 0 : (currentPage - 1) * perPage;
  const paginatedInventory = isAllItems
    ? filteredInventory
    : filteredInventory.slice(startIndex, startIndex + perPage);
  const totalPages = isAllItems ? 1 : Math.max(1, Math.ceil(totalInventory / perPage));

  const getStockStatus = (item) => {
    if (item.currentStock === 0) return 'out-of-stock';
    if (item.currentStock <= item.minStockLevel) return 'low-stock';
    return 'in-stock';
  };

  const getStockColor = (status) => {
    switch (status) {
      case 'in-stock': return 'bg-green-100 text-green-800';
      case 'low-stock': return 'bg-yellow-100 text-yellow-800';
      case 'out-of-stock': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStockIcon = (status) => {
    switch (status) {
      case 'in-stock': return <Package className="w-4 h-4" />;
      case 'low-stock': return <AlertTriangle className="w-4 h-4" />;
      case 'out-of-stock': return <AlertTriangle className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const handleUpdateStock = (item) => {
    setSelectedItem(item);
    setUpdateQuantity('');
    setUpdateType('add');
    setShowUpdateModal(true);
  };

  const handleCreateProduct = async () => {
    if (!newProduct.name || !newProduct.description || !newProduct.basePrice) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      
      // Get farmer ID
      const farmersResponse = await api.get('/farmers');
      let farmerId = null;
      if (farmersResponse.data.status === 'success' && farmersResponse.data.data.length > 0) {
        farmerId = farmersResponse.data.data[0]._id;
      }

      const productData = {
        name: newProduct.name,
        description: newProduct.description,
        category: newProduct.category,
        subcategory: newProduct.subcategory,
        basePrice: parseFloat(newProduct.basePrice),
        stock: parseInt(newProduct.stock),
        unit: newProduct.unit,
        farmer: farmerId,
        tags: newProduct.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        isOrganic: newProduct.isOrganic,
        isFeatured: newProduct.isFeatured,
        shelfLife: parseInt(newProduct.shelfLife),
        isActive: true
      };

      if (newProduct.image) {
        productData.images = [{ url: newProduct.image, publicId: 'manual_upload' }];
      }

      const response = await api.post('/admin/inventory', productData);
      if (response.data.status === 'success') {
        await loadInventory(); // Reload inventory
        setNewProduct({
          name: '',
          description: '',
          category: 'vegetables',
          subcategory: '',
          basePrice: 0,
          stock: 0,
          unit: 'kg',
          tags: '',
          isOrganic: false,
          isFeatured: false,
          shelfLife: 7,
          image: ''
        });
        setShowCreateModal(false);
        toast.success('Product created successfully!');
      }
    } catch (error) {
      console.error('Error creating product:', error);
      toast.error('Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (item) => {
    setEditProduct({ ...item });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!editProduct.productName || !editProduct.supplier) {
      toast.error('Please fill in all required fields');
      return;
    }

    setInventory(inventory.map(item => 
      item.id === editProduct.id 
        ? { ...editProduct, status: getStockStatus(editProduct) }
        : item
    ));
    setShowEditModal(false);
    toast.success('Product updated successfully!');
  };

  const handleDeleteProduct = (item) => {
    setSelectedItem(item);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      const response = await api.delete(`/admin/inventory/${selectedItem.productId}`);
      if (response.data.status === 'success') {
        setInventory(inventory.filter(item => item.id !== selectedItem.id));
        setShowDeleteModal(false);
        toast.success('Product deleted successfully!');
      } else {
        toast.error('Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Failed to delete product');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkDelete = () => {
    if (selectedItems.length === 0) {
      toast.error('Please select items to delete');
      return;
    }
    
    // Get product IDs for selected items
    const productIds = inventory
      .filter(item => selectedItems.includes(item.id))
      .map(item => item.productId);
    
    // Delete via backend API
    (async () => {
      try {
        setLoading(true);
        const response = await api.post('/admin/inventory/bulk-delete', { ids: productIds });
        if (response.data.status === 'success') {
          setInventory(inventory.filter(item => !selectedItems.includes(item.id)));
          const count = selectedItems.length;
          setSelectedItems([]);
          toast.success(`${count} items deleted successfully!`);
        } else {
          toast.error('Failed to delete products');
        }
      } catch (error) {
        console.error('Error bulk deleting products:', error);
        toast.error('Failed to delete products');
      } finally {
        setLoading(false);
      }
    })();
  };

  const toggleSelectItem = (itemId) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const toggleSelectAll = () => {
    const referenceList = paginatedInventory;
    setSelectedItems(
      selectedItems.length === referenceList.length 
        ? [] 
        : referenceList.map(item => item.id)
    );
  };

  const handleClearAllProducts = async () => {
    if (window.confirm('Are you sure you want to clear ALL products? This action cannot be undone.')) {
      try {
        setLoading(true);
        const allIds = inventory.map(item => item.productId);
        if (allIds.length === 0) {
          setInventory([]);
          setFilteredInventory([]);
          toast.success('No products to clear.');
          return;
        }
        const response = await api.post('/admin/inventory/bulk-delete', { ids: allIds });
        if (response.data.status === 'success') {
          setInventory([]);
          setFilteredInventory([]);
          toast.success('All products cleared successfully!');
        } else {
          toast.error('Failed to clear products');
        }
      } catch (error) {
        console.error('Error clearing products:', error);
        toast.error('Failed to clear products');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSaveStockUpdate = async () => {
    if (!updateQuantity || isNaN(updateQuantity)) {
      toast.error('Please enter a valid quantity');
      return;
    }

    try {
      setLoading(true);
      const quantity = parseInt(updateQuantity);
      const newStock = updateType === 'add' 
        ? selectedItem.currentStock + quantity
        : Math.max(0, selectedItem.currentStock - quantity);

      const response = await api.patch(`/admin/inventory/${selectedItem.productId}/stock`, {
        stock: newStock
      });

      if (response.data.status === 'success') {
        await loadInventory(); // Reload inventory
        toast.success(`Stock updated successfully. New quantity: ${newStock} ${selectedItem.unit}`);
        setShowUpdateModal(false);
        setSelectedItem(null);
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      toast.error('Failed to update stock');
    } finally {
      setLoading(false);
    }
  };

  const calculateInventoryValue = () => {
    return inventory.reduce((total, item) => total + (item.currentStock * item.costPrice), 0);
  };

  const getLowStockItems = () => {
    return inventory.filter(item => item.status === 'low-stock').length;
  };

  const getOutOfStockItems = () => {
    return inventory.filter(item => item.status === 'out-of-stock').length;
  };

  const UpdateStockModal = () => {
    if (!showUpdateModal || !selectedItem) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-md w-full">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Update Stock</h2>
            <p className="text-gray-600">{selectedItem.productName}</p>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Stock: {selectedItem.currentStock} {selectedItem.unit}
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Update Type
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="add"
                    checked={updateType === 'add'}
                    onChange={(e) => setUpdateType(e.target.value)}
                    className="mr-2"
                  />
                  <span className="text-green-600">Add Stock</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="remove"
                    checked={updateType === 'remove'}
                    onChange={(e) => setUpdateType(e.target.value)}
                    className="mr-2"
                  />
                  <span className="text-red-600">Remove Stock</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <input
                type="number"
                value={updateQuantity}
                onChange={(e) => setUpdateQuantity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter quantity"
                min="0"
              />
            </div>

            {updateQuantity && (
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-600">
                  New Stock: {updateType === 'add' 
                    ? selectedItem.currentStock + parseInt(updateQuantity || 0)
                    : Math.max(0, selectedItem.currentStock - parseInt(updateQuantity || 0))
                  } {selectedItem.unit}
                </p>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
            <button
              onClick={() => setShowUpdateModal(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveStockUpdate}
              className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors"
            >
              Update Stock
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
          <p className="text-gray-600">Track and manage your product inventory</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Add Product</span>
          </button>
          <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-5 h-5" />
            <span>Export</span>
          </button>
          <button className="flex items-center space-x-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors">
            <Upload className="w-5 h-5" />
            <span>Import</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Items</p>
              <p className="text-2xl font-bold text-gray-900">{inventory.length}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Low Stock</p>
              <p className="text-2xl font-bold text-yellow-600">{getLowStockItems()}</p>
            </div>
            <div className="p-3 rounded-full bg-yellow-100">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">{getOutOfStockItems()}</p>
            </div>
            <div className="p-3 rounded-full bg-red-100">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Inventory Value</p>
              <p className="text-2xl font-bold text-green-600">₹{calculateInventoryValue().toLocaleString('en-IN')}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products, suppliers, or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {stockFilters.map(filter => (
              <option key={filter} value={filter}>
                {filter === 'all' ? 'All Stock Levels' : filter.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Inventory Items ({totalInventory})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock Levels
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiry
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedInventory.map((item) => {
                const status = getStockStatus(item);
                const isExpiringSoon = new Date(item.expiryDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
                
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{item.productName}</div>
                        <div className="text-sm text-gray-500">{item.supplier}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {item.currentStock} {item.unit}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        Min: {item.minStockLevel} {item.unit}
                      </div>
                      <div className="text-sm text-gray-500">
                        Max: {item.maxStockLevel} {item.unit}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1 w-fit ${getStockColor(status)}`}>
                        {getStockIcon(status)}
                        <span className="capitalize">{status.replace('-', ' ')}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm ${isExpiringSoon ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                        {new Date(item.expiryDate).toLocaleDateString('en-IN')}
                      </div>
                      {isExpiringSoon && (
                        <div className="text-xs text-red-500">Expiring Soon!</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleUpdateStock(item)}
                        className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded flex items-center space-x-1"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Update</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {totalInventory === 0 && (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No inventory items found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </div>
        )}

        {totalInventory > 0 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalInventory}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          </div>
        )}
      </div>

      {/* Update Stock Modal */}
      <UpdateStockModal />

      {/* Create Product Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Add New Product</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter product name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Base Price (₹) *
                  </label>
                  <input
                    type="number"
                    value={newProduct.basePrice}
                    onChange={(e) => setNewProduct({...newProduct, basePrice: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter price"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="vegetables">Vegetables</option>
                    <option value="fruits">Fruits</option>
                    <option value="leafy">Leafy Greens</option>
                    <option value="dairy">Dairy</option>
                    <option value="combo">Combo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter stock quantity"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unit
                  </label>
                  <select
                    value={newProduct.unit}
                    onChange={(e) => setNewProduct({...newProduct, unit: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="kg">Kg</option>
                    <option value="g">Grams</option>
                    <option value="liters">Liters</option>
                    <option value="ml">ML</option>
                    <option value="pieces">Pieces</option>
                    <option value="dozen">Dozen</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shelf Life (days)
                  </label>
                  <input
                    type="number"
                    value={newProduct.shelfLife}
                    onChange={(e) => setNewProduct({...newProduct, shelfLife: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter shelf life in days"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter product description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter image URL"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={newProduct.tags}
                  onChange={(e) => setNewProduct({...newProduct, tags: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., organic, fresh, healthy"
                />
              </div>

              <div className="flex items-center space-x-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={newProduct.isOrganic}
                    onChange={(e) => setNewProduct({...newProduct, isOrganic: e.target.checked})}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Organic</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={newProduct.isFeatured}
                    onChange={(e) => setNewProduct({...newProduct, isFeatured: e.target.checked})}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Featured Product</span>
                </label>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProduct}
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{loading ? 'Creating...' : 'Create Product'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
