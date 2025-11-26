const DeliveryAgent = require('../models/DeliveryAgent');
const Order = require('../models/Order');

exports.getMyDeliveries = async (req, res, next) => {
  try {
    const agent = await DeliveryAgent.findOne({ user: req.user.id });
    if (!agent) {
      return res.status(404).json({ status: 'error', message: 'Delivery agent profile not found' });
    }
    
    const orders = await Order.find({ deliveryAgent: agent._id })
      .populate('user', 'name phone')
      .sort('-createdAt');
    
    res.status(200).json({ status: 'success', data: orders });
  } catch (error) {
    next(error);
  }
};

exports.updateLocation = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;
    const agent = await DeliveryAgent.findOneAndUpdate(
      { user: req.user.id },
      { currentLocation: { latitude, longitude, lastUpdated: new Date() } },
      { new: true }
    );
    res.status(200).json({ status: 'success', data: agent });
  } catch (error) {
    next(error);
  }
};

exports.updateAvailability = async (req, res, next) => {
  try {
    const agent = await DeliveryAgent.findOneAndUpdate(
      { user: req.user.id },
      { 'availability.isAvailable': req.body.isAvailable },
      { new: true }
    );
    res.status(200).json({ status: 'success', data: agent });
  } catch (error) {
    next(error);
  }
};

exports.getAllAgents = async (req, res, next) => {
  try {
    const agents = await DeliveryAgent.find().populate('user', 'name email phone');
    res.status(200).json({ status: 'success', data: agents });
  } catch (error) {
    next(error);
  }
};

exports.getAgentById = async (req, res, next) => {
  try {
    const agent = await DeliveryAgent.findById(req.params.id).populate('user');
    if (!agent) {
      return res.status(404).json({ status: 'error', message: 'Agent not found' });
    }
    res.status(200).json({ status: 'success', data: agent });
  } catch (error) {
    next(error);
  }
};

exports.createAgent = async (req, res, next) => {
  try {
    const agent = await DeliveryAgent.create(req.body);
    res.status(201).json({ status: 'success', data: agent });
  } catch (error) {
    next(error);
  }
};

exports.updateAgent = async (req, res, next) => {
  try {
    const agent = await DeliveryAgent.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!agent) {
      return res.status(404).json({ status: 'error', message: 'Agent not found' });
    }
    res.status(200).json({ status: 'success', data: agent });
  } catch (error) {
    next(error);
  }
};

exports.verifyAgent = async (req, res, next) => {
  try {
    const agent = await DeliveryAgent.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    );
    if (!agent) {
      return res.status(404).json({ status: 'error', message: 'Agent not found' });
    }
    res.status(200).json({ status: 'success', data: agent });
  } catch (error) {
    next(error);
  }
};
