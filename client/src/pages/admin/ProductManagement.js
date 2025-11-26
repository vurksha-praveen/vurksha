import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  Image as ImageIcon
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import useFormValidation, { validationRules } from '../../hooks/useFormValidation';
import ConfirmationDialog from '../../components/admin/ConfirmationDialog';
import LoadingSpinner, { TableSkeleton } from '../../components/admin/LoadingSpinner';
import Pagination from '../../components/admin/Pagination';
import api from '../../services/api';
import { getUnitOptions, defaultOptionsFor } from '../../utils/units';

// Category normalization helpers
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

// Map UI category to backend enum (server expects 'leafy')
const toBackendCategory = (ui) => {
  const c = normalizeCategoryUI(ui);
  if (c === 'leafy greens') return 'leafy';
  return c;
};

const normalizeUnitTypeForDefaults = (unit) => {
  const value = (unit || '').toString().trim().toLowerCase();
  if (!value) return 'kg';
  if (value === 'liters') return 'liter';
  if (value === 'g') return 'gram';
  if (value === 'pieces') return 'piece';
  if (value === 'kgs') return 'kg';
  return value;
};

// Memoized Product Modal to prevent unnecessary re-renders
const ProductModal = React.memo(function ProductModal({
  show,
  onClose,
  title,
  productForm,
  handleInputChange,
  uploading,
  uploadProgress,
  handleImageUpload,
  handleDragOver,
  handleDrop,
  handleRemoveImage,
  weightForm,
  handleWeightInputChange,
  addWeight,
  removeWeight,
  units,
  subcategories,
  weightSuggestions = [],
  handleQuickAddWeight,
  onSave
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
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
                value={productForm.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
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
                value={productForm.basePrice}
                onChange={(e) => handleInputChange('basePrice', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter price"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={normalizeCategoryUI(productForm.category)}
                onChange={(e) => handleInputChange('category', normalizeCategoryUI(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="vegetables">Vegetables</option>
                <option value="fruits">Fruits</option>
                <option value="leafy greens">Leafy Greens</option>
                <option value="dairy">Dairy</option>
                <option value="combo">Combo</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subcategory
              </label>
              <select
                value={productForm.subcategory}
                onChange={(e) => handleInputChange('subcategory', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">Select subcategory</option>
                {subcategories[productForm.category]?.map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unit
              </label>
              <select
                value={productForm.unit}
                onChange={(e) => handleInputChange('unit', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {units.map(unit => (
                  <option key={unit} value={unit}>
                    {unit.charAt(0).toUpperCase() + unit.slice(1)}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={productForm.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter product description"
            />
          </div>

          {/* Image Upload Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Image
            </label>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                </label>
                <span className="text-sm text-gray-500">or</span>
              </div>

              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="w-full border-2 border-dashed rounded-lg p-4 text-center hover:border-green-400 transition-colors"
              >
                <p className="text-sm text-gray-600">
                  Drag & drop an image here, or click "Upload Image"
                </p>
                {uploading && (
                  <div className="mt-2 flex items-center justify-center space-x-2 text-sm text-gray-600">
                    <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                    <span>Uploading... {uploadProgress > 0 ? `${uploadProgress}%` : ''}</span>
                  </div>
                )}
              </div>

              <input
                type="url"
                value={productForm.image}
                onChange={(e) => handleInputChange('image', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter image URL"
              />

              {productForm.image && (
                <div className="mt-2 flex items-center space-x-3">
                  <img
                    src={productForm.image}
                    alt="Preview"
                    className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={productForm.tags}
              onChange={(e) => handleInputChange('tags', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., organic, fresh, healthy"
            />
          </div>

          {/* Weight Management Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Weight Options
            </label>
            <div className="space-y-3">
              {/* Current Weights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {productForm.weights.map((weight, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                    <span className="text-sm">
                      {weight.label} (×{weight.priceMultiplier})
                    </span>
                    <button
                      type="button"
                      onClick={() => removeWeight(index)}
                      className="text-red-600 hover:text-red-800 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Weight */}
              <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="number"
                    step="0.01"
                    value={weightForm.value}
                    onChange={(e) => handleWeightInputChange('value', e.target.value)}
                    placeholder="Value (e.g., 0.5)"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                  />
                  <input
                    type="text"
                    value={weightForm.label}
                    onChange={(e) => handleWeightInputChange('label', e.target.value)}
                    placeholder="Label (e.g., 500g)"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={weightForm.priceMultiplier}
                    onChange={(e) => handleWeightInputChange('priceMultiplier', e.target.value)}
                    placeholder="Price Multiplier"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                  />
                  <button
                    type="button"
                    onClick={addWeight}
                    className="flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {weightSuggestions.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-gray-600 mb-2">
                      Beginner-friendly suggestions
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {weightSuggestions.map((option) => {
                        const alreadyAdded = productForm.weights.some(
                          weight => (weight.label || '').toLowerCase() === option.label.toLowerCase()
                        );
                        return (
                          <button
                            type="button"
                            key={option.label}
                            onClick={() => handleQuickAddWeight?.(option)}
                            disabled={alreadyAdded}
                            className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                              alreadyAdded
                                ? 'bg-green-50 border-green-200 text-green-600 cursor-not-allowed'
                                : 'bg-white border-gray-200 text-gray-700 hover:border-green-400 hover:text-green-600'
                            }`}
                          >
                            {option.label} {alreadyAdded ? '✓' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={productForm.inStock}
                onChange={(e) => handleInputChange('inStock', e.target.checked)}
                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <span className="ml-2 text-sm text-gray-700">In Stock</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={productForm.featured}
                onChange={(e) => handleInputChange('featured', e.target.checked)}
                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <span className="ml-2 text-sm text-gray-700">Featured Product</span>
            </label>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Product</span>
          </button>
        </div>
      </div>
    </div>
  );
});

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Form state for add/edit product
  const [productForm, setProductForm] = useState({
    name: '',
    basePrice: '',
    category: 'vegetables',
    subcategory: '',
    description: '',
    image: '',
    inStock: true,
    featured: false,
    tags: '',
    unit: 'kg',
    weights: [
      { value: 0.25, label: '250g', priceMultiplier: 0.25 },
      { value: 0.5, label: '500g', priceMultiplier: 0.5 },
      { value: 1, label: '1kg', priceMultiplier: 1 },
      { value: 2, label: '2kg', priceMultiplier: 2 }
    ]
  });

  const [weightForm, setWeightForm] = useState({
    value: '',
    label: '',
    priceMultiplier: ''
  });

  const beginnerWeightSuggestions = useMemo(() => {
    const unitType = normalizeUnitTypeForDefaults(productForm.unit);
    const suggestedOptions = defaultOptionsFor(unitType);
    return getUnitOptions({
      unitType,
      unitOptions: suggestedOptions,
      category: productForm.category,
      name: productForm.name
    });
  }, [productForm.unit, productForm.category, productForm.name]);

  const categories = [
    'all', 'vegetables', 'fruits', 'leafy greens', 'dairy', 'combo'
  ];

  const subcategories = {
    vegetables: ['root-tuber', 'bulb', 'stem-flower', 'fruiting', 'pod-seed'],
    fruits: ['citrus', 'pome', 'tropical', 'melons-berries', 'vine-exotic', 'stone'],
    'leafy-greens': ['indian-leafy', 'exotic-leafy']
  };

  const units = ['kg', 'g', 'liters', 'ml', 'pieces', 'dozen', 'bunch', 'pack'];

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchQuery, selectedCategory]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    if (itemsPerPage === 'all') {
      if (currentPage !== 1) {
        setCurrentPage(1);
      }
      return;
    }

    const perPageValue = Number(itemsPerPage) || 1;
    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPageValue));

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [filteredProducts.length, itemsPerPage, currentPage]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/inventory');
      const payload = response?.data ?? {};
      const success = payload.status === 'success' || payload.success === true;

      if (success) {
        const serverProducts = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.products)
            ? payload.products
            : [];

        if (!Array.isArray(payload.data) && !Array.isArray(payload.products)) {
          console.warn('ProductManagement: inventory response missing data array, defaulting to []');
        }

        setProducts(serverProducts);
      } else {
        toast.error('Failed to load products');
      }
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products from server');
      // Fallback to empty array
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    const sourceProducts = Array.isArray(products) ? products : [];
    let filtered = sourceProducts;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => normalizeCategoryUI(product.category) === normalizeCategoryUI(selectedCategory));
    }

    if (searchQuery) {
      const normalizedQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(product =>
        (product.name || '').toLowerCase().includes(normalizedQuery) ||
        (product.description || '').toLowerCase().includes(normalizedQuery)
      );
    }

    setFilteredProducts(filtered);
  };

  const handleItemsPerPageChange = useCallback((value, newPage) => {
    setItemsPerPage(value);
    setCurrentPage(newPage);
  }, []);

  const totalProducts = filteredProducts.length;
  const isAllItems = itemsPerPage === 'all';
  const perPage = isAllItems ? (totalProducts || 1) : (Number(itemsPerPage) || 1);
  const startIndex = isAllItems ? 0 : (currentPage - 1) * perPage;
  const paginatedProducts = isAllItems
    ? filteredProducts
    : filteredProducts.slice(startIndex, startIndex + perPage);
  const totalPages = isAllItems ? 1 : Math.max(1, Math.ceil(totalProducts / perPage));

  const handleAddProduct = () => {
    setProductForm({
      name: '',
      basePrice: '',
      category: 'vegetables',
      subcategory: '',
      description: '',
      image: '',
      inStock: true,
      featured: false,
      tags: '',
      unit: 'kg',
      weights: [
        { value: 0.25, label: '250g', priceMultiplier: 0.25 },
        { value: 0.5, label: '500g', priceMultiplier: 0.5 },
        { value: 1, label: '1kg', priceMultiplier: 1 },
        { value: 2, label: '2kg', priceMultiplier: 2 }
      ]
    });
    setShowAddModal(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setProductForm({
      name: product.name,
      basePrice: product.basePrice.toString(),
      category: normalizeCategoryUI(product.category),
      subcategory: product.subcategory || '',
      description: product.description,
      image: product.images && product.images.length > 0 ? product.images[0].url : '',
      inStock: product.isActive !== false,
      featured: product.isFeatured || false,
      tags: product.tags ? product.tags.join(', ') : '',
      unit: product.unit,
      weights: product.variants ? product.variants.map(variant => ({
        value: parseFloat(variant.weight) || 1,
        label: variant.weight,
        priceMultiplier: variant.price / product.basePrice
      })) : [
        { value: 0.25, label: '250g', priceMultiplier: 0.25 },
        { value: 0.5, label: '500g', priceMultiplier: 0.5 },
        { value: 1, label: '1kg', priceMultiplier: 1 },
        { value: 2, label: '2kg', priceMultiplier: 2 }
      ]
    });
    setShowEditModal(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        setLoading(true);
        const response = await api.delete(`/admin/inventory/${productId}`);
        if (response.data.status === 'success') {
          await loadProducts(); // Reload products from server
          toast.success('Product deleted successfully');
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error('Failed to delete product');
      } finally {
        setLoading(false);
      }
    }
  };

  // Weight management functions
  const addWeight = () => {
    if (!weightForm.value || !weightForm.label || !weightForm.priceMultiplier) {
      toast.error('Please fill in all weight fields');
      return;
    }

    const newWeight = {
      value: parseFloat(weightForm.value),
      label: weightForm.label,
      priceMultiplier: parseFloat(weightForm.priceMultiplier)
    };

    setProductForm(prev => ({
      ...prev,
      weights: [...prev.weights, newWeight]
    }));

    setWeightForm({ value: '', label: '', priceMultiplier: '' });
    toast.success('Weight option added');
  };

  const removeWeight = (index) => {
    setProductForm(prev => ({
      ...prev,
      weights: prev.weights.filter((_, i) => i !== index)
    }));
    toast.success('Weight option removed');
  };

  const handleQuickAddWeight = (option) => {
    if (!option?.label) return;
    const label = option.label.trim();
    const normalizedLabel = label.toLowerCase();

    const alreadyExists = productForm.weights.some(
      weight => (weight.label || '').toLowerCase() === normalizedLabel
    );

    if (alreadyExists) {
      toast.success(`${label} is already added`);
      return;
    }

    const multiplier = Number(option.priceMultiplier) || 1;

    setProductForm(prev => ({
      ...prev,
      weights: [
        ...prev.weights,
        {
          value: multiplier,
          label,
          priceMultiplier: multiplier
        }
      ]
    }));

    toast.success(`${label} added`);
  };

  // Image upload helpers
  const uploadImageToServer = async (dataUrl) => {
    try {
      setUploading(true);
      setUploadProgress(10);
      const response = await api.post('/upload', { image: dataUrl }, {
        onUploadProgress: (evt) => {
          if (evt.total) {
            const pct = Math.round((evt.loaded * 100) / evt.total);
            setUploadProgress(Math.max(10, Math.min(99, pct)));
          }
        }
      });
      if (response.data?.status === 'success') {
        const { url, publicId } = response.data.data;
        setProductForm(prev => ({ ...prev, image: url, imagePublicId: publicId }));
        toast.success('Image uploaded');
      } else {
        toast.error('Upload failed');
      }
    } catch (err) {
      console.error('Image upload error:', err);
      toast.error('Failed to upload image');
    } finally {
      setUploadProgress(0);
      setUploading(false);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result;
      if (typeof dataUrl === 'string') {
        uploadImageToServer(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl === 'string') {
        uploadImageToServer(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setProductForm(prev => ({ ...prev, image: '', imagePublicId: '' }));
  };

  const handleSaveProduct = async () => {
    // Enhanced validation
    if (!productForm.name?.trim()) {
      toast.error('Product name is required');
      return;
    }
    if (!productForm.description?.trim()) {
      toast.error('Product description is required');
      return;
    }
    if (!productForm.basePrice || isNaN(productForm.basePrice) || parseFloat(productForm.basePrice) <= 0) {
      toast.error('Valid base price is required');
      return;
    }
    if (!productForm.category) {
      toast.error('Category is required');
    }

    try {
      setLoading(true);

      const toBackendUnitType = (unit) => {
        const value = (unit || '').toString().trim().toLowerCase();
        if (!value) return undefined;
        if (value === 'kg' || value === 'kgs') return 'kg';
        if (value === 'g' || value === 'gram' || value === 'grams') return 'gram';
        if (value === 'liter' || value === 'liters' || value === 'lt') return 'liter';
        if (value === 'ml') return 'ml';
        if (value === 'dozen') return 'dozen';
        if (value === 'bunch') return 'bunch';
        if (value === 'pack' || value === 'packet' || value === 'packs') return 'pack';
        if (value === 'piece' || value === 'pieces') return 'unit';
        return undefined;
      };

      const unitType = toBackendUnitType(productForm.unit);
      const unitOptions = (productForm.weights || []).map(w => w.label).filter(Boolean);

      const productData = {
        name: productForm.name,
        description: productForm.description,
        category: toBackendCategory(productForm.category),
        subcategory: productForm.subcategory,
        basePrice: parseFloat(productForm.basePrice),
        stock: 50, // Default stock
        unit: productForm.unit,
        unitType: unitType,
        unitOptions: unitOptions,
        tags: productForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        isOrganic: normalizeCategoryUI(productForm.category) === 'organic',
        isFeatured: productForm.featured,
        isActive: productForm.inStock,
        variants: productForm.weights.map(weight => ({
          weight: weight.label,
          price: parseFloat(productForm.basePrice) * weight.priceMultiplier,
          stock: 30,
          sku: `${productForm.name.substring(0,3).toUpperCase()}-${weight.label}`
        }))
      };

      if (productForm.image) {
        productData.images = [{ url: productForm.image, publicId: 'manual_upload' }];
      }

      console.log('🧾 Sending product payload:', JSON.stringify(productData, null, 2));

      let response;
      if (showEditModal) {
        response = await api.put(`/admin/inventory/${selectedProduct._id}`, productData);
        toast.success('Product updated successfully');
      } else {
        response = await api.post('/admin/inventory', productData);
        toast.success('Product added successfully');
      }

      if (response.data.status === 'success') {
        await loadProducts(); // Reload products from server
      }

    } catch (error) {
      console.error('Error saving product:', error);
      toast.error(`Failed to ${showEditModal ? 'update' : 'create'} product`);
    } finally {
      setLoading(false);
      setShowAddModal(false);
      setShowEditModal(false);
      setSelectedProduct(null);
    }
  };

  // Fix for text input key repeat issue - use useCallback to prevent re-renders
  const handleInputChange = React.useCallback((field, value) => {
    setProductForm(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleWeightInputChange = React.useCallback((field, value) => {
    setWeightForm(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
          <p className="text-gray-600">Manage your product catalog and inventory</p>
        </div>
        <button
          onClick={handleAddProduct}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Grid */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Products ({totalProducts})
          </h2>
        </div>

        {loading && (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <p className="mt-2 text-gray-600">Loading products...</p>
          </div>
        )}

        <div className="overflow-x-auto">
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
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedProducts.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img
                        src={product.images && product.images.length > 0 ? product.images[0].url : '/images/default-placeholder.jpg'}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded-lg mr-4"
                        onError={(e) => {
                          e.target.src = '/images/default-placeholder.jpg';
                        }}
                      />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{product.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{product.basePrice}/{product.unit}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        product.isActive && product.stock > 0
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {product.isActive && product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                      </span>
                      {product.isFeatured && (
                        <Star className="w-4 h-4 text-yellow-500" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditProduct(product)}
                        className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product._id)}
                        className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalProducts === 0 && (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </div>
        )}

        {totalProducts > 0 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalProducts}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      <ProductModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Product"
        productForm={productForm}
        handleInputChange={handleInputChange}
        uploading={uploading}
        uploadProgress={uploadProgress}
        handleImageUpload={handleImageUpload}
        handleDragOver={handleDragOver}
        handleDrop={handleDrop}
        handleRemoveImage={handleRemoveImage}
        weightForm={weightForm}
        handleWeightInputChange={handleWeightInputChange}
        addWeight={addWeight}
        removeWeight={removeWeight}
        units={units}
        subcategories={subcategories}
        weightSuggestions={beginnerWeightSuggestions}
        handleQuickAddWeight={handleQuickAddWeight}
        onSave={handleSaveProduct}
      />
      <ProductModal
        show={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Product"
        productForm={productForm}
        handleInputChange={handleInputChange}
        uploading={uploading}
        uploadProgress={uploadProgress}
        handleImageUpload={handleImageUpload}
        handleDragOver={handleDragOver}
        handleDrop={handleDrop}
        handleRemoveImage={handleRemoveImage}
        weightForm={weightForm}
        handleWeightInputChange={handleWeightInputChange}
        addWeight={addWeight}
        removeWeight={removeWeight}
        units={units}
        subcategories={subcategories}
        weightSuggestions={beginnerWeightSuggestions}
        handleQuickAddWeight={handleQuickAddWeight}
        onSave={handleSaveProduct}
      />
    </div>
  );
};

export default ProductManagement;
