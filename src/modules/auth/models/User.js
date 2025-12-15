const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Info
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  
  // Role Management
  role: {
    type: String,
    enum: ['user', 'vendor', 'driver', 'lab', 'hotel', 'doctor', 'service_provider', 'pharmacy', 'admin'],
    required: true,
    default: 'user'
  },
  
  // Role-specific data storage
  roleData: {
    // Common business fields
    businessName: String,
    licenseNumber: String,
    
    // Specific fields
    specialization: String, // doctor
    serviceType: String, // service_provider
    hotelType: String, // hotel
    vehicleType: String, // driver
    experience: Number,
    
    // Address
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    }
  },
  
  // Social Login
  socialLogin: {
    googleId: String,
    facebookId: String,
    appleId: String
  },
  
  // Verification Status
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },
  
  // KYC Status
  kycStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'not_submitted'],
    default: 'not_submitted'
  },
  
  // Wallet
  wallet: {
    balance: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date
}, {
  timestamps: true
});

// Indexes
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ phone: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ 'roleData.address.coordinates': '2dsphere' });

// Password hashing
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Method to handle role-specific data during registration
userSchema.methods.setRoleData = function(data) {
  const roleFields = {
    vendor: ['businessName', 'licenseNumber', 'address'],
    driver: ['licenseNumber', 'vehicleType', 'address'],
    doctor: ['specialization', 'licenseNumber', 'experience', 'address'],
    lab: ['businessName', 'licenseNumber', 'address'],
    hotel: ['businessName', 'hotelType', 'address'],
    service_provider: ['serviceType', 'experience', 'address'],
    pharmacy: ['businessName', 'licenseNumber', 'address']
  };

  const fields = roleFields[this.role] || [];
  
  fields.forEach(field => {
    if (data[field] !== undefined) {
      if (field === 'address' && typeof data[field] === 'object') {
        this.roleData.address = data[field];
      } else {
        this.roleData[field] = data[field];
      }
    }
  });
};

// Password comparison
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Role checking
userSchema.methods.hasRole = function(roles) {
  return Array.isArray(roles) ? roles.includes(this.role) : this.role === roles;
};

module.exports = mongoose.model('User', userSchema);