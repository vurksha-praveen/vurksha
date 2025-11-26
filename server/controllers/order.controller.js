const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Combo = require('../models/Combo');
const User = require('../models/User');
const { sendEmail, templates } = require('../utils/email');

const DELIVERY_OPTION_PRICING = {
  'super-fast': 30,
  express: 30,
  'fast': 20,
  speed: 20,
  'free': 0,
  standard: 0,
  'free-delivery': 0
};

// ✅ Helper function to auto-generate a unique order number
async function generateOrderNumber() {
  const count = await Order.countDocuments();
  return `ORD-${String(count + 1).padStart(6, '0')}`;
}

// 🧾 CREATE ORDER
exports.createOrder = async (req, res, next) => {
  try {
    console.log('🔍 Backend received order payload:', JSON.stringify(req.body, null, 2));
    console.log('👤 User from token:', req.user?.id);

    if (!req.user?.id) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized: Missing user token' });
    }

    const {
      items,
      shippingAddress,
      paymentMethod,
      orderNumber, // Optional — if frontend provided one
      deliveryOption,
      deliveryCharge: requestedDeliveryCharge
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Order items are required.' });
    }

    // ✅ Auto-generate order number if not provided
    const finalOrderNumber = orderNumber || await generateOrderNumber();

    let subtotal = 0;
    const orderItems = [];

    // 🧮 Calculate item prices and update stock
    for (const item of items) {
      let product, price, itemDetails;
      
      if (item.type === 'combo') {
        // Handle combo item - ensure we have a valid combo ID
        let comboId = item.combo;
        
        // Remove 'combo-' prefix if present
        if (typeof comboId === 'string' && comboId.startsWith('combo-')) {
          comboId = comboId.replace('combo-', '');
        }
        
        // Validate the combo ID format
        if (!mongoose.Types.ObjectId.isValid(comboId)) {
          return res.status(400).json({ 
            status: 'error',
            message: `Invalid combo ID format: ${item.combo}`
          });
        }
        
        const combo = await Combo.findById(comboId);
        if (!combo) {
          return res.status(404).json({ 
            status: 'error', 
            message: `Combo not found with ID: ${comboId}` 
          });
        }
        
        // Check combo stock
        if (combo.stock < item.quantity) {
          return res.status(400).json({ 
            status: 'error', 
            message: `Insufficient stock for combo ${combo.name}` 
          });
        }
        
        price = combo.price;
        const finalPrice = price * item.quantity;
        subtotal += finalPrice;
        
        itemDetails = {
          type: 'combo',
          combo: combo._id,
          name: item.name || combo.name,
          image: item.image || combo.image,
          quantity: item.quantity,
          variant: item.variant || null,
          weight: item.variant || null,
          unitPrice: price,
          price: finalPrice,
          finalPrice,
          category: 'combo'
        };
        
        // Update combo stock
        combo.stock -= item.quantity;
        combo.soldCount = (combo.soldCount || 0) + item.quantity;
        await combo.save();
      } else {
        // Handle regular product
        product = await Product.findById(item.product);
        if (!product) {
          return res.status(404).json({ 
            status: 'error', 
            message: `Product ${item.product} not found` 
          });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({ 
            status: 'error', 
            message: `Insufficient stock for ${product.name}` 
          });
        }

        const resolveVariantKey = (value) => {
          if (!value) return '';
          return value.toString().trim().toLowerCase();
        };

        const requestedVariantKey = resolveVariantKey(
          typeof item.variant === 'object' ? item.variant?.weight || item.variant?.label : item.variant
        ) || resolveVariantKey(item.weight);

        const variant = product.variants.find(v => resolveVariantKey(v.weight) === requestedVariantKey);

        const normalizeNumber = (val) => {
          const num = Number(val);
          return Number.isFinite(num) ? num : null;
        };

        const frontendUnitPrice = normalizeNumber(item.unitPrice);
        const variantUnitPrice = normalizeNumber(variant?.price);
        const baseUnitPrice = normalizeNumber(product.basePrice);

        // Use the price from frontend if available, otherwise fall back to variant or base price
        const unitPrice = frontendUnitPrice ?? variantUnitPrice ?? baseUnitPrice ?? 0;
        const finalPrice = unitPrice * item.quantity;
        subtotal += finalPrice;
        
        itemDetails = {
          type: 'product',
          product: product._id,
          name: item.name || product.name,
          image: item.image || (product.images?.[0]?.url || null),
          quantity: item.quantity,
          variant: item.variant || variant?.weight || null,
          weight: variant?.weight || item.weight || item.variant || null,  // Explicitly save weight
          unitPrice: unitPrice,         // Save the unit price
          price: finalPrice,            // Total price for the line item
          finalPrice: finalPrice,       // For consistency
          farmer: product.farmer || null
        };

        // Update product stock
        product.stock -= item.quantity;
        product.soldCount = (product.soldCount || 0) + item.quantity;
        await product.save();
      }
      
      orderItems.push(itemDetails);
    }

    // 🧾 Calculate totals
    const normalizedOption = typeof deliveryOption === 'string' ? deliveryOption.toLowerCase() : null;
    const qualifiesForAutoFree = subtotal > 500;

    const safeRequestedCharge = typeof requestedDeliveryCharge === 'number'
      ? Math.max(0, requestedDeliveryCharge)
      : null;

    let deliveryCharge;
    if (normalizedOption && Object.prototype.hasOwnProperty.call(DELIVERY_OPTION_PRICING, normalizedOption)) {
      deliveryCharge = DELIVERY_OPTION_PRICING[normalizedOption];
    } else if (safeRequestedCharge !== null) {
      deliveryCharge = safeRequestedCharge;
    } else {
      deliveryCharge = qualifiesForAutoFree ? 0 : 40;
    }

    if (qualifiesForAutoFree) {
      deliveryCharge = 0;
    }

    const tax = 0;
    const total = subtotal + deliveryCharge;

    // 🛒 Create order
    const order = await Order.create({
      orderNumber: finalOrderNumber,
      user: req.user.id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      deliveryCharge,
      tax,
      total,
      status: 'pending',
    });

    // 🧹 Clear user's cart
    const user = await User.findById(req.user.id);
    if (user) {
      user.cart = [];
      await user.save();
    }

    // ✉️ Send order confirmation email
    try {
      if (user?.email) {
        await sendEmail({
          email: user.email,
          subject: 'Order Confirmation',
          html: templates.orderConfirmation(user.name || 'Customer', order.orderNumber, total)
        });
      }
    } catch (emailError) {
      console.error('⚠️ Order email failed:', emailError.message);
    }

    res.status(201).json({ status: 'success', data: order });

  } catch (error) {
    console.error('❌ Order creation failed:', error.message);
    console.error('❌ Full error stack:', error.stack);
    next(error);
  }
};

