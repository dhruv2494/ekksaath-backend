const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const { AppError } = require('../../../middlewares/errorHandler');

class ReviewService {
  async submitReview(userId, reviewData) {
    const { orderId, restaurantRating, deliveryRating, comment } = reviewData;

    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.status !== 'delivered') {
      throw new AppError('Can only review delivered orders', 400);
    }

    if (order.rating && order.rating.restaurant) {
      throw new AppError('Order already reviewed', 400);
    }

    // Update order with rating
    order.rating = {
      restaurant: restaurantRating,
      delivery: deliveryRating,
      comment
    };
    await order.save();

    // Update restaurant rating
    await this.updateRestaurantRating(order.restaurantId);

    return order;
  }

  async updateRestaurantRating(restaurantId) {
    const ratingStats = await Order.aggregate([
      {
        $match: {
          restaurantId: restaurantId,
          'rating.restaurant': { $exists: true }
        }
      },
      {
        $group: {
          _id: '$restaurantId',
          averageRating: { $avg: '$rating.restaurant' },
          ratingCount: { $sum: 1 }
        }
      }
    ]);

    if (ratingStats.length > 0) {
      await Restaurant.findByIdAndUpdate(restaurantId, {
        rating: {
          average: Math.round(ratingStats[0].averageRating * 10) / 10,
          count: ratingStats[0].ratingCount
        }
      });
    }
  }

  async getRestaurantReviews(restaurantId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const reviews = await Order.find({
      restaurantId,
      'rating.restaurant': { $exists: true }
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name')
      .select('rating timing.deliveredAt userId');

    const total = await Order.countDocuments({
      restaurantId,
      'rating.restaurant': { $exists: true }
    });

    return {
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

module.exports = new ReviewService();