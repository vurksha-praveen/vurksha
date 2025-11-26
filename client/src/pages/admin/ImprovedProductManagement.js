import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Upload,
  Save,
  X,
  Package,
  IndianRupee,
  Star,
  AlertCircle,
  Image as ImageIcon,
  Check,
  X as XIcon
} from 'lucide-react';
import { Switch } from '@headlessui/react';
import { toast } from 'react-hot-toast';
import useFormValidation, { validationRules } from '../../hooks/useFormValidation';
import ConfirmationDialog from '../../components/admin/ConfirmationDialog';
import LoadingSpinner, { TableSkeleton } from '../../components/admin/LoadingSpinner';
import Pagination from '../../components/admin/Pagination';
import api from '../../services/api';

// Category normalization helpers (UI and backend mapping)
const normalizeCategoryUI = (v) => {
  const x = (v || '').trim().toLowerCase();
  if (!x) return '';
  if (['leafy', 'leafy greens', 'leafy-greens', 'leafygreens'].includes(x)) return 'leafy greens';
  if (['veg', 'vegetable', 'vegetables'].includes(x)) return 'vegetables';
  if (['fruit', 'fruits'].includes(x)) return 'fruits';
  if (['dairy', 'diary', 'milk'].includes(x)) return 'dairy';
  if (['combo', 'combos', 'comboes'].includes(x)) return 'combo';
  if (['offer', 'offers', 'special offers', 'discount'].includes(x)) return 'offers';
  return x;
};

const toBackendCategory = (ui) => {
  const c = normalizeCategoryUI(ui);
  if (c === 'leafy greens') return 'leafy';
  return c;
};

