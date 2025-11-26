const Farmer = require('../models/Farmer');
const Product = require('../models/Product');
const Order = require('../models/Order');

exports.getAllFarmers = async (req, res, next) => {
  try {
    const farmers = await Farmer.find({ isVerified: true, isActive: true })
      .populate('user', 'name email phone');
    res.status(200).json({ status: 'success', data: farmers });
  } catch (error) {
    next(error);
  }
};

exports.getFarmerById = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('products');
    if (!farmer) {
      return res.status(404).json({ status: 'error', message: 'Farmer not found' });
    }
    res.status(200).json({ status: 'success', data: farmer });
  } catch (error) {
    next(error);
  }
};

exports.createFarmer = async (req, res, next) => {
  try {
    const farmer = await Farmer.create(req.body);
    res.status(201).json({ status: 'success', data: farmer });
  } catch (error) {
    next(error);
  }
};

exports.updateFarmer = async (req, res, next) => {
  try {
    const farmer = await Farmer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!farmer) {
      return res.status(404).json({ status: 'error', message: 'Farmer not found' });
    }
    res.status(200).json({ status: 'success', data: farmer });
  } catch (error) {
    next(error);
  }
};

exports.verifyFarmer = async (req, res, next) => {
  try {
    const farmer = await Farmer.findByIdAndUpdate(
      req.params.id,
      { isVerified: true, verificationStatus: 'verified' },
      { new: true }
    );
    if (!farmer) {
      return res.status(404).json({ status: 'error', message: 'Farmer not found' });
    }
    res.status(200).json({ status: 'success', data: farmer });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const farmer = await Farmer.findOne({ user: req.user.id });
    if (!farmer) {
      return res.status(404).json({ status: 'error', message: 'Farmer profile not found' });
    }
    
    const products = await Product.countDocuments({ farmer: farmer._id });
    const totalSales = await Order.aggregate([
      { $unwind: '$items' },
      { $match: { 'items.farmer': farmer._id } },
      { $group: { _id: null, total: { $sum: '$items.price' } } }
    ]);
    
    res.status(200).json({
      status: 'success',
      data: {
        products,
        earnings: farmer.earnings,
        totalSales: totalSales[0]?.total || 0,
        rating: farmer.rating
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getEarnings = async (req, res, next) => {
  try {
    const farmer = await Farmer.findOne({ user: req.user.id });
    if (!farmer) {
      return res.status(404).json({ status: 'error', message: 'Farmer profile not found' });
    }
    res.status(200).json({ status: 'success', data: farmer.earnings });
  } catch (error) {
    next(error);
  }
};

exports.addHarvestSchedule = async (req, res, next) => {
  try {
    const farmer = await Farmer.findOne({ user: req.user.id });
    if (!farmer) {
      return res.status(404).json({ status: 'error', message: 'Farmer profile not found' });
    }
    farmer.harvestSchedule.push(req.body);
    await farmer.save();
    res.status(201).json({ status: 'success', data: farmer.harvestSchedule });
  } catch (error) {
    next(error);
  }
};

exports.updateHarvestSchedule = async (req, res, next) => {
  try {
    const farmer = await Farmer.findOne({ user: req.user.id });
    if (!farmer) {
      return res.status(404).json({ status: 'error', message: 'Farmer profile not found' });
    }
    const schedule = farmer.harvestSchedule.id(req.params.id);
    if (!schedule) {
      return res.status(404).json({ status: 'error', message: 'Schedule not found' });
    }
    Object.assign(schedule, req.body);
    await farmer.save();
    res.status(200).json({ status: 'success', data: farmer.harvestSchedule });
  } catch (error) {
    next(error);
  }
};
