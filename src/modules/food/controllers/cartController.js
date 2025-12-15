const cartService = require('../services/cartService');
const { AppError } = require('../../../middlewares/errorHandler');

class CartController {
  /**
   * @swagger
   * /api/food/cart:
   *   get:
   *     summary: Get user cart
   *     tags: [Food]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: User cart data
   */
  async getCart(req, res, next) {
    try {
      const cart = await cartService.getCart(req.user.userId);

      res.json({
        success: true,
        data: cart
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/food/cart:
   *   post:
   *     summary: Add item to cart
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
   *               - menuItemId
   *               - quantity
   *             properties:
   *               menuItemId:
   *                 type: string
   *                 example: "507f1f77bcf86cd799439011"
   *               quantity:
   *                 type: number
   *                 example: 2
   *               customization:
   *                 type: object
   *                 properties:
   *                   addons:
   *                     type: array
   *                     items:
   *                       type: object
   *                       properties:
   *                         name:
   *                           type: string
   *                         price:
   *                           type: number
   *                   spiceLevel:
   *                     type: string
   *                     enum: [mild, medium, spicy]
   *                   instructions:
   *                     type: string
   *     responses:
   *       200:
   *         description: Item added to cart
   */
  async addToCart(req, res, next) {
    try {
      const cart = await cartService.addToCart(req.user.userId, req.body);

      res.json({
        success: true,
        message: 'Item added to cart',
        data: cart
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/food/cart/{itemId}:
   *   put:
   *     summary: Update cart item
   *     tags: [Food]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: itemId
   *         required: true
   *         schema:
   *           type: string
   *         description: Cart item ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               quantity:
   *                 type: number
   *               customization:
   *                 type: object
   *     responses:
   *       200:
   *         description: Cart item updated
   */
  async updateCartItem(req, res, next) {
    try {
      const { itemId } = req.params;
      const cart = await cartService.updateCartItem(req.user.userId, itemId, req.body);

      res.json({
        success: true,
        message: 'Cart updated',
        data: cart
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/food/cart:
   *   delete:
   *     summary: Clear cart
   *     tags: [Food]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Cart cleared
   */
  async clearCart(req, res, next) {
    try {
      const result = await cartService.clearCart(req.user.userId);

      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CartController();