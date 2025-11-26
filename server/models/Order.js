const mongoose = require('mongoose');

// ✅ Auto-generate unique order number if not provided
function generateOrderNumber() {
  const now = new Date();
  const timestamp = now.getTime().toString().slice(-6); // Last 6 digits of timestamp
  const random = Math.floor(1000 + Math.random() * 9000); // Random 4 digits
  return `ORD-${timestamp}-${random}`;
}

const orderSchema = new mongoose.Schema(
  {
    // 🔢 Unique order number with automatic generation
    orderNumber: {
      type: String,
      unique: true,
      required: true,
      default: generateOrderNumber
    },

    // 👤 User reference
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // 🧺 Items inside the order
    items: [
      {
        type: {
          type: String,
          enum: ['product', 'combo'],
          default: 'product'
        },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: function() { return this.type === 'product'; }
        },
        combo: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Combo',
          required: function() { return this.type === 'combo'; }
        },
        name: { type: String, required: true },
        image: String,
        quantity: {
          type: Number,
          required: true,
          min: 1
        },
        variant: String,
        price: {
          type: Number,
          required: true
        }
      }
    ],

    // 📦 Shipping details
    shippingAddress: {
      label: { type: String, default: 'Home' },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      phone: { type: String, required: true }
    },

    // 💳 Payment info
    paymentMethod: {
      type: String,
      enum: ['cod', 'razorpay', 'upi'],
      required: true
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    paymentDetails: {
      razorpayOrderId: String,
      razorpayPaymentId: String,
      razorpaySignature: String,
      transactionId: String
    },

    // 💰 Price breakdown
    subtotal: { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },

    // 🚚 Order status
    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'packed',
        'shipped',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'returned'
      ],
      default: 'pending'
    },

    // 📜 Track status updates
    statusHistory: [
      {
        status: String,
        note: String,
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        timestamp: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // 🧑‍✈️ Delivery details
    deliveryAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryAgent'
    },
    deliverySlot: {
      date: Date,
      timeSlot: {
        type: String,
        enum: ['morning', 'afternoon', 'evening']
      }
    },
    estimatedDelivery: Date,
    actualDelivery: Date,
    trackingNumber: String,

    // 📝 Additional details
    notes: String,
    cancellationReason: String,
    returnReason: String,

    // 💵 Refund info
    refundAmount: Number,
    refundStatus: {
      type: String,
      enum: ['none', 'pending', 'processed', 'completed'],
      default: 'none'
    },

    // 📄 Invoice
    invoice: {
      url: String,
      generatedAt: Date
    },

    // ⭐ Order review
    rating: {
      value: { type: Number, min: 1, max: 5 },
      comment: String,
      createdAt: Date
    }
  },
  {
    timestamps: true
  }
);

// ⚙️ Indexes for better query performance
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ status: 1 });

// ✅ Pre-save hook to ensure orderNumber is always present
orderSchema.pre('validate', function (next) {
  if (!this.orderNumber) {
    this.orderNumber = generateOrderNumber();
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
