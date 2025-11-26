const mongoose = require('mongoose');

// Normalize incoming category values to match enum
const normalizeCategory = (v) => {
  const x = (v || '').toString().trim().toLowerCase();
  if (!x) return x;
  if (['leafy', 'leafy greens', 'leafy-greens', 'leafygreens'].includes(x)) return 'leafy';
  if (['veg', 'vegetable', 'vegetables'].includes(x)) return 'vegetables';
  if (['fruit', 'fruits'].includes(x)) return 'fruits';
  if (['dairy', 'diary', 'milk'].includes(x)) return 'dairy';
  if (['combo', 'combos', 'comboes'].includes(x)) return 'combo';
  // keep other allowed enums (seasonal, organic) unchanged
  return x;
};

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required']
  },
  category: {
    type: String,
    required: true,
    enum: ['vegetables', 'fruits', 'leafy', 'dairy', 'seasonal', 'organic', 'combo']
  },
  subcategory: String,
  images: [{
    url: String,
    publicId: String
  }],
  variants: [{
    weight: { type: String, required: true }, // '250g', '500g', '1kg'
    price: Number,
    stock: Number,
    sku: String
  }],
  basePrice: {
    type: Number,
    required: true
  },
  stock: {
    type: Number,
    required: true,
    default: 0
  },
  // Legacy field (kept for backwards compatibility)
  unit: {
    type: String,
    default: 'kg'
  },
  // New dynamic unit metadata
  unitType: {
    type: String,
    enum: ['kg', 'gram', 'liter', 'ml', 'dozen', 'bunch', 'pack', 'unit'],
    default: 'kg'
  },
  unitOptions: [{ type: String }], // e.g. ['250g','500g','1kg'] or ['500ml','1L']
  unitDisplay: { type: String }, // e.g. '₹/kg', '₹/dozen'
  // Agriculture-specific fields for advanced search
  cropType: {
    type: String,
    enum: ['vegetable', 'fruit', 'grain', 'pulse', 'oilseed', 'fiber', 'spice', 'medicinal', 'forage', 'tuber', 'leafy_green']
  },
  season: {
    type: String,
    enum: ['kharif', 'rabi', 'zaid', 'summer', 'winter', 'monsoon', 'year_round']
  },
  regions: [{
    type: String, // e.g., 'Andhra Pradesh', 'Tamil Nadu', 'Karnataka'
    trim: true
  }],
  soilType: {
    type: String,
    enum: ['alluvial', 'black', 'red', 'laterite', 'arid', 'sandy', 'clay', 'loamy']
  },
  waterRequirement: {
    type: String,
    enum: ['low', 'medium', 'high']
  },
  growingPeriod: {
    type: Number, // in days
  },
  yield: {
    quantity: Number,
    unit: String // e.g., 'tons/acre', 'kg/hectare'
  },
  marketPrice: {
    min: Number,
    max: Number,
    unit: String, // e.g., '₹/kg', '₹/quintal'
    lastUpdated: Date
  },
  tags: [{
    type: String
  }],
  isOrganic: {
    type: Boolean,
    default: false
  },
  isCertified: {
    type: Boolean,
    default: false
  },
  certificationDetails: {
    type: String
  },
  nutritionInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    fiber: Number
  },
  shelfLife: {
    type: Number, // in days
    default: 7
  },
  harvestDate: Date,
  expiryDate: Date,
  rating: {
    average: {
      type: Number,
      default: 0
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: Number,
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: Number,
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isCombo: {
    type: Boolean,
    default: false
  },
  comboItems: [{
    name: String,
    quantity: String
  }],
  comboProducts: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    quantity: Number
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  soldCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Ensure category conforms to enum before validation
productSchema.pre('validate', function(next) {
  if (this.isModified('category') || this.isNew) {
    this.category = normalizeCategory(this.category);
  }
  next();
});

// Index for search and filtering
productSchema.index({ name: 'text', description: 'text', tags: 'text', category: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ isActive: 1, isFeatured: 1 });
productSchema.index({ basePrice: 1 });
productSchema.index({ 'rating.average': -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ soldCount: -1 });
productSchema.index({ isOrganic: 1 });

// Agriculture-specific indexes
productSchema.index({ cropType: 1, isActive: 1 });
productSchema.index({ season: 1, isActive: 1 });
productSchema.index({ regions: 1, isActive: 1 });
productSchema.index({ soilType: 1, isActive: 1 });
productSchema.index({ waterRequirement: 1, isActive: 1 });
productSchema.index({ 'marketPrice.min': 1, 'marketPrice.max': 1 });

// Compound indexes for common query patterns
productSchema.index({ isActive: 1, category: 1, basePrice: 1 });
productSchema.index({ isActive: 1, 'rating.average': -1, createdAt: -1 });
productSchema.index({ isActive: 1, isFeatured: 1, createdAt: -1 });
productSchema.index({ isActive: 1, season: 1, cropType: 1 });
productSchema.index({ isActive: 1, regions: 1, season: 1 });

// Index for autocomplete and search suggestions
productSchema.index({ name: 1, category: 1, isActive: 1 });


// Check if product is low in stock
productSchema.virtual('isLowStock').get(function() {
  return this.stock < 10;
});

// Check if product is expired
productSchema.virtual('isExpired').get(function() {
  return this.expiryDate && new Date() > this.expiryDate;
});

module.exports = mongoose.model('Product', productSchema);
