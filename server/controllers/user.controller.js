const User = require('../models/User');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist cart.product');
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    );
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

exports.addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.addresses.push(req.body);
    await user.save();
    res.status(201).json({ status: 'success', data: user.addresses });
  } catch (error) {
    next(error);
  }
};

exports.updateAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.addressId);
    if (!address) {
      return res.status(404).json({ status: 'error', message: 'Address not found' });
    }
    Object.assign(address, req.body);
    await user.save();
    res.status(200).json({ status: 'success', data: user.addresses });
  } catch (error) {
    next(error);
  }
};

exports.deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.addresses.pull(req.params.addressId);
    await user.save();
    res.status(200).json({ status: 'success', data: user.addresses });
  } catch (error) {
    next(error);
  }
};

exports.getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist');
    res.status(200).json({ status: 'success', data: user.wishlist });
  } catch (error) {
    next(error);
  }
};

exports.addToWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.wishlist.includes(req.params.productId)) {
      user.wishlist.push(req.params.productId);
      await user.save();
    }
    res.status(200).json({ status: 'success', data: user.wishlist });
  } catch (error) {
    next(error);
  }
};

exports.removeFromWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.wishlist.pull(req.params.productId);
    await user.save();
    res.status(200).json({ status: 'success', data: user.wishlist });
  } catch (error) {
    next(error);
  }
};

exports.getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('cart.product');
    res.status(200).json({ status: 'success', data: user.cart });
  } catch (error) {
    next(error);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity, variant } = req.body;
    const user = await User.findById(req.user.id);
    
    const existingItem = user.cart.find(item => 
      item.product.toString() === productId && item.variant === variant
    );
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      user.cart.push({ product: productId, quantity, variant });
    }
    
    await user.save();
    await user.populate('cart.product');
    res.status(200).json({ status: 'success', data: user.cart });
  } catch (error) {
    next(error);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const user = await User.findById(req.user.id);
    const cartItem = user.cart.find(item => item.product.toString() === req.params.productId);
    
    if (!cartItem) {
      return res.status(404).json({ status: 'error', message: 'Item not in cart' });
    }
    
    cartItem.quantity = quantity;
    await user.save();
    await user.populate('cart.product');
    res.status(200).json({ status: 'success', data: user.cart });
  } catch (error) {
    next(error);
  }
};

exports.removeFromCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.cart = user.cart.filter(item => item.product.toString() !== req.params.productId);
    await user.save();
    res.status(200).json({ status: 'success', data: user.cart });
  } catch (error) {
    next(error);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.cart = [];
    await user.save();
    res.status(200).json({ status: 'success', message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};