const ProductManagement = () => {
  // State management
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState('all');
  const [totalItems, setTotalItems] = useState(0);

  // Categories and subcategories
  const categories = [
    { value: 'vegetables', label: 'Vegetables' },
    { value: 'fruits', label: 'Fruits' },
    { value: 'leafy greens', label: 'Leafy Greens' },
    { value: 'dairy', label: 'Dairy' },
    { value: 'combo', label: 'Combo' }
  ];

  const units = ['kg', 'g', 'piece', 'bunch', 'packet', 'liter', 'ml'];

  // Form validation schema
  const productValidationSchema = {
    name: [
      validationRules.required,
      validationRules.minLength(2),
      validationRules.maxLength(100),
      validationRules.noSpecialChars
    ],
    basePrice: [
      validationRules.required,
      validationRules.number,
      validationRules.positiveNumber,
      validationRules.min(0.01)
    ],
    category: [validationRules.required],
    description: [
      validationRules.maxLength(500)
    ],
    stock: [
      validationRules.number,
      validationRules.min(0)
    ],
    weights: [validationRules.required]
  };

  // Form validation hook
  const {
    values: productForm,
    errors: productErrors,
    touched: productTouched,
    isSubmitting,
    handleChange: handleProductChange,
    handleBlur: handleProductBlur,
    reset: resetProductForm,
    handleSubmit: handleProductSubmit,
    setValue: setProductValue,
    setFieldError: setProductFieldError
  } = useFormValidation({
    name: '',
    basePrice: '',
    category: 'vegetables',
    subcategory: '',
    description: '',
    image: '',
    stock: '',
    isActive: true,
    isFeatured: false,
    tags: '',
    weights: [],
    useDynamicPricing: true
  }, productValidationSchema);

  // Weight options by unit
  const weightOptions = {
    kg: [
      { value: '0.25', label: '250g' },
      { value: '0.5', label: '500g' },
      { value: '0.75', label: '750g' },
      { value: '1', label: '1kg' },
      { value: '2', label: '2kg' },
      { value: '5', label: '5kg' },
      { value: '10', label: '10kg' },
      { value: 'custom', label: 'Custom...' }
    ],
    g: [
      { value: '100', label: '100g' },
      { value: '250', label: '250g' },
      { value: '500', label: '500g' },
      { value: '750', label: '750g' },
      { value: '1000', label: '1kg' },
      { value: 'custom', label: 'Custom...' }
    ],
    piece: [
      { value: '1', label: '1 piece' },
      { value: '2', label: '2 pieces' },
      { value: '3', label: '3 pieces' },
      { value: '4', label: '4 pieces' },
      { value: '6', label: '6 pieces' },
      { value: '12', label: '12 pieces' },
      { value: 'custom', label: 'Custom...' }
    ],
    bunch: [
      { value: '1', label: '1 bunch' },
      { value: '2', label: '2 bunches' },
      { value: '3', label: '3 bunches' },
      { value: 'custom', label: 'Custom...' }
    ],
    packet: [
      { value: '1', label: '1 packet' },
      { value: '2', label: '2 packets' },
      { value: '3', label: '3 packets' },
      { value: 'custom', label: 'Custom...' }
    ]
  };

  // Weight form state
  const [weightForm, setWeightForm] = useState({
    weight: '',
    unit: 'kg',
    priceMultiplier: 1,
    customPrice: '',
    showCustomInput: false
  });

  // Toggle dynamic pricing
  const toggleDynamicPricing = (enabled) => {
    setProductValue('useDynamicPricing', enabled);
    
    // If enabling dynamic pricing, recalculate all weights
    if (enabled && productForm.weights?.length > 0) {
      const updatedWeights = productForm.weights.map(weight => ({
        ...weight,
        priceMultiplier: calculatePriceMultiplier(weight.weight, weight.unit),
        customPrice: null
      }));
      setProductValue('weights', updatedWeights);
    }
  };

  // Calculate price multiplier based on weight and unit
  const calculatePriceMultiplier = (weight, unit) => {
    const weightValue = parseFloat(weight) || 0;
    if (weightValue <= 0) return 0;

    // Convert all to grams for consistent calculation
    let weightInGrams = weightValue;
    if (unit === 'kg') weightInGrams = weightValue * 1000;
    else if (unit === 'g') weightInGrams = weightValue;
    else if (unit === 'mg') weightInGrams = weightValue / 1000;
    
    // 1kg = base price, so 500g = 0.5x, 250g = 0.25x, etc.
    return weightInGrams / 1000;
  };

  // Calculate price based on weight and pricing mode
  const calculatePrice = (weight, basePrice) => {
    if (!weight) return 0;
    const base = parseFloat(basePrice) || 0;
    const multiplier = parseFloat(weight.priceMultiplier) || 0;
    
    // If custom price is set, use it, otherwise calculate based on multiplier
    if (weight.customPrice !== null && weight.customPrice !== undefined) {
      return parseFloat(weight.customPrice) || 0;
    }
    
    return base * multiplier;
  };

  // Load products with pagination
  const loadProducts = useCallback(async (page = 1, limit = itemsPerPage) => {
    try {
      setLoading(true);
      const limitParam = limit === 'all' ? 'all' : Number(limit) || 10;
      const response = await api.get(`/admin/inventory?page=${page}&limit=${limitParam}&search=${searchQuery}&category=${categoryFilter}&status=${statusFilter}`);
      
      if (response.data.success) {
        const { products: fetchedProducts = [], total = fetchedProducts.length || 0, currentPage: serverPage = 1, itemsPerPage: serverItemsPerPage } = response.data;

        setProducts(fetchedProducts);
        setTotalItems(total);
        setCurrentPage(serverPage || 1);

        if (limitParam === 'all') {
          setItemsPerPage('all');
        } else if (typeof limitParam === 'number' && !Number.isNaN(limitParam)) {
          setItemsPerPage(serverItemsPerPage || limitParam);
        }
      } else {
        throw new Error(response.data.message || 'Failed to load products');
      }
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
      
      // Fallback to mock data for development
      const mockProducts = generateMockProducts();
      setProducts(mockProducts);
      setTotalItems(mockProducts.length);
      setItemsPerPage('all');
      setCurrentPage(1);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, categoryFilter, statusFilter, itemsPerPage]);

  // Generate mock products for development
  const generateMockProducts = () => {
    return Array.from({ length: 25 }, (_, index) => ({
      id: `PROD${String(index + 1).padStart(3, '0')}`,
      name: `Product ${index + 1}`,
      basePrice: Math.floor(Math.random() * 500) + 50,
      category: categories[Math.floor(Math.random() * categories.length)].value,
      description: `Description for product ${index + 1}`,
      image: '/images/products/tomatoes.jpg',
      stock: Math.floor(Math.random() * 100),
      isActive: Math.random() > 0.2,
      isFeatured: Math.random() > 0.7,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      weights: [
        { weight: '500', unit: 'g', priceMultiplier: 0.6 },
        { weight: '1', unit: 'kg', priceMultiplier: 1 }
      ]
    }));
  };

  // Filter products
  useEffect(() => {
    let filtered = products;

    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(product => normalizeCategoryUI(product.category) === normalizeCategoryUI(categoryFilter));
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(product => 
        statusFilter === 'active' ? product.isActive : !product.isActive
      );
    }

    setFilteredProducts(filtered);
  }, [products, searchQuery, categoryFilter, statusFilter]);

  // Load products on component mount and when filters change
  useEffect(() => {
    loadProducts(currentPage, itemsPerPage);
  }, [loadProducts, currentPage, itemsPerPage]);

  // Handle image upload
  const handleImageUpload = async (file) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, or WebP)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('image', file);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      const response = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.data.success) {
        setProductValue('image', response.data.imageUrl);
        toast.success('Image uploaded successfully');
      } else {
        throw new Error(response.data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
      // For development, use a placeholder
      setProductValue('image', '/images/products/tomatoes.jpg');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Handle drag and drop
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const files = Array.from(e.dataTransfer.files);
  if (files.length > 0) {
    handleImageUpload(files[0]);
  }
};

// Handle weight input changes
const handleWeightInputChange = (field, value) => {
  if (field === 'unit') {
    // Reset weight and showCustomInput when unit changes
    setWeightForm(prev => ({
      ...prev,
      unit: value,
      weight: '',
      showCustomInput: false
    }));
  } else if (field === 'weight') {
    // If 'custom' is selected, show the custom input
    if (value === 'custom') {
      setWeightForm(prev => ({
        ...prev,
        showCustomInput: true,
        weight: ''
      }));
    } else {
      setWeightForm(prev => ({
        ...prev,
        weight: value,
        showCustomInput: false
      }));
    }
  } else {
    // For other fields
    setWeightForm(prev => ({
      ...prev,
      [field]: value
    }));
  }
};

const addWeight = () => {
  if (!weightForm.weight || !weightForm.unit) {
    toast.error('Please fill in weight and unit');
    return;
  }

  const weightValue = parseFloat(weightForm.weight);
  if (isNaN(weightValue) || weightValue <= 0) {
    toast.error('Please enter a valid weight');
    return;
  }

  // Calculate price multiplier based on weight/unit
  const priceMultiplier = calculatePriceMultiplier(weightForm.weight, weightForm.unit);
  
  // If using dynamic pricing, ignore any custom price
  // If not using dynamic pricing, use custom price if provided, otherwise calculate from base price
  const basePrice = parseFloat(productForm.basePrice) || 0;
  let customPrice = productForm.useDynamicPricing 
    ? null 
    : (weightForm.customPrice ? parseFloat(weightForm.customPrice) : basePrice * priceMultiplier);

  const newWeight = {
    weight: weightForm.weight,
    unit: weightForm.unit,
    priceMultiplier: priceMultiplier,
    customPrice: customPrice
  };

  const currentWeights = productForm.weights || [];
  const exists = currentWeights.some(w => 
    w.weight === newWeight.weight && w.unit === newWeight.unit
  );

  if (exists) {
    toast.error('This weight option already exists');
    return;
  }

  setProductValue('weights', [...currentWeights, newWeight]);
  setWeightForm({ 
    weight: '', 
    unit: 'kg', 
    priceMultiplier: 1,
    customPrice: '',
    showCustomInput: false
  });
};

// Reset weight form
const resetWeightForm = () => {
  setWeightForm({
    weight: '',
    unit: 'kg',
    priceMultiplier: 1,
    customPrice: '',
    showCustomInput: false
  });
};

// Update weight's custom price
const updateWeightPrice = (index, price) => {
  const updatedWeights = [...(productForm.weights || [])];
  updatedWeights[index] = {
    ...updatedWeights[index],
    customPrice: price ? parseFloat(price) : null
  };
  setProductValue('weights', updatedWeights);
};

const removeWeight = (index) => {
  const currentWeights = productForm.weights || [];
  setProductValue('weights', currentWeights.filter((_, i) => i !== index));
};

// CRUD operations
const handleCreateProduct = async () => {
  const isValid = await handleProductSubmit(async (formData) => {
    setActionLoading(true);
    try {
      const response = await api.post('/admin/inventory', {
        ...formData,
        category: toBackendCategory(formData.category),
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : []
      });

      if (response.data.success) {
        toast.success('Product created successfully');
        setShowCreateModal(false);
        resetProductForm();
        loadProducts(currentPage, itemsPerPage);
      } else {
        throw new Error(response.data.message || 'Failed to create product');
      }
    } catch (error) {
      console.error('Create product error:', error);
      if (error.response?.data?.errors) {
        // Handle validation errors from server
        Object.entries(error.response.data.errors).forEach(([field, message]) => {
          setProductFieldError(field, message);
        });
      } else {
        toast.error(error.message || 'Failed to create product');
      }
    } finally {
      setActionLoading(false);
    }
  });

  return isValid;
};

const handleEditProduct = async () => {
  const isValid = await handleProductSubmit(async (formData) => {
    setActionLoading(true);
    try {
      const response = await api.put(`/admin/inventory/${selectedProduct.id}`, {
        ...formData,
        category: toBackendCategory(formData.category),
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : []
      });

      if (response.data.success) {
        toast.success('Product updated successfully');
        setShowEditModal(false);
        resetProductForm();
        setSelectedProduct(null);
        loadProducts(currentPage, itemsPerPage);
      } else {
        throw new Error(response.data.message || 'Failed to update product');
      }
    } catch (error) {
      console.error('Update product error:', error);
      if (error.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, message]) => {
          setProductFieldError(field, message);
        });
      } else {
        toast.error(error.message || 'Failed to update product');
      }
    } finally {
      setActionLoading(false);
    }
  });

  return isValid;
};

