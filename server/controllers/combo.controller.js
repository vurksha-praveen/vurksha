const Combo = require('../models/Combo');

// @desc Get all combos
exports.getAllCombos = async (req, res) => {
  try {
    const combos = await Combo.find().sort({ createdAt: -1 });
    res.json({ status: 'success', count: combos.length, data: combos });
  } catch (err) {
    console.error('Failed to get combos:', err);
    res.status(500).json({ status: 'error', message: 'Failed to fetch combos' });
  }
};

// @desc Get combo by ID
exports.getComboById = async (req, res) => {
  try {
    const combo = await Combo.findById(req.params.id);
    if (!combo) {
      return res.status(404).json({ status: 'error', message: 'Combo not found' });
    }
    res.status(200).json({ status: 'success', data: combo });
  } catch (err) {
    res.status(500).json({ status: 'error', message: 'Error fetching combo' });
  }
};

// @desc Create combo
exports.createCombo = async (req, res) => {
  try {
    const combo = await Combo.create(req.body);
    res.status(201).json({ status: 'success', data: combo });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

// @desc Update combo
exports.updateCombo = async (req, res) => {
  try {
    const combo = await Combo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!combo) {
      return res.status(404).json({ status: 'error', message: 'Combo not found' });
    }
    res.status(200).json({ status: 'success', data: combo });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

// @desc Delete combo
exports.deleteCombo = async (req, res) => {
  try {
    const combo = await Combo.findByIdAndDelete(req.params.id);
    if (!combo) {
      return res.status(404).json({ status: 'error', message: 'Combo not found' });
    }
    res.status(200).json({ status: 'success', message: 'Combo deleted' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: 'Failed to delete combo' });
  }
};
