const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// POST /api/cart - Add a product to cart
exports.addToCart = async (req, res) => {
  try {
    const { userName, productId, quantity } = req.body;

    if (!userName || !productId || quantity === undefined) {
      return res.status(400).json({ success: false, message: 'userName, productId, and quantity are required' });
    }

    if (quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be greater than zero' });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid productId format' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product does not exist' });
    }

    let existingCartItem = await Cart.findOne({ userName, productId });
    const requestedTotalQty = existingCartItem ? existingCartItem.quantity + quantity : quantity;

    if (product.stock < requestedTotalQty) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available stock: ${product.stock}`
      });
    }

    if (existingCartItem) {
      existingCartItem.quantity = requestedTotalQty;
      await existingCartItem.save();
      const populated = await existingCartItem.populate('productId');
      return res.status(200).json({ success: true, data: populated });
    }

    const cartItem = await Cart.create({ userName, productId, quantity });
    const populatedItem = await cartItem.populate('productId');

    res.status(201).json({ success: true, data: populatedItem });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET /api/cart/:userName - Retrieve cart items of a user
exports.getUserCart = async (req, res) => {
  try {
    const cartItems = await Cart.find({ userName: req.params.userName }).populate('productId');
    res.status(200).json({ success: true, count: cartItems.length, data: cartItems });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/cart/:id - Update product quantity in cart
exports.updateCartQuantity = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid cart item ID format' });
    }

    const { quantity } = req.body;
    if (quantity === undefined || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be greater than zero' });
    }

    const cartItem = await Cart.findById(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    const product = await Product.findById(cartItem.productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Associated product no longer exists' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available stock: ${product.stock}`
      });
    }

    cartItem.quantity = quantity;
    await cartItem.save();
    const populated = await cartItem.populate('productId');

    res.status(200).json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE /api/cart/:id - Remove an item from cart
exports.removeCartItem = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid cart item ID format' });
    }

    const cartItem = await Cart.findByIdAndDelete(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    res.status(200).json({ success: true, message: 'Item removed from cart successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
