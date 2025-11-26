const mongoose = require('mongoose');

const searchAnalyticsSchema = new mongoose.Schema({
  query: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  userAgent: {
    type: String,
    required: false
  },
  ipAddress: {
    type: String,
    required: false
  },
  resultsCount: {
    products: { type: Number, default: 0 },
    categories: { type: Number, default: 0 },
    farmers: { type: Number, default: 0 }
  },
  timestamp: {
    type: Date,
    default: Date.now,
    expires: 365 * 24 * 60 * 60 // Expire after 1 year
  }
});

// Index for efficient queries
searchAnalyticsSchema.index({ query: 1, timestamp: -1 });
searchAnalyticsSchema.index({ timestamp: -1 });

module.exports = mongoose.model('SearchAnalytics', searchAnalyticsSchema);
