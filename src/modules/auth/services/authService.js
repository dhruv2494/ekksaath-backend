const User = require('../models/User');
const { generateToken } = require('../../../shared/utils/jwt');
const { AppError } = require('../../../middlewares/errorHandler');

class AuthService {
  async register(userData) {
    const existingUser = await User.findOne({
      $or: [
        { email: userData.email },
        { phone: userData.phone }
      ]
    });

    if (existingUser) {
      throw new AppError('User with this email or phone already exists', 400);
    }

    // Extract base user data
    const { businessName, licenseNumber, specialization, serviceType, hotelType, vehicleType, experience, address, ...baseData } = userData;

    const user = new User(baseData);
    
    // Set role-specific data
    user.setRoleData(userData);

    await user.save();

    const userResponse = user.toJSON();
    delete userResponse.password;

    return { user: userResponse };
  }

  // ... rest of the methods remain the same
  async login(email, password) {
    const user = await User.findOne({ email, isActive: true });
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken({
      userId: user._id,
      email: user.email,
      role: user.role
    });

    const userResponse = user.toJSON();
    delete userResponse.password;

    return { user: userResponse, token };
  }

  async resetPassword(email, newPassword) {
    const user = await User.findOne({ email, isActive: true });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    user.password = newPassword;
    await user.save();

    return { message: 'Password reset successfully' };
  }

  async getProfile(userId) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }

  async updateProfile(userId, updateData) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async logout(userId) {
    return { message: 'Logged out successfully' };
  }
}

module.exports = new AuthService();