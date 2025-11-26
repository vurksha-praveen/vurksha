const mongoose = require('mongoose');

const comboSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  items: [
    {
      name: { type: String, required: true },
      quantity: { type: String },
      unit: { type: String }, // e.g., kg, g, litre, dozen
    },
  ],
  category: { type: String, default: 'combo' },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  discountPercent: { type: Number },
  stock: { type: Number, default: 0 },
  image: { type: String, default: '/images/combos/default-combo.jpg' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Combo', comboSchema);