const handleDeleteProduct = async () => {
  if (!selectedProduct) return;
    setSelectedProduct(product);
    
    // Ensure weights have customPrice and priceMultiplier set
    const processedWeights = (product.weights || []).map(weight => ({
      ...weight,
      customPrice: weight.customPrice !== undefined ? weight.customPrice : null,
      priceMultiplier: weight.priceMultiplier || calculatePriceMultiplier(weight.weight, weight.unit)
    }));
    
    resetProductForm({
      ...product,
      tags: product.tags ? product.tags.join(', ') : '',
      weights: processedWeights,
      useDynamicPricing: product.useDynamicPricing !== false // Default to true if not set
    });
    
    setShowEditModal(true);
  };

  const openDeleteDialog = (product) => {
    setSelectedProduct(product);
    setShowDeleteDialog(true);
  };

  const closeModals = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setShowDeleteDialog(false);
    setSelectedProduct(null);
    resetProductForm();
  };

  // Pagination handlers
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage, newCurrentPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(newCurrentPage);
  };

  const totalPages = itemsPerPage === 'all'
    ? 1
    : Math.max(1, Math.ceil(totalItems / (itemsPerPage || 1)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
          <p className="text-gray-600">Manage your product catalog</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center"
          aria-label="Add new product"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
              Search Products
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or category..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              id="category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => loadProducts(1, itemsPerPage)}
              disabled={loading}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
              aria-label="Refresh products"
            >
              <Filter className="w-5 h-5 mr-2" />
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Products ({totalItems})
          </h2>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6">
              <TableSkeleton rows={5} columns={6} />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="mx-auto text-6xl text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500 mb-6">
                {searchQuery || categoryFilter !== 'all' || statusFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Get started by adding your first product'
                }
              </p>
              {!searchQuery && categoryFilter === 'all' && statusFilter === 'all' && (
                <button
                  onClick={openCreateModal}
                  className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Add First Product
                </button>
              )}
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={product.image || '/images/products/tomatoes.jpg'}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-lg border border-gray-200 mr-4"
                          onError={(e) => {
                            e.currentTarget.src = '/images/products/tomatoes.jpg';
                          }}
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {product.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {product.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                        {product.category.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {product.stock || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        product.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                      {product.isFeatured && (
                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          <Star className="w-3 h-3 mr-1" />
                          Featured
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openDeleteDialog(product)}
                          className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {!loading && filteredProducts.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  {showCreateModal ? 'Add New Product' : 'Edit Product'}
                </h2>
                <button
                  onClick={closeModals}
                  className="text-gray-400 hover:text-gray-500"
                  aria-label="Close"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={showCreateModal ? handleCreateProduct : handleEditProduct}>
                {/* Dynamic Pricing Toggle */}
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">Dynamic Pricing</h3>
                      <p className="text-xs text-gray-500">
                        {productForm.useDynamicPricing 
                          ? 'Prices will be calculated automatically based on weight' 
                          : 'Set custom prices for each weight'}
                      </p>
                    </div>
                    <Switch
                      checked={productForm.useDynamicPricing}
                      onChange={toggleDynamicPricing}
                      className={`${
                        productForm.useDynamicPricing ? 'bg-green-500' : 'bg-gray-300'
                      } relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
                    >
                      <span className="sr-only">Use dynamic pricing</span>
                      <span
                        className={`${
                          productForm.useDynamicPricing ? 'translate-x-6' : 'translate-x-1'
                        } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                      />
                    </Switch>
                  </div>
                </div>

                {/* Base Price */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Base Price (for 1kg) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <IndianRupee className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      name="basePrice"
                      value={productForm.basePrice}
                      onChange={handleProductChange}
                      onBlur={handleProductBlur}
                      className={`block w-full pl-10 pr-3 py-2 border ${
                        productErrors.basePrice && productTouched.basePrice
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      } rounded-md`}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                    />
                  </div>
                  {productErrors.basePrice && productTouched.basePrice && (
                    <p className="mt-1 text-sm text-red-600">{productErrors.basePrice}</p>
                  )}
                </div>

                {/* Weight Management */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Weight Options
                    </label>
                    <span className="text-xs text-gray-500">
                      {productForm.weights?.length || 0} added
                    </span>
                  </div>
                  
                  {/* Add Weight Form */}
                  <div className="grid grid-cols-12 gap-2 mb-3">
                    <div className="col-span-4">
                      {weightForm.showCustomInput ? (
                        <input
                          type="number"
                          value={weightForm.weight}
                          onChange={(e) => handleWeightInputChange('weight', e.target.value)}
                          placeholder={`Enter ${weightForm.unit} amount`}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                          step={weightForm.unit === 'kg' ? '0.01' : '1'}
                          min="0"
                          autoFocus
                        />
                      ) : (
                        <select
                          value={weightForm.weight}
                          onChange={(e) => handleWeightInputChange('weight', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                        >
                          <option value="">Select {weightForm.unit}</option>
                          {weightOptions[weightForm.unit]?.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div className="col-span-3">
                      <select
                        value={weightForm.unit}
                        onChange={(e) => handleWeightInputChange('unit', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="kg">Kilograms (kg)</option>
                        <option value="g">Grams (g)</option>
                        <option value="piece">Pieces</option>
                        <option value="bunch">Bunches</option>
                        <option value="packet">Packets</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <IndianRupee className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="number"
                          value={weightForm.customPrice || ''}
                          onChange={(e) => handleWeightInputChange('customPrice', e.target.value)}
                          placeholder="Price"
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                          step="0.01"
                          min="0"
                        />
                      </div>
                    </div>
                    <div className="col-span-2">
                      <button
                        type="button"
                        onClick={addWeight}
                        disabled={!weightForm.weight || !weightForm.unit || (weightForm.unit === 'piece' && !weightForm.customPrice)}
                        className="w-full bg-green-100 text-green-700 text-sm font-medium py-2 px-3 rounded-md hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        Add Option
                      </button>
                    </div>
                  </div>

                  {/* Weight List */}
                  {productForm.weights?.length > 0 && (
                    <div className="border border-gray-200 rounded-md divide-y divide-gray-200">
                      {productForm.weights.map((weight, index) => {
                        const price = calculatePrice(weight, productForm.basePrice);
                        const basePrice = parseFloat(productForm.basePrice) || 0;
                        const calculatedMultiplier = basePrice > 0 ? (price / basePrice).toFixed(2) : 0;
                        
                        return (
                          <div key={index} className="p-3 flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center">
                                <span className="font-medium">
                                  {weight.weight} {weight.unit}
                                </span>
                                <span className="ml-2 text-xs text-gray-500">
                                  ({calculatedMultiplier}× base price)
                                </span>
                              </div>
                              <div className="flex items-center mt-1">
                                <IndianRupee className="h-4 w-4 text-green-600 mr-1" />
                                <span className="font-medium text-green-600">
                                  {price.toFixed(2)}
                                </span>
                                <div className="ml-3 flex-1 max-w-xs">
                                  <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                      <IndianRupee className="h-4 w-4 text-gray-400" />
                                    </div>
                                    <input
                                      type="number"
                                      value={weight.customPrice || ''}
                                      onChange={(e) => {
                                        const updatedWeights = [...productForm.weights];
                                        updatedWeights[index] = {
                                          ...weight,
                                          customPrice: e.target.value ? parseFloat(e.target.value) : null
                                        };
                                        setProductValue('weights', updatedWeights);
                                      }}
                                      className="block w-full pl-8 pr-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                                      placeholder="Custom price"
                                      step="0.01"
                                      min="0"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeWeight(index)}
                              className="ml-2 text-red-500 hover:text-red-700 focus:outline-none"
                              aria-label="Remove weight"
                            >
                              <XIcon className="h-5 w-5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Other form fields (name, category, etc.) */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={productForm.name}
                    onChange={handleProductChange}
                    onBlur={handleProductBlur}
                    className={`block w-full px-3 py-2 border ${
                      productErrors.name && productTouched.name
                        ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                    } rounded-md shadow-sm`}
                    placeholder="Enter product name"
                  />
                  {productErrors.name && productTouched.name && (
                    <p className="mt-1 text-sm text-red-600">{productErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={productForm.category}
                      onChange={handleProductChange}
                      onBlur={handleProductBlur}
                      className={`block w-full px-3 py-2 border ${
                        productErrors.category && productTouched.category
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      } rounded-md shadow-sm`}
                    >
                      {categories.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                    {productErrors.category && productTouched.category && (
                      <p className="mt-1 text-sm text-red-600">{productErrors.category}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subcategory
                    </label>
                    <input
                      type="text"
                      name="subcategory"
                      value={productForm.subcategory}
                      onChange={handleProductChange}
                      onBlur={handleProductBlur}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                      placeholder="(Optional)"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    value={productForm.description}
                    onChange={handleProductChange}
                    onBlur={handleProductBlur}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter product description"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock
                    </label>
                    <input
                      type="number"
                      name="stock"
                      value={productForm.stock}
                      onChange={handleProductChange}
                      onBlur={handleProductBlur}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                      placeholder="Available quantity"
                      min="0"
                      step="1"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex items-center">
                    <input
                      id="isActive"
                      name="isActive"
                      type="checkbox"
                      checked={productForm.isActive}
                      onChange={handleProductChange}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                    <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
                      Active
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      id="isFeatured"
                      name="isFeatured"
                      type="checkbox"
                      checked={productForm.isFeatured}
                      onChange={handleProductChange}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                    <label htmlFor="isFeatured" className="ml-2 block text-sm text-gray-700">
                      Featured
                    </label>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tags
                  </label>
                  <input
                    type="text"
                    name="tags"
                    value={productForm.tags}
                    onChange={handleProductChange}
                    onBlur={handleProductBlur}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="tag1, tag2, tag3"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Separate tags with commas
                  </p>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Image
                  </label>
                  <div className="mt-1 flex items-center">
                    {productForm.image ? (
                      <div className="relative group">
                        <img
                          src={productForm.image}
                          alt="Product preview"
                          className="h-24 w-24 object-cover rounded-md"
                          onError={(e) => {
                            e.target.src = '/images/placeholder-product.png';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setProductValue('image', '')}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label="Remove image"
                        >
                          <XIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center w-full">
                        <label
                          htmlFor="image-upload"
                          className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                        >
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-2 text-gray-500" />
                            <p className="mb-2 text-sm text-gray-500">
                              <span className="font-semibold">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">
                              PNG, JPG, JPEG (Max. 5MB)
                            </p>
                          </div>
                          <input
                            id="image-upload"
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setProductValue('image', reader.result);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeModals}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || actionLoading}
                    className={`inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                      isSubmitting || actionLoading
                        ? 'bg-green-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700'
                    } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`}
                  >
                    {isSubmitting || actionLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        {showCreateModal ? 'Creating...' : 'Saving...'}
                      </>
                    ) : showCreateModal ? (
                      'Create Product'
                    ) : (
                      'Save Changes'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete Product"
        cancelText="Cancel"
        type="danger"
        loading={actionLoading}
        itemName={selectedProduct?.name}
        additionalInfo="All associated data including orders and reviews will be affected."
      />
    </div>
  );
};

export default ProductManagement;
