const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const MenuCategory = require('../models/MenuCategory');
const MenuItem = require('../models/MenuItem');
const { AppError } = require('../../../middlewares/errorHandler');

class VendorService {
  async getVendorOrders(vendorId, status, page = 1, limit = 10) {
    const restaurant = await Restaurant.findOne({ vendorId });
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    let query = { restaurantId: restaurant._id };
    if (status && status !== 'all') {
      query.status = status;
    }

    const skip = (page - 1) * limit;
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name phone')
      .select('orderId status orderAmount.total items timing.orderedAt');

    const total = await Order.countDocuments(query);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getVendorAnalytics(vendorId, period = 'week') {
    const restaurant = await Restaurant.findOne({ vendorId });
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    const now = new Date();
    let startDate;

    switch (period) {
      case 'today':
        startDate = new Date(now.setHours(0, 0, 0, 0));
        break;
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      default:
        startDate = new Date(now.setDate(now.getDate() - 7));
    }

    const analytics = await Order.aggregate([
      {
        $match: {
          restaurantId: restaurant._id,
          createdAt: { $gte: startDate },
          status: { $in: ['delivered', 'out_for_delivery', 'ready'] }
        }
      },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$orderAmount.total' },
          completedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          averageOrderValue: { $avg: '$orderAmount.total' }
        }
      }
    ]);

    const dailyOrders = await Order.aggregate([
      {
        $match: {
          restaurantId: restaurant._id,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          orders: { $sum: 1 },
          revenue: { $sum: '$orderAmount.total' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return {
      summary: analytics[0] || {
        totalOrders: 0,
        totalRevenue: 0,
        completedOrders: 0,
        averageOrderValue: 0
      },
      dailyTrends: dailyOrders
    };
  }

//   async addMenuItem(vendorId, menuItemData) {
//     const restaurant = await Restaurant.findOne({ vendorId });
//     if (!restaurant) {
//       throw new AppError('Restaurant not found', 404);
//     }

//     // Verify category belongs to this restaurant
//     const category = await MenuCategory.findOne({
//       _id: menuItemData.categoryId,
//       restaurantId: restaurant._id
//     });

//     if (!category) {
//       throw new AppError('Category not found', 404);
//     }

//     const menuItem = new MenuItem({
//       ...menuItemData,
//       restaurantId: restaurant._id
//     });

//     await menuItem.save();
//     return menuItem;
//   }

async addMenuItem(vendorId, menuItemData) {
    console.log('addMenuItem called with:', { vendorId, menuItemData });
    
    // Find vendor's restaurant
    const restaurant = await Restaurant.findOne({ vendorId });
    console.log('Restaurant found:', restaurant);
    
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    // Verify category belongs to this restaurant
    const category = await MenuCategory.findOne({
      _id: menuItemData.categoryId,
      restaurantId: restaurant._id
    });

    console.log('Category search query:', {
      categoryId: menuItemData.categoryId,
      restaurantId: restaurant._id
    });
    console.log('Category found:', category);

    if (!category) {
      // Let's check what categories actually exist for this restaurant
      const allCategories = await MenuCategory.find({ restaurantId: restaurant._id });
      console.log('All categories for this restaurant:', allCategories);
      
      throw new AppError(`Category not found. Available categories: ${allCategories.map(c => c.name).join(', ')}`, 404);
    }

    // Create the menu item
    const menuItem = new MenuItem({
      ...menuItemData,
      restaurantId: restaurant._id
    });

    await menuItem.save();
    console.log('Menu item created successfully:', menuItem);
    
    return menuItem;
  }

  async updateMenuItem(vendorId, itemId, updateData) {
    const restaurant = await Restaurant.findOne({ vendorId });
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    const menuItem = await MenuItem.findOne({
      _id: itemId,
      restaurantId: restaurant._id
    });

    if (!menuItem) {
      throw new AppError('Menu item not found', 404);
    }

    Object.assign(menuItem, updateData);
    await menuItem.save();

    return menuItem;
  }
}

module.exports = new VendorService();