const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// POST /api/orders - Place a new order
exports.placeOrder = async (req, res) => {
  try {
    const { userName, products } = req.body;

    if (!userName) {
      return res.status(400).json({ success: false, message: 'userName is required' });
    }

    let itemsToOrder = [];
    let orderedFromCart = false;

    if (products && Array.isArray(products) && products.length > 0) {
      itemsToOrder = products;
    } else {
      const cartItems = await Cart.find({ userName });
      if (cartItems.length === 0) {
        return res.status(400).json({ success: false, message: 'No products provided and user cart is empty' });
      }
      itemsToOrder = cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity
      }));
      orderedFromCart = true;
    }

    let totalAmount = 0;
    const verifiedProducts = [];

    for (const item of itemsToOrder) {
      if (!mongoose.Types.ObjectId.isValid(item.productId)) {
        return res.status(400).json({ success: false, message: `Invalid productId: ${item.productId}` });
      }
      if (!item.quantity || item.quantity <= 0) {
        return res.status(400).json({ success: false, message: 'Quantity must be greater than zero' });
      }

      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found: ${item.productId}` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.productName}. Available: ${product.stock}`
        });
      }

      totalAmount += product.price * item.quantity;
      verifiedProducts.push({
        productDoc: product,
        productId: product._id,
        productName: product.productName,
        price: product.price,
        quantity: item.quantity
      });
    }

    for (const item of verifiedProducts) {
      item.productDoc.stock -= item.quantity;
      await item.productDoc.save();
    }

    const order = await Order.create({
      userName,
      products: verifiedProducts.map(({ productId, productName, price, quantity }) => ({
        productId,
        productName,
        price,
        quantity
      })),
      totalAmount,
      orderStatus: 'Placed'
    });

    if (orderedFromCart) {
      await Cart.deleteMany({ userName });
    }

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET /api/orders - Retrieve all orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('products.productId');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/orders/:id - Retrieve order by ID
exports.getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID format' });
    }

    const order = await Order.findById(req.params.id).populate('products.productId');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/orders/:id/status - Update order status (Shipped or Delivered)
exports.updateOrderStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID format' });
    }

    const { orderStatus } = req.body;
    const allowedStatuses = ['Shipped', 'Delivered'];

    if (!orderStatus || !allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid orderStatus. Allowed updates are: Shipped or Delivered'
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
