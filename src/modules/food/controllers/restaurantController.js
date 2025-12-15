const restaurantService = require('../services/restaurantService');
const { AppError } = require('../../../middlewares/errorHandler');

class RestaurantController {
  async getNearbyRestaurants(req, res, next) {
    try {
      const { lat, lng, ...filters } = req.query;
      
      // Remove lat/lng requirement for now
      const result = await restaurantService.getNearbyRestaurants(
        { lat: parseFloat(lat), lng: parseFloat(lng) },
        filters
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  // ... keep other methods the same
  async getRestaurantMenu(req, res, next) {
    try {
      const { id } = req.params;
      const menu = await restaurantService.getRestaurantMenu(id);

      res.json({
        success: true,
        data: menu
      });
    } catch (error) {
      next(error);
    }
  }

  async getRestaurantDetails(req, res, next) {
    try {
      const { id } = req.params;
      const restaurant = await restaurantService.getRestaurantDetails(id);

      res.json({
        success: true,
        data: restaurant
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RestaurantController();