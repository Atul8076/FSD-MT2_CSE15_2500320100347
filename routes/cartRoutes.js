const express = require('express');
const router = express.Router();
const {
  addToCart,
  getUserCart,
  updateCartQuantity,
  removeCartItem
} = require('../controllers/cartController');

router.post('/', addToCart);
router.get('/:userName', getUserCart);
router.put('/:id', updateCartQuantity);
router.delete('/:id', removeCartItem);

module.exports = router;
