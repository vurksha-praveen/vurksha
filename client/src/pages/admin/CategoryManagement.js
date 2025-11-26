import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  Save,
  X,
  Folder,
  FolderOpen,
  Tag
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    parentCategory: '',
    icon: '',
    color: '#10B981',
    isActive: true,
    sortOrder: 0
  });

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    filterCategories();
  }, [categories, searchQuery]);

  const loadCategories = () => {
    const sampleCategories = [
      {
        id: 'CAT001',
        name: 'Vegetables',
        slug: 'vegetables',
        description: 'Fresh vegetables from local farms',
        parentCategory: null,
        icon: '🥬',
        color: '#10B981',
        isActive: true,
        sortOrder: 1,
        productCount: 25,
        subcategories: [
          {
            id: 'CAT001_1',
            name: 'Root & Tuber Vegetables',
            slug: 'root-tuber',
            description: 'Potatoes, carrots, beetroot, etc.',
            parentCategory: 'CAT001',
            productCount: 8
          },
          {
            id: 'CAT001_2',
            name: 'Leafy Vegetables',
            slug: 'leafy',
            description: 'Spinach, lettuce, cabbage, etc.',
            parentCategory: 'CAT001',
            productCount: 6
          },
          {
            id: 'CAT001_3',
            name: 'Fruiting Vegetables',
            slug: 'fruiting',
            description: 'Tomatoes, peppers, eggplant, etc.',
            parentCategory: 'CAT001',
            productCount: 11
          }
        ]
      },
      {
        id: 'CAT002',
        name: 'Fruits',
        slug: 'fruits',
        description: 'Fresh seasonal fruits',
        parentCategory: null,
        icon: '🍎',
        color: '#F59E0B',
        isActive: true,
        sortOrder: 2,
        productCount: 18,
        subcategories: [
          {
            id: 'CAT002_1',
            name: 'Citrus Fruits',
            slug: 'citrus',
            description: 'Oranges, lemons, limes, etc.',
            parentCategory: 'CAT002',
            productCount: 5
          },
          {
            id: 'CAT002_2',
            name: 'Tropical Fruits',
            slug: 'tropical',
            description: 'Mangoes, pineapples, bananas, etc.',
            parentCategory: 'CAT002',
            productCount: 8
          },
          {
            id: 'CAT002_3',
            name: 'Berries',
            slug: 'berries',
            description: 'Strawberries, blueberries, etc.',
            parentCategory: 'CAT002',
            productCount: 5
          }
        ]
      },
      {
        id: 'CAT003',
        name: 'Dairy Products',
        slug: 'dairy',
        description: 'Fresh dairy products',
        parentCategory: null,
        icon: '🥛',
        color: '#3B82F6',
        isActive: true,
        sortOrder: 3,
        productCount: 12,
        subcategories: [
          {
            id: 'CAT003_1',
            name: 'Milk & Yogurt',
            slug: 'milk-yogurt',
            description: 'Fresh milk and yogurt products',
            parentCategory: 'CAT003',
            productCount: 6
          },
          {
            id: 'CAT003_2',
            name: 'Cheese & Paneer',
            slug: 'cheese-paneer',
            description: 'Various cheese and paneer varieties',
            parentCategory: 'CAT003',
            productCount: 6
          }
        ]
      },
      {
        id: 'CAT004',
        name: 'Combo Packs',
        slug: 'combos',
        description: 'Special combo offers',
        parentCategory: null,
        icon: '🎁',
        color: '#8B5CF6',
        isActive: true,
        sortOrder: 4,
        productCount: 8,
        subcategories: []
      }
    ];
    setCategories(sampleCategories);
  };

  const filterCategories = () => {
    let filtered = categories;

    if (searchQuery) {
      filtered = filtered.filter(category =>
        category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredCategories(filtered);
  };

  const handleAddCategory = () => {
    setCategoryForm({
      name: '',
      slug: '',
      description: '',
      parentCategory: '',
      icon: '',
      color: '#10B981',
      isActive: true,
      sortOrder: 0
    });
    setShowAddModal(true);
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setCategoryForm({
      name: category.name,
      slug: category.slug,
      description: category.description,
      parentCategory: category.parentCategory || '',
      icon: category.icon,
      color: category.color,
      isActive: category.isActive,
      sortOrder: category.sortOrder
    });
    setShowEditModal(true);
  };

  const handleDeleteCategory = (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category? This will also delete all subcategories.')) {
      setCategories(categories.filter(c => c.id !== categoryId));
      toast.success('Category deleted successfully');
    }
  };

  const generateSlug = (name) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  const handleSaveCategory = () => {
    if (!categoryForm.name) {
      toast.error('Please enter category name');
      return;
    }

    const slug = categoryForm.slug || generateSlug(categoryForm.name);

    const newCategory = {
      id: showEditModal ? selectedCategory.id : `CAT${Date.now()}`,
      name: categoryForm.name,
      slug: slug,
      description: categoryForm.description,
      parentCategory: categoryForm.parentCategory || null,
      icon: categoryForm.icon,
      color: categoryForm.color,
      isActive: categoryForm.isActive,
      sortOrder: parseInt(categoryForm.sortOrder),
      productCount: showEditModal ? selectedCategory.productCount : 0,
      subcategories: showEditModal ? selectedCategory.subcategories : []
    };

    if (showEditModal) {
      setCategories(categories.map(c => c.id === selectedCategory.id ? newCategory : c));
      toast.success('Category updated successfully');
    } else {
      setCategories([...categories, newCategory]);
      toast.success('Category added successfully');
    }

    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedCategory(null);
  };

  const CategoryModal = ({ show, onClose, title }) => {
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
                  Category Name *
                </label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => {
                    setCategoryForm({
                      ...categoryForm, 
                      name: e.target.value,
                      slug: generateSlug(e.target.value)
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter category name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slug
                </label>
                <input
                  type="text"
                  value={categoryForm.slug}
                  onChange={(e) => setCategoryForm({...categoryForm, slug: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="category-slug"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Parent Category
                </label>
                <select
                  value={categoryForm.parentCategory}
                  onChange={(e) => setCategoryForm({...categoryForm, parentCategory: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">No Parent (Main Category)</option>
                  {categories.filter(c => !c.parentCategory).map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={categoryForm.sortOrder}
                  onChange={(e) => setCategoryForm({...categoryForm, sortOrder: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Icon (Emoji)
                </label>
                <input
                  type="text"
                  value={categoryForm.icon}
                  onChange={(e) => setCategoryForm({...categoryForm, icon: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="🥬"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <input
                  type="color"
                  value={categoryForm.color}
                  onChange={(e) => setCategoryForm({...categoryForm, color: e.target.value})}
                  className="w-full h-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({...categoryForm, description: e.target.value})}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter category description"
              />
            </div>

            <div className="flex items-center">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={categoryForm.isActive}
                  onChange={(e) => setCategoryForm({...categoryForm, isActive: e.target.checked})}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span className="ml-2 text-sm text-gray-700">Active Category</span>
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
              onClick={handleSaveCategory}
              className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Category</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const CategoryCard = ({ category }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div 
            className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
            style={{ backgroundColor: `${category.color}20` }}
          >
            {category.icon}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
            <p className="text-sm text-gray-500">{category.slug}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEditCategory(category)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteCategory(category.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4">{category.description}</p>

      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-500">Products: {category.productCount}</span>
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
          category.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {category.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>

      {category.subcategories && category.subcategories.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Subcategories:</h4>
          <div className="space-y-2">
            {category.subcategories.map(sub => (
              <div key={sub.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-2">
                <span className="text-sm text-gray-700">{sub.name}</span>
                <span className="text-xs text-gray-500">{sub.productCount} products</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Category Management</h1>
          <p className="text-gray-600">Organize your products into categories and subcategories</p>
        </div>
        <button
          onClick={handleAddCategory}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Categories</p>
              <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Folder className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Categories</p>
              <p className="text-2xl font-bold text-gray-900">{categories.filter(c => c.isActive).length}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <FolderOpen className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Subcategories</p>
              <p className="text-2xl font-bold text-gray-900">
                {categories.reduce((acc, cat) => acc + (cat.subcategories?.length || 0), 0)}
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <Tag className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">
                {categories.reduce((acc, cat) => acc + cat.productCount, 0)}
              </p>
            </div>
            <div className="p-3 rounded-full bg-orange-100">
              <Tag className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map(category => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <Folder className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
          <p className="text-gray-600">Try adjusting your search or create a new category.</p>
        </div>
      )}

      {/* Add/Edit Category Modal */}
      <CategoryModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Category"
      />
      <CategoryModal
        show={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Category"
      />
    </div>
  );
};

export default CategoryManagement;
