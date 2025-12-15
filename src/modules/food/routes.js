const express = require('express');
const router = express.Router();
const { auth, authorize, moduleAuth } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validation');

// Controllers
const restaurantController = require('./controllers/restaurantController');
const cartController = require('./controllers/cartController');
const orderController = require('./controllers/orderController');
const vendorController = require('./controllers/vendorController');

// Validators
const foodValidators = require('./validators/foodValidators');

/**
 * @swagger
 * tags:
 *   - name: Food
 *     description: Food delivery operations
 *   - name: Food - Vendor
 *     description: Vendor-specific operations
 */

// Public routes
router.get('/restaurants', 
  validate(foodValidators.restaurantQuerySchema, 'query'), 
  restaurantController.getNearbyRestaurants
);

router.get('/menu/:id', 
  restaurantController.getRestaurantMenu
);

router.get('/restaurants/:id', 
  restaurantController.getRestaurantDetails
);

// User routes (require authentication)
router.use(auth);
router.use(moduleAuth('food'));

// Cart routes
router.get('/cart', 
  cartController.getCart
);

router.post('/cart', 
  validate(foodValidators.cartItemSchema), 
  cartController.addToCart
);

router.put('/cart/:itemId', 
  cartController.updateCartItem
);

router.delete('/cart', 
  cartController.clearCart
);

// Order routes
router.post('/order', 
  validate(foodValidators.orderSchema), 
  orderController.placeOrder
);

router.get('/order/:id', 
  orderController.getOrderDetails
);

router.get('/orders', 
  orderController.getUserOrders
);

router.put('/order/:id/cancel', 
  orderController.cancelOrder
);

router.get('/track/:id', 
  orderController.trackOrder
);

// Vendor routes (require vendor role)
router.use('/vendor', authorize('vendor', 'admin'));

router.get('/vendor/orders', 
  vendorController.getVendorOrders
);

router.put('/vendor/order/status', 
  vendorController.updateOrderStatus
);

router.get('/vendor/analytics', 
  vendorController.getVendorAnalytics
);

router.post('/vendor/menu', 
  validate(foodValidators.menuItemSchema), 
  vendorController.addMenuItem
);

router.put('/vendor/menu/:id', 
  vendorController.updateMenuItem
);

module.exports = router;