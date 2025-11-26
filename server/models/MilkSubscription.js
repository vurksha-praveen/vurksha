const mongoose = require('mongoose');

const milkSubscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  plan: {
    type: String,
    enum: ['1L', '0.5L'],
    required: true
  },
  quantity: {
    type: Number, // in liters
    required: true
  },
  duration: {
    type: Number, // in days
    required: true,
    default: 30
  },
  price: {
    type: Number, // total price for the subscription period
    required: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'cancelled', 'completed'],
    default: 'active'
  },
  deliveryAddress: {
    type: String,
    required: true
  },
  deliveryTime: {
    type: String, // e.g., "Morning 6-9 AM", "Evening 5-8 PM"
    required: true
  },
  milkType: {
    type: String,
    enum: ['cow', 'buffalo', 'mixed', 'fresh'],
    default: 'fresh'
  },
  specialInstructions: {
    type: String,
    trim: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'upi', 'net_banking', 'cod'],
    default: 'cod'
  },
  nextDeliveryDate: {
    type: Date,
    default: function() {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow;
    }
  },
  deliveriesCompleted: {
    type: Number,
    default: 0
  },
  deliveriesRemaining: {
    type: Number,
    default: function() {
      return this.duration;
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for progress percentage
milkSubscriptionSchema.virtual('progressPercentage').get(function() {
  return Math.round((this.deliveriesCompleted / this.duration) * 100);
});

// Virtual for days remaining
milkSubscriptionSchema.virtual('daysRemaining').get(function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = new Date(this.endDate);
  endDate.setHours(0, 0, 0, 0);

  const diffTime = endDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
});

// Index for efficient queries
milkSubscriptionSchema.index({ user: 1, status: 1 });
milkSubscriptionSchema.index({ endDate: 1 });
milkSubscriptionSchema.index({ nextDeliveryDate: 1 });

// Pre-save middleware to calculate end date and deliveries remaining
milkSubscriptionSchema.pre('save', function(next) {
  if (this.isNew && !this.endDate) {
    this.endDate = new Date(this.startDate);
    this.endDate.setDate(this.endDate.getDate() + this.duration);
  }

  // Calculate deliveries remaining
  this.deliveriesRemaining = this.duration - this.deliveriesCompleted;

  next();
});

// Static method to get active subscriptions
milkSubscriptionSchema.statics.getActiveSubscriptions = function(userId) {
  return this.find({
    user: userId,
    status: { $in: ['active', 'paused'] },
    endDate: { $gte: new Date() }
  });
};

// Instance method to cancel subscription
milkSubscriptionSchema.methods.cancel = function() {
  this.status = 'cancelled';
  return this.save();
};

// Instance method to pause subscription
milkSubscriptionSchema.methods.pause = function() {
  this.status = 'paused';
  return this.save();
};

// Instance method to resume subscription
milkSubscriptionSchema.methods.resume = function() {
  if (this.status === 'paused') {
    this.status = 'active';
  }
  return this.save();
};

const MilkSubscription = mongoose.model('MilkSubscription', milkSubscriptionSchema);

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function normalizeDate(date) {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
}

milkSubscriptionSchema.methods.recalculateProgress = function() {
  const startDate = normalizeDate(this.startDate || new Date());
  const endDate = normalizeDate(this.endDate || startDate);
  const today = normalizeDate(new Date());

  let deliveriesCompleted = 0;

  if (today >= endDate) {
    deliveriesCompleted = this.duration;
  } else if (today >= startDate) {
    const diffDays = Math.floor((today - startDate) / MS_PER_DAY);
    deliveriesCompleted = Math.min(this.duration, Math.max(0, diffDays));
  }

  const deliveriesRemaining = Math.max(this.duration - deliveriesCompleted, 0);
  const progressPercentage = this.duration > 0
    ? Math.round((deliveriesCompleted / this.duration) * 100)
    : 0;

  let nextDeliveryDate = null;
  if (deliveriesRemaining > 0) {
    const tentativeNext = new Date(startDate);
    tentativeNext.setDate(tentativeNext.getDate() + deliveriesCompleted);

    if (tentativeNext <= today) {
      tentativeNext.setDate(today.getDate() + 1);
    }

    nextDeliveryDate = tentativeNext;
  }

  let hasChanges = false;

  if (this.deliveriesCompleted !== deliveriesCompleted) {
    this.deliveriesCompleted = deliveriesCompleted;
    hasChanges = true;
  }

  if (this.deliveriesRemaining !== deliveriesRemaining) {
    this.deliveriesRemaining = deliveriesRemaining;
    hasChanges = true;
  }

  if ((this.progressPercentage || 0) !== progressPercentage) {
    this.progressPercentage = progressPercentage;
    hasChanges = true;
  }

  const currentNext = this.nextDeliveryDate ? normalizeDate(this.nextDeliveryDate) : null;
  const nextNormalized = nextDeliveryDate ? normalizeDate(nextDeliveryDate) : null;

  const nextChanged = (currentNext && !nextNormalized) || (!currentNext && nextNormalized) ||
    (currentNext && nextNormalized && currentNext.getTime() !== nextNormalized.getTime());

  if (nextChanged) {
    this.nextDeliveryDate = nextDeliveryDate;
    hasChanges = true;
  }

  if (deliveriesCompleted >= this.duration && this.status !== 'completed') {
    this.status = 'completed';
    hasChanges = true;
  }

  return hasChanges;
};

milkSubscriptionSchema.statics.refreshSubscriptionsProgress = async function(subscriptions) {
  const updates = subscriptions.map(async (subscription) => {
    const hasChanges = subscription.recalculateProgress();
    if (hasChanges) {
      await subscription.save();
    }
    return subscription;
  });

  return Promise.all(updates);
};

module.exports = MilkSubscription;