// 🧍‍♂️ GET USER'S ORDERS
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product', 'name images')
      .sort('-createdAt');
    res.status(200).json({ status: 'success', data: orders });
  } catch (error) {
    next(error);
  }
};

// 🔍 GET ORDER BY ID
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name images')
      .populate('deliveryAgent', 'user vehicleNumber');

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    res.status(200).json({ status: 'success', data: order });
  } catch (error) {
    next(error);
  }
};

// 📦 GET ALL ORDERS (Admin)
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};

    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .populate('items.product', 'name')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Order.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: orders,
      pagination: {
        page: Number(page),
        pages: Math.ceil(count / limit),
        total: count
      }
    });
  } catch (error) {
    next(error);
  }
};

// 🔄 UPDATE ORDER STATUS
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    order.status = status;
    order.statusHistory.push({ status, note, updatedBy: req.user.id });

    if (status === 'delivered') {
      order.actualDelivery = new Date();
    }

    await order.save();
    res.status(200).json({ status: 'success', data: order });
  } catch (error) {
    next(error);
  }
};

// ❌ CANCEL ORDER
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    if (['shipped', 'delivered'].includes(order.status)) {
      return res.status(400).json({ status: 'error', message: 'Cannot cancel order at this stage' });
    }

    order.status = 'cancelled';
    order.cancellationReason = req.body.reason || 'User cancelled';
    await order.save();

    res.status(200).json({ status: 'success', data: order });
  } catch (error) {
    next(error);
  }
};

// 🔁 REORDER ITEMS
exports.reorder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    const user = await User.findById(req.user.id);
    user.cart = order.items.map(item => ({
      product: item.product,
      quantity: item.quantity,
      variant: item.variant
    }));
    await user.save();

    res.status(200).json({ status: 'success', message: 'Items added to cart' });
  } catch (error) {
    next(error);
  }
};

// ⭐ ADD ORDER REVIEW
exports.addOrderReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    order.rating = { value: rating, comment, createdAt: new Date() };
    await order.save();

    res.status(200).json({ status: 'success', data: order });
  } catch (error) {
    next(error);
  }
};

// 🚚 ASSIGN DELIVERY AGENT
exports.assignDeliveryAgent = async (req, res, next) => {
  try {
    const { deliveryAgentId } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { deliveryAgent: deliveryAgentId },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    res.status(200).json({ status: 'success', data: order });
  } catch (error) {
    next(error);
  }
};
