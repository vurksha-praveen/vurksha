import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Package, 
  Save, 
  X,
  Eye,
  Star,
  Gift,
  Filter,
  Download,
  Upload,
  Copy,
  BarChart3
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import useComboStore from '../../store/comboStore';
import useProductStore from '../../store/productStore';

const ComboManagement = () => {
  const { combos, loading, initCombos, addCombo, updateCombo, deleteCombo } = useComboStore();
  const { products: allProducts = [], initProducts } = useProductStore();
  const [filteredCombos, setFilteredCombos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCombo, setSelectedCombo] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [selectedCombos, setSelectedCombos] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [newCombo, setNewCombo] = useState({
    name: '',
    description: '',
    items: [],
    image: '',
    isActive: true,
    category: 'mixed',
    price: 0,
    stock: 0
  });

  const categories = ['mixed', 'vegetables', 'fruits', 'dairy', 'seasonal'];

  const availableProducts = useMemo(() => {
    if (!Array.isArray(allProducts)) return [];

    return allProducts
      .filter((product) => (product?.category || '').toLowerCase() !== 'combo')
      .map((product) => ({
        id: product._id || product.id,
        name: product.name,
        price: product.price ?? product.basePrice ?? 0,
        unit: product.unitType || product.unit || product.defaultUnit || 'unit',
        image: product.images?.[0]?.url || product.image || '/images/products/default-product.jpg'
      }));
  }, [allProducts]);

  const filteredAvailableProducts = useMemo(() => {
    if (!productSearch) return availableProducts;
    return availableProducts.filter((product) =>
      product.name.toLowerCase().includes(productSearch.toLowerCase())
    );
  }, [availableProducts, productSearch]);

  useEffect(() => {
    if (!combos || combos.length === 0) {
      initCombos();
    }
  }, [initCombos, combos]);

  useEffect(() => {
    if (!allProducts || allProducts.length === 0) {
      initProducts?.();
    }
  }, [allProducts, initProducts]);

  useEffect(() => {
    filterCombos();
  }, [combos, searchQuery]);

  // loadCombos is now handled by the combo store

  const filterCombos = () => {
    let filtered = combos;
    if (searchQuery) {
      filtered = filtered.filter(combo =>
        combo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        combo.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredCombos(filtered);
  };

  const handleCreateCombo = async () => {
    if (!newCombo.name) {
      toast.error('Please enter a combo name');
      return;
    }

    try {
      const payload = {
        name: newCombo.name,
        description: newCombo.description,
        category: newCombo.category || 'mixed',
        items: newCombo.items || [],
        price: Number(newCombo.price || 0),
        stock: Number(newCombo.stock || 0),
        image: newCombo.image || '',
        isActive: newCombo.isActive !== false
      };
      
      const result = await addCombo(payload);
      if (result.success) {
        toast.success('Combo created successfully');
        setShowCreateModal(false);
        resetNewCombo();
      } else {
        toast.error(result.error || 'Failed to create combo');
      }
    } catch (err) {
      console.error('Create combo error', err);
      toast.error('Failed to create combo');
    }
  };

  const resetNewCombo = () => {
    setNewCombo({
      name: '',
      description: '',
      items: [],
      price: 0,
      image: '',
      isActive: true,
      category: 'mixed',
      stock: 0
    });
  };

  const addItemToCombo = (product) => {
    const existingItem = newCombo.items.find(item => item.name === product.name);
    if (existingItem) {
      toast.error('Item already added to combo');
      return;
    }

    const newItem = { name: product.name, quantity: `1 ${product.unit}` };
    const updatedItems = [...newCombo.items, newItem];
    
    setNewCombo({
      ...newCombo,
      items: updatedItems
    });
  };

  const removeItemFromCombo = (productName) => {
    const updatedItems = newCombo.items.filter(item => item.name !== productName);
    setNewCombo({ ...newCombo, items: updatedItems });
  };

  // Enhanced CRUD Functions
  const handleEditCombo = (combo) => {
    setSelectedCombo(combo);
    setNewCombo({
      ...combo,
      stock: typeof combo.stock === 'number' ? combo.stock : 0
    });
    setShowEditModal(true);
  };

  const handleUpdateCombo = async () => {
    if (!selectedCombo?._id) {
      toast.error('Invalid combo selection');
      return;
    }
    try {
      const payload = {
        name: newCombo.name,
        description: newCombo.description,
        category: newCombo.category || 'mixed',
        items: newCombo.items || [],
        price: Number(newCombo.price || 0),
        stock: Number(newCombo.stock || 0),
        image: newCombo.image || '',
        isActive: newCombo.isActive !== false
      };
      
      const result = await updateCombo(selectedCombo._id, payload);
      if (result.success) {
        toast.success('Combo updated successfully');
        setShowEditModal(false);
        setSelectedCombo(null);
        resetNewCombo();
      } else {
        toast.error(result.error || 'Failed to update combo');
      }
    } catch (err) {
      console.error('Update combo error', err);
      toast.error('Failed to update combo');
    }
  };

  const handleDeleteCombo = (combo) => {
    setSelectedCombo(combo);
    setShowDeleteModal(true);
  };

  const confirmDeleteCombo = async () => {
    if (!selectedCombo?._id) return;
    try {
      const result = await deleteCombo(selectedCombo._id);
      if (result.success) {
        toast.success('Combo deleted successfully');
      } else {
        toast.error(result.error || 'Failed to delete combo');
      }
    } catch (err) {
      console.error('Delete combo error', err);
      toast.error('Failed to delete combo');
    } finally {
      setShowDeleteModal(false);
      setSelectedCombo(null);
    }
  };

  const handleBulkDelete = async () => {
    try {
      for (const comboId of selectedCombos) {
        await deleteCombo(comboId);
      }
      setSelectedCombos([]);
      setShowBulkActions(false);
      toast.success(`${selectedCombos.length} combos deleted successfully!`);
    } catch (err) {
      toast.error('Failed to delete some combos');
    }
  };

  const handleBulkStatusChange = async (status) => {
    try {
      for (const comboId of selectedCombos) {
        const combo = combos.find(c => c._id === comboId);
        if (combo) {
          await updateCombo(comboId, { ...combo, isActive: status });
        }
      }
      setSelectedCombos([]);
      setShowBulkActions(false);
      toast.success(`${selectedCombos.length} combos ${status ? 'activated' : 'deactivated'} successfully!`);
    } catch (err) {
      toast.error('Failed to update combo status');
    }
  };

  const handleDuplicateCombo = async (combo) => {
    try {
      const duplicatedCombo = {
        name: `${combo.name} (Copy)`,
        description: combo.description,
        category: combo.category,
        items: combo.items,
        price: combo.price,
        image: combo.image,
        isActive: combo.isActive,
        stock: typeof combo.stock === 'number' ? combo.stock : 0
      };
      const result = await addCombo(duplicatedCombo);
      if (result.success) {
        toast.success('Combo duplicated successfully!');
      } else {
        toast.error(result.error || 'Failed to duplicate combo');
      }
    } catch (err) {
      toast.error('Failed to duplicate combo');
    }
  };

  const exportCombos = () => {
    const dataStr = JSON.stringify(combos, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `combos_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast.success('Combos exported successfully!');
  };

  const handleSort = (field) => {
    const newOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortBy(field);
    setSortOrder(newOrder);
    
    const sorted = [...filteredCombos].sort((a, b) => {
      if (newOrder === 'asc') {
        return a[field] > b[field] ? 1 : -1;
      } else {
        return a[field] < b[field] ? 1 : -1;
      }
    });
    setFilteredCombos(sorted);
  };

  const handleFilter = (category) => {
    setFilterCategory(category);
    let filtered = combos;
    
    if (category !== 'all') {
      filtered = filtered.filter(combo => combo.category === category);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(combo =>
        combo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        combo.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredCombos(filtered);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Combo Management</h1>
          <p className="text-gray-600">Create and manage product combos</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Combo</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search combos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Combos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCombos.map((combo) => (
          <div key={combo._id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="relative">
              <img
                src={combo.image || (combo.images && combo.images[0]?.url) || '/images/combos/default-combo.jpg'}
                alt={combo.name}
                className="w-full h-48 object-cover"
              />
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  combo.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {combo.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div className="p-4">
              <h3 className="font-semibold text-lg mb-2">{combo.name}</h3>
              <p className="text-gray-600 text-sm mb-3">{combo.description}</p>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Combo Price:</span>
                  <span className="text-lg font-bold text-green-600">₹{combo.price}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Available Quantity:</span>
                  <span className="text-base font-semibold text-gray-800">{combo.stock ?? 0}</span>
                </div>
                {Array.isArray(combo.items) && combo.items.length > 0 && (
                  <div className="text-sm text-gray-600">
                    <div className="font-medium mb-1">Includes:</div>
                    <ul className="list-disc list-inside">
                      {combo.items.slice(0, 5).map((item, idx) => (
                        <li key={idx}>{item.name} — {item.quantity}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setSelectedCombo(combo);
                    setNewCombo({
                      name: combo.name,
                      description: combo.description || '',
                      items: Array.isArray(combo.items) ? combo.items : [],
                      price: combo.price || 0,
                      image: combo.image || (combo.images && combo.images[0]?.url) || '',
                      isActive: combo.isActive !== false,
                      category: combo.category || 'mixed',
                      stock: typeof combo.stock === 'number' ? combo.stock : 0
                    });
                    setShowEditModal(true);
                  }}
                  className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 flex items-center justify-center space-x-1"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedCombo(combo);
                    setShowDeleteModal(true);
                  }}
                  className="flex-1 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 flex items-center justify-center space-x-1"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Combo Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Create New Combo</h2>
              <button onClick={() => setShowCreateModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Combo Name</label>
                <input
                  type="text"
                  value={newCombo.name}
                  onChange={(e) => setNewCombo({...newCombo, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={newCombo.description}
                  onChange={(e) => setNewCombo({...newCombo, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Add Products</label>
                <div className="mb-3">
                  <button
                    onClick={() => {
                      // Add all available products at once
                      const allItems = availableProducts.map(product => ({
                        name: product.name,
                        quantity: `1 ${product.unit}`
                      }));
                      setNewCombo({ ...newCombo, items: allItems });
                      toast.success('All products added to combo!');
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg mr-2"
                  >
                    Add All Products
                  </button>
                  <button
                    onClick={() => setNewCombo({ ...newCombo, items: [] })}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
                  >
                    Clear All
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {availableProducts.map((product) => {
                    const isAdded = newCombo.items.some(item => item.name === product.name);
                    return (
                      <button
                        key={product.id}
                        onClick={() => isAdded ? removeItemFromCombo(product.name) : addItemToCombo(product)}
                        className={`p-2 border rounded-lg text-left transition-colors ${
                          isAdded
                            ? 'border-green-500 bg-green-50 text-green-700'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-gray-500">₹{product.price}/{product.unit}</div>
                        {isAdded && <div className="text-xs text-green-600 mt-1">✓ Added</div>}
                      </button>
                    );
                  })}
                </div>

                {newCombo.items.length > 0 && (
                  <div className="border rounded-lg p-3">
                    <h4 className="font-medium mb-2">Selected Items ({newCombo.items.length}):</h4>
                    {newCombo.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center py-1">
                        <span>{item.name} ({item.quantity})</span>
                        <button 
                          onClick={() => {
                            const updatedItems = newCombo.items.filter((_, i) => i !== index);
                            setNewCombo({ ...newCombo, items: updatedItems });
                          }}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-medium">
                        <span>Total Items: {newCombo.items.length}</span>
                        <span className="text-gray-600">Set Combo Price below</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Combo Price (₹)</label>
                <input
                  type="number"
                  value={newCombo.price}
                  onChange={(e) => setNewCombo({...newCombo, price: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter combo price"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Available Quantity</label>
                <input
                  type="number"
                  min="0"
                  value={newCombo.stock}
                  onChange={(e) => setNewCombo({ ...newCombo, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter available quantity"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Image URL (Optional)</label>
                <input
                  type="url"
                  value={newCombo.image}
                  onChange={(e) => setNewCombo({...newCombo, image: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateCombo}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Create Combo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Combo Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Edit Combo</h2>
              <button onClick={() => setShowEditModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Combo Name</label>
                <input
                  type="text"
                  value={newCombo.name}
                  onChange={(e) => setNewCombo({...newCombo, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={newCombo.description}
                  onChange={(e) => setNewCombo({...newCombo, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Current Products in Combo</label>
                {newCombo.items && newCombo.items.length > 0 ? (
                  <div className="border rounded-lg p-3 mb-4">
                    <h4 className="font-medium mb-2">Selected Items ({newCombo.items.length}):</h4>
                    {newCombo.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center py-1">
                        <span>{item.name} ({item.quantity})</span>
                        <button 
                          onClick={() => {
                            const updatedItems = newCombo.items.filter((_, i) => i !== index);
                            setNewCombo({ ...newCombo, items: updatedItems });
                          }}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-medium">
                        <span>Total Items: {newCombo.items.length}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-500 text-sm mb-4 p-3 border rounded-lg bg-gray-50">
                    No products currently in this combo. Add products below.
                  </div>
                )}

                <label className="block text-sm font-medium mb-2">Add/Remove Products</label>
                <div className="mb-3">
                  <button
                    onClick={() => {
                      if (availableProducts.length === 0) {
                        toast.error('No products available to add');
                        return;
                      }
                      const existingNames = new Set(newCombo.items.map(item => item.name));
                      const allItems = availableProducts
                        .filter(product => !existingNames.has(product.name))
                        .map(product => ({
                          name: product.name,
                          quantity: `1 ${product.unit}`
                        }));
                      setNewCombo({ ...newCombo, items: [...newCombo.items, ...allItems] });
                      toast.success('All available products added to combo!');
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg mr-2 disabled:opacity-50"
                    disabled={availableProducts.length === 0}
                  >
                    Add All Available Products
                  </button>
                  <button
                    onClick={() => setNewCombo({ ...newCombo, items: [] })}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                  >
                    Remove All Products
                  </button>
                </div>
                {filteredAvailableProducts.length === 0 ? (
                  <div className="text-sm text-gray-500 border rounded-lg p-3 bg-gray-50">
                    No products found. Use inventory management to add products first.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {filteredAvailableProducts.map((product) => {
                      const isAdded = newCombo.items.some(item => item.name === product.name);
                      return (
                        <button
                          key={product.id}
                          onClick={() => isAdded ? removeItemFromCombo(product.name) : addItemToCombo(product)}
                          className={`p-2 border rounded-lg text-left transition-colors ${
                            isAdded
                              ? 'border-green-500 bg-green-50 text-green-700'
                              : 'border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className="font-medium">{product.name}</div>
                          <div className="text-sm text-gray-500">₹{product.price}/{product.unit}</div>
                          {isAdded && <div className="text-xs text-green-600 mt-1">✓ In Combo</div>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Combo Price (₹)</label>
                <input
                  type="number"
                  value={newCombo.price}
                  onChange={(e) => setNewCombo({...newCombo, price: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter combo price"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Available Quantity</label>
                <input
                  type="number"
                  min="0"
                  value={newCombo.stock}
                  onChange={(e) => setNewCombo({ ...newCombo, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter available quantity"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Image URL (Optional)</label>
                <input
                  type="url"
                  value={newCombo.image}
                  onChange={(e) => setNewCombo({...newCombo, image: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateCombo}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Update Combo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-red-600">Delete Combo</h2>
              <button onClick={() => setShowDeleteModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-gray-700">
                Are you sure you want to delete the combo <strong>"{selectedCombo?.name}"</strong>?
              </p>
              <p className="text-sm text-gray-500 mt-2">
                This action cannot be undone. The combo will be permanently removed from the system.
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteCombo}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Delete Combo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComboManagement;
