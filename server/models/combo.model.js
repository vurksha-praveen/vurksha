// backend/models/combo.model.js
const mongoose = require('mongoose');

const comboSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Combo name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['vegetables', 'fruits', 'dairy', 'mixed', 'offers'],
      required: [true, 'Combo category is required'],
    },
    description: {
      type: String,
      trim: true,
    },
    items: [
      {
        name: { type: String, required: true },
        quantity: { type: String, required: true }, // e.g., "1kg", "500ml", "1 dozen"
      },
    ],
    price: {
      type: Number,
      required: [true, 'Combo price is required'],
    },
    image: {
      type: String,
      default: '/images/combos/default-combo.jpg',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Combo', comboSchema);
