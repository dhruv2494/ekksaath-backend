const orderService = require('../services/orderService');
const { AppError } = require('../../../middlewares/errorHandler');

class OrderController {
  /**
   * @swagger
   * /api/food/order:
   *   post:
   *     summary: Place food order
   *     tags: [Food]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - restaurantId
   *               - deliveryAddress
   *               - paymentMethod
   *             properties:
   *               restaurantId:
   *                 type: string
   *                 example: "507f1f77bcf86cd799439011"
   *               deliveryAddress:
   *                 type: object
   *                 required:
   *                   - street
   *                   - city
   *                   - state
   *                   - pincode
   *                 properties:
   *                   street:
   *                     type: string
   *                   city:
   *                     type: string
   *                   state:
   *                     type: string
   *                   pincode:
   *                     type: string
   *                   coordinates:
   *                     type: object
   *                     properties:
   *                       lat:
   *                         type: number
   *                       lng:
   *                         type: number
   *                   instructions:
   *                     type: string
   *               paymentMethod:
   *                 type: string
   *                 enum: [card, upi, wallet, cash, netbanking]
   *               tip:
   *                 type: number
   *                 example: 20
   *     responses:
   *       201:
   *         description: Order placed successfully
   */
  async placeOrder(req, res, next) {
    try {
      const order = await orderService.placeOrder(req.user.userId, req.body);

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/food/order/{id}:
   *   get:
   *     summary: Get order details
   *     tags: [Food]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Order ID
   *     responses:
   *       200:
   *         description: Order details
   */
  async getOrderDetails(req, res, next) {
    try {
      const { id } = req.params;
      const order = await orderService.getOrderDetails(id, req.user.userId);

      res.json({
        success: true,
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/food/orders:
   *   get:
   *     summary: Get user orders
   *     tags: [Food]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: number
   *       - in: query
   *         name: limit
   *         schema:
   *           type: number
   *     responses:
   *       200:
   *         description: User orders list
   */
  async getUserOrders(req, res, next) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const result = await orderService.getUserOrders(
        req.user.userId, 
        parseInt(page), 
        parseInt(limit)
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/food/order/{id}/cancel:
   *   put:
   *     summary: Cancel order
   *     tags: [Food]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Order ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - reason
   *             properties:
   *               reason:
   *                 type: string
   *     responses:
   *       200:
   *         description: Order cancelled
   */
  async cancelOrder(req, res, next) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      
      const order = await orderService.cancelOrder(id, req.user.userId, reason);

      res.json({
        success: true,
        message: 'Order cancelled successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/food/track/{id}:
   *   get:
   *     summary: Track order
   *     tags: [Food]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Order ID
   *     responses:
   *       200:
   *         description: Order tracking info
   */
  async trackOrder(req, res, next) {
    try {
      const { id } = req.params;
      const tracking = await orderService.trackOrder(id, req.user.userId);

      res.json({
        success: true,
        data: tracking
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OrderController();