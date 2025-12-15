const Joi = require('joi');

exports.restaurantQuerySchema = Joi.object({
  lat: Joi.number().min(-90).max(90),
  lng: Joi.number().min(-180).max(180),
  cuisine: Joi.string(),
  rating: Joi.number().min(1).max(5),
  maxDeliveryTime: Joi.number().min(0),
  isVeg: Joi.boolean(),
  sortBy: Joi.string().valid('rating', 'delivery_time', 'min_order', 'distance'),
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(50).default(10)
});

exports.cartItemSchema = Joi.object({
  menuItemId: Joi.string().required(),
  quantity: Joi.number().min(1).default(1),
  customization: Joi.object({
    addons: Joi.array().items(Joi.object({
      name: Joi.string().required(),
      price: Joi.number().min(0).required()
    })),
    spiceLevel: Joi.string().valid('mild', 'medium', 'spicy'),
    instructions: Joi.string().max(200)
  }).optional()
});

exports.orderSchema = Joi.object({
  restaurantId: Joi.string().required(),
  deliveryAddress: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    pincode: Joi.string().length(6).required(),
    coordinates: Joi.object({
      lat: Joi.number().required(),
      lng: Joi.number().required()
    }).optional(),
    instructions: Joi.string().max(200).optional()
  }).required(),
  paymentMethod: Joi.string().valid('card', 'upi', 'wallet', 'cash', 'netbanking').required(),
  tip: Joi.number().min(0).default(0)
});

exports.reviewSchema = Joi.object({
  orderId: Joi.string().required(),
  restaurantRating: Joi.number().min(1).max(5).required(),
  deliveryRating: Joi.number().min(1).max(5).required(),
  comment: Joi.string().max(500).optional()
});

exports.menuItemSchema = Joi.object({
  categoryId: Joi.string().required(),
  name: Joi.string().required(),
  description: Joi.string().optional(),
  price: Joi.number().min(0).required(),
  originalPrice: Joi.number().min(0).optional(),
  isVeg: Joi.boolean().default(true),
  preparationTime: Joi.number().min(0).optional(),
  tags: Joi.array().items(Joi.string()).optional()
});