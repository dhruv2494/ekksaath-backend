const Restaurant = require('../models/Restaurant');
const MenuCategory = require('../models/MenuCategory');
const MenuItem = require('../models/MenuItem');
const { AppError } = require('../../../middlewares/errorHandler');

class RestaurantService {
  async getNearbyRestaurants(userLocation, filters = {}) {
    const { lat, lng, maxDistance = 10000 } = userLocation; // 10km default
    const { cuisine, rating, isVeg, sortBy = 'rating', page = 1, limit = 10 } = filters;

    // Build base query
    let query = {
      status: 'active',
      'timing.isOpen': true
    };

    // Add geospatial query using $geoWithin
    if (lat && lng) {
      query['address.coordinates'] = {
        $geoWithin: {
          $centerSphere: [
            [parseFloat(lng), parseFloat(lat)],
            maxDistance / 6378100 // Convert meters to radians (Earth radius ~6378100m)
          ]
        }
      };
    }

    // Apply filters
    if (cuisine) query.cuisineType = cuisine;
    if (rating) query['rating.average'] = { $gte: parseFloat(rating) };
    if (isVeg !== undefined) {
      if (isVeg === 'true') {
        query['features.isPureVeg'] = true;
      } else {
        query['features.isNonVeg'] = true;
      }
    }

    const skip = (page - 1) * limit;
    
    let sort = {};
    switch (sortBy) {
      case 'delivery_time':
        sort = { 'delivery.time': 1 };
        break;
      case 'min_order':
        sort = { 'delivery.minOrder': 1 };
        break;
      case 'distance':
        // For distance sorting, we need to use aggregation
        return await this.getNearbyRestaurantsWithDistance(userLocation, filters);
      default:
        sort = { 'rating.average': -1 };
    }

    try {
      const restaurants = await Restaurant.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-commission -timing._id -delivery._id');

      const total = await Restaurant.countDocuments(query);

      return {
        restaurants,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      throw new AppError('Error fetching restaurants', 500);
    }
  }

  // Alternative method for distance-based sorting
  async getNearbyRestaurantsWithDistance(userLocation, filters = {}) {
    const { lat, lng, maxDistance = 10000 } = userLocation;
    const { cuisine, rating, isVeg, page = 1, limit = 10 } = filters;

    const pipeline = [
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          distanceField: 'distance',
          maxDistance: maxDistance,
          spherical: true
        }
      },
      {
        $match: {
          status: 'active',
          'timing.isOpen': true
        }
      }
    ];

    // Add filters to pipeline
    if (cuisine) {
      pipeline[1].$match.cuisineType = cuisine;
    }
    if (rating) {
      pipeline[1].$match['rating.average'] = { $gte: parseFloat(rating) };
    }
    if (isVeg !== undefined) {
      if (isVeg === 'true') {
        pipeline[1].$match['features.isPureVeg'] = true;
      } else {
        pipeline[1].$match['features.isNonVeg'] = true;
      }
    }

    // Add pagination
    pipeline.push(
      { $skip: (parseInt(page) - 1) * parseInt(limit) },
      { $limit: parseInt(limit) },
      {
        $project: {
          commission: 0,
          'timing._id': 0,
          'delivery._id': 0
        }
      }
    );

    try {
      const restaurants = await Restaurant.aggregate(pipeline);
      const total = await Restaurant.countDocuments(pipeline[1].$match);

      return {
        restaurants,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error in aggregation:', error);
      // Fallback to simple query without distance
      return this.getNearbyRestaurantsSimple(userLocation, filters);
    }
  }

  // Simple fallback method without geospatial queries
  async getNearbyRestaurantsSimple(filters = {}) {
    const { cuisine, rating, isVeg, sortBy = 'rating', page = 1, limit = 10 } = filters;

    let query = {
      status: 'active',
      'timing.isOpen': true
    };

    if (cuisine) query.cuisineType = cuisine;
    if (rating) query['rating.average'] = { $gte: parseFloat(rating) };
    if (isVeg !== undefined) {
      if (isVeg === 'true') {
        query['features.isPureVeg'] = true;
      } else {
        query['features.isNonVeg'] = true;
      }
    }

    const skip = (page - 1) * limit;
    
    let sort = {};
    switch (sortBy) {
      case 'delivery_time':
        sort = { 'delivery.time': 1 };
        break;
      case 'min_order':
        sort = { 'delivery.minOrder': 1 };
        break;
      default:
        sort = { 'rating.average': -1 };
    }

    const restaurants = await Restaurant.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-commission -timing._id -delivery._id');

    const total = await Restaurant.countDocuments(query);

    return {
      restaurants,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getRestaurantMenu(restaurantId) {
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    const categories = await MenuCategory.find({ 
      restaurantId, 
      isActive: true 
    }).sort({ order: 1 });

    const menuItems = await MenuItem.find({
      restaurantId,
      isAvailable: true
    }).populate('categoryId', 'name');

    // Group items by category
    const menuByCategory = categories.map(category => ({
      category: category,
      items: menuItems.filter(item => 
        item.categoryId && item.categoryId._id.toString() === category._id.toString()
      )
    }));

    return {
      restaurant: {
        _id: restaurant._id,
        name: restaurant.name,
        rating: restaurant.rating,
        delivery: restaurant.delivery,
        timing: restaurant.timing
      },
      menu: menuByCategory
    };
  }

  async getRestaurantDetails(restaurantId) {
    const restaurant = await Restaurant.findById(restaurantId)
      .populate('vendorId', 'name email phone');
    
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    return restaurant;
  }
}

module.exports = new RestaurantService();