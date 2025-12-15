const Cart = require('../models/Cart');
const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');
const { AppError } = require('../../../middlewares/errorHandler');

class CartService {
  async getCart(userId) {
    let cart = await Cart.findOne({ userId })
      .populate('restaurantId', 'name delivery timing')
      .populate('items.menuItemId', 'name price image isAvailable');

    if (!cart) {
      cart = new Cart({ userId, items: [], totalAmount: 0 });
      await cart.save();
    }

    // Check item availability and update cart
    const updatedItems = [];
    let totalAmount = 0;

    for (let item of cart.items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      
      if (!menuItem || !menuItem.isAvailable) {
        continue; // Remove unavailable items
      }

      let itemTotal = item.price * item.quantity;
      
      // Add addons price
      if (item.customization.addons) {
        item.customization.addons.forEach(addon => {
          itemTotal += addon.price * item.quantity;
        });
      }

      updatedItems.push(item);
      totalAmount += itemTotal;
    }

    cart.items = updatedItems;
    cart.totalAmount = totalAmount;
    await cart.save();

    return cart;
  }

  async addToCart(userId, cartItem) {
    const { menuItemId, quantity, customization } = cartItem;
    
    const menuItem = await MenuItem.findById(menuItemId).populate('restaurantId');
    if (!menuItem || !menuItem.isAvailable) {
      throw new AppError('Menu item not available', 400);
    }

    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = new Cart({ 
        userId, 
        restaurantId: menuItem.restaurantId._id,
        items: [],
        totalAmount: 0 
      });
    }

    // Check if adding from different restaurant
    if (cart.restaurantId && 
        cart.restaurantId.toString() !== menuItem.restaurantId._id.toString()) {
      // Clear cart and start fresh with new restaurant
      cart.items = [];
      cart.restaurantId = menuItem.restaurantId._id;
    }

    // Calculate item price
    let itemPrice = menuItem.price;
    let addonsPrice = 0;

    if (customization && customization.addons) {
      customization.addons.forEach(addon => {
        addonsPrice += addon.price;
      });
    }

    const totalItemPrice = (itemPrice + addonsPrice) * quantity;

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      item => item.menuItemId.toString() === menuItemId
    );

    if (existingItemIndex > -1) {
      // Update existing item
      cart.items[existingItemIndex].quantity += quantity;
      cart.items[existingItemIndex].price = itemPrice + addonsPrice;
      cart.items[existingItemIndex].customization = customization || {};
    } else {
      // Add new item
      cart.items.push({
        menuItemId,
        quantity,
        price: itemPrice + addonsPrice,
        customization: customization || {}
      });
    }

    // Recalculate total
    cart.totalAmount = cart.items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);

    await cart.save();
    return await this.getCart(userId);
  }

  async updateCartItem(userId, itemId, updates) {
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    const itemIndex = cart.items.findIndex(
      item => item._id.toString() === itemId
    );

    if (itemIndex === -1) {
      throw new AppError('Item not found in cart', 404);
    }

    if (updates.quantity !== undefined) {
      if (updates.quantity <= 0) {
        // Remove item if quantity is 0 or less
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = updates.quantity;
      }
    }

    if (updates.customization) {
      cart.items[itemIndex].customization = updates.customization;
    }

    // Recalculate total
    cart.totalAmount = cart.items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);

    await cart.save();
    return await this.getCart(userId);
  }

  async clearCart(userId) {
    const cart = await Cart.findOne({ userId });
    if (cart) {
      cart.items = [];
      cart.totalAmount = 0;
      cart.restaurantId = null;
      await cart.save();
    }
    return { message: 'Cart cleared successfully' };
  }
}

module.exports = new CartService();