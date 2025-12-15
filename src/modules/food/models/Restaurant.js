const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  cuisineType: {
    type: String,
    required: true,
    enum: ['indian', 'chinese', 'italian', 'mexican', 'thai', 'continental', 'fast_food', 'desserts', 'beverages']
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  contact: {
    phone: String,
    email: String
  },
  images: [String],
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  delivery: {
    minOrder: { type: Number, default: 0 },
    charge: { type: Number, default: 0 },
    time: { type: String, default: '30-40 min' },
    radius: { type: Number, default: 5 } // in km
  },
  timing: {
    open: String, // "09:00"
    close: String, // "23:00"
    isOpen: { type: Boolean, default: true }
  },
  features: {
    isVeg: Boolean,
    isNonVeg: Boolean,
    hasDelivery: { type: Boolean, default: true },
    hasTakeaway: { type: Boolean, default: true },
    isPureVeg: Boolean
  },
  commission: {
    rate: { type: Number, default: 10 }, // percentage
    type: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

restaurantSchema.index({ 'address.coordinates': '2dsphere' });
restaurantSchema.index({ cuisineType: 1 });
restaurantSchema.index({ rating: -1 });

module.exports = mongoose.model('Restaurant', restaurantSchema);