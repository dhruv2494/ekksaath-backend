const vendorService = require('../services/vendorService');
const { AppError } = require('../../../middlewares/errorHandler');

class VendorController {
  /**
   * @swagger
   * /api/vendor/orders:
   *   get:
   *     summary: Get vendor orders
   *     tags: [Food - Vendor]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *         description: Filter by order status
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
   *         description: Vendor orders list
   */
  async getVendorOrders(req, res, next) {
    try {
      const { status, page = 1, limit = 10 } = req.query;
      const result = await vendorService.getVendorOrders(
        req.user.userId,
        status,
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
   * /api/vendor/order/status:
   *   put:
   *     summary: Update order status
   *     tags: [Food - Vendor]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - orderId
   *               - status
   *             properties:
   *               orderId:
   *                 type: string
   *               status:
   *                 type: string
   *                 enum: [confirmed, preparing, ready, rejected]
   *     responses:
   *       200:
   *         description: Order status updated
   */
  async updateOrderStatus(req, res, next) {
    try {
      const { orderId, status } = req.body;
      const order = await vendorService.updateOrderStatus(orderId, req.user.userId, status);

      res.json({
        success: true,
        message: `Order ${status} successfully`,
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/vendor/analytics:
   *   get:
   *     summary: Get vendor analytics
   *     tags: [Food - Vendor]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: period
   *         schema:
   *           type: string
   *           enum: [today, week, month]
   *         description: Analytics period
   *     responses:
   *       200:
   *         description: Vendor analytics data
   */
  async getVendorAnalytics(req, res, next) {
    try {
      const { period = 'week' } = req.query;
      const analytics = await vendorService.getVendorAnalytics(req.user.userId, period);

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/vendor/menu:
   *   post:
   *     summary: Add menu item
   *     tags: [Food - Vendor]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - categoryId
   *               - name
   *               - price
   *             properties:
   *               categoryId:
   *                 type: string
   *               name:
   *                 type: string
   *               description:
   *                 type: string
   *               price:
   *                 type: number
   *               originalPrice:
   *                 type: number
   *               isVeg:
   *                 type: boolean
   *               preparationTime:
   *                 type: number
   *               tags:
   *                 type: array
   *                 items:
   *                   type: string
   *     responses:
   *       201:
   *         description: Menu item added
   */
  async addMenuItem(req, res, next) {
    try {
      const menuItem = await vendorService.addMenuItem(req.user.userId, req.body);

      res.status(201).json({
        success: true,
        message: 'Menu item added successfully',
        data: menuItem
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/vendor/menu/{id}:
   *   put:
   *     summary: Update menu item
   *     tags: [Food - Vendor]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: Menu item ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *               price:
   *                 type: number
   *               isAvailable:
   *                 type: boolean
   *               preparationTime:
   *                 type: number
   *     responses:
   *       200:
   *         description: Menu item updated
   */
  async updateMenuItem(req, res, next) {
    try {
      const { id } = req.params;
      const menuItem = await vendorService.updateMenuItem(req.user.userId, id, req.body);

      res.json({
        success: true,
        message: 'Menu item updated successfully',
        data: menuItem
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new VendorController();