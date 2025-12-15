const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true
  },
  name: String,
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  customization: {
    addons: [{
      name: String,
      price: Number
    }],
    spiceLevel: String,
    instructions: String
  },
  totalPrice: Number
});

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true, // Remove index: true from here
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  deliveryPartnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  items: [orderItemSchema],
  orderAmount: {
    subtotal: Number,
    deliveryCharge: Number,
    tax: Number,
    discount: Number,
    tip: Number,
    total: Number
  },
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    instructions: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled', 'rejected'],
    default: 'pending'
  },
  payment: {
    method: {
      type: String,
      enum: ['card', 'upi', 'wallet', 'cash', 'netbanking'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: String
  },
  timing: {
    orderedAt: { type: Date, default: Date.now },
    confirmedAt: Date,
    preparedAt: Date,
    pickedUpAt: Date,
    deliveredAt: Date,
    cancelledAt: Date
  },
  cancellation: {
    reason: String,
    initiatedBy: String, // user, vendor, system
    refundAmount: Number
  },
  rating: {
    restaurant: Number,
    delivery: Number,
    comment: String
  },
  estimatedDelivery: Date,
  tracking: {
    currentLocation: {
      lat: Number,
      lng: Number
    },
    updates: [{
      status: String,
      timestamp: Date,
      message: String
    }]
  }
}, {
  timestamps: true
});

// Define indexes separately (remove duplicate definitions)
orderSchema.index({ userId: 1 });
orderSchema.index({ restaurantId: 1 });
orderSchema.index({ status: 1 });

// Generate order ID before saving
orderSchema.pre('save', function(next) {
  if (!this.orderId) {
    this.orderId = 'FOOD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);