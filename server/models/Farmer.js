const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  farmName: {
    type: String,
    required: true,
    trim: true
  },
  farmLocation: {
    address: String,
    city: String,
    state: String,
    pincode: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  farmSize: {
    value: Number,
    unit: {
      type: String,
      enum: ['acres', 'hectares'],
      default: 'acres'
    }
  },
  certifications: [{
    name: String,
    issuedBy: String,
    certificateNumber: String,
    issuedDate: Date,
    expiryDate: Date,
    documentUrl: String
  }],
  specialization: [{
    type: String,
    enum: ['vegetables', 'fruits', 'dairy', 'organic', 'seasonal']
  }],
  bankDetails: {
    accountHolderName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    branch: String
  },
  documents: [{
    type: {
      type: String,
      enum: ['aadhar', 'pan', 'land_ownership', 'other']
    },
    documentNumber: String,
    url: String,
    verified: {
      type: Boolean,
      default: false
    }
  }],
  products: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  earnings: {
    total: {
      type: Number,
      default: 0
    },
    pending: {
      type: Number,
      default: 0
    },
    settled: {
      type: Number,
      default: 0
    }
  },
  paymentHistory: [{
    amount: Number,
    transactionId: String,
    date: Date,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed']
    },
    orders: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    }]
  }],
  harvestSchedule: [{
    crop: String,
    expectedDate: Date,
    estimatedQuantity: Number,
    unit: String,
    status: {
      type: String,
      enum: ['scheduled', 'harvested', 'cancelled'],
      default: 'scheduled'
    }
  }],
  rating: {
    average: {
      type: Number,
      default: 0
    },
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
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'under_review', 'verified', 'rejected'],
    default: 'pending'
  },
  verificationNotes: String,
  isActive: {
    type: Boolean,
    default: true
  },
  joinedDate: {
    type: Date,
    default: Date.now
  },
  lastActive: Date
}, {
  timestamps: true
});

// Index for search
farmerSchema.index({ farmName: 'text' });
farmerSchema.index({ isVerified: 1, isActive: 1 });

module.exports = mongoose.model('Farmer', farmerSchema);
