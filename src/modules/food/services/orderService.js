const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Restaurant = require('../models/Restaurant');
const { AppError } = require('../../../middlewares/errorHandler');

class OrderService {
  async placeOrder(userId, orderData) {
    const { restaurantId, deliveryAddress, paymentMethod, tip = 0 } = orderData;

    // Get user cart
    const cart = await Cart.findOne({ userId }).populate('items.menuItemId');
    if (!cart || cart.items.length === 0) {
      throw new AppError('Cart is empty', 400);
    }

    if (cart.restaurantId.toString() !== restaurantId) {
      throw new AppError('Cart items belong to different restaurant', 400);
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    // Calculate order amount
    const subtotal = cart.totalAmount;
    const deliveryCharge = restaurant.delivery.charge;
    const tax = subtotal * 0.05; // 5% tax
    const discount = 0; // Can be calculated based on offers
    const total = subtotal + deliveryCharge + tax + tip - discount;

    // Create order items
    const orderItems = cart.items.map(item => ({
      menuItemId: item.menuItemId._id,
      name: item.menuItemId.name,
      quantity: item.quantity,
      price: item.price,
      customization: item.customization,
      totalPrice: item.price * item.quantity
    }));

    // Create order
    const order = new Order({
      userId,
      restaurantId,
      items: orderItems,
      orderAmount: {
        subtotal,
        deliveryCharge,
        tax,
        discount,
        tip,
        total
      },
      deliveryAddress,
      payment: {
        method: paymentMethod,
        status: paymentMethod === 'cash' ? 'completed' : 'pending'
      },
      estimatedDelivery: new Date(Date.now() + 30 * 60 * 1000), // 30 mins from now
      tracking: {
        updates: [{
          status: 'pending',
          timestamp: new Date(),
          message: 'Order placed successfully'
        }]
      }
    });

    await order.save();

    // Clear cart after successful order
    await Cart.findOneAndUpdate(
      { userId },
      { items: [], totalAmount: 0, restaurantId: null }
    );

    return order;
  }

  async getOrderDetails(orderId, userId) {
    const order = await Order.findOne({ _id: orderId, userId })
      .populate('restaurantId', 'name address contact rating')
      .populate('deliveryPartnerId', 'name phone');

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    return order;
  }

  async getUserOrders(userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('restaurantId', 'name image')
      .select('orderId status orderAmount.total timing.orderedAt');

    const total = await Order.countDocuments({ userId });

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

  async cancelOrder(orderId, userId, reason) {
    const order = await Order.findOne({ _id: orderId, userId });
    
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Check if cancellation is allowed (within 1 minute)
    const orderTime = new Date(order.createdAt);
    const currentTime = new Date();
    const timeDiff = (currentTime - orderTime) / (1000 * 60); // difference in minutes

    if (timeDiff > 1 && order.status !== 'pending') {
      throw new AppError('Order can only be cancelled within 1 minute of placing', 400);
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      throw new AppError('Order cannot be cancelled at this stage', 400);
    }

    order.status = 'cancelled';
    order.cancellation = {
      reason,
      initiatedBy: 'user',
      refundAmount: order.payment.status === 'completed' ? order.orderAmount.total : 0
    };
    order.timing.cancelledAt = new Date();

    order.tracking.updates.push({
      status: 'cancelled',
      timestamp: new Date(),
      message: `Order cancelled by user. Reason: ${reason}`
    });

    await order.save();
    return order;
  }

  async updateOrderStatus(orderId, vendorId, status) {
    const order = await Order.findOne({ _id: orderId })
      .populate('restaurantId');
    
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Verify vendor owns the restaurant
    if (order.restaurantId.vendorId.toString() !== vendorId) {
      throw new AppError('Unauthorized to update this order', 403);
    }

    const validTransitions = {
      pending: ['confirmed', 'rejected'],
      confirmed: ['preparing'],
      preparing: ['ready'],
      ready: ['picked_up'],
      picked_up: ['out_for_delivery'],
      out_for_delivery: ['delivered']
    };

    if (!validTransitions[order.status]?.includes(status)) {
      throw new AppError(`Invalid status transition from ${order.status} to ${status}`, 400);
    }

    order.status = status;
    
    // Update timing based on status
    const now = new Date();
    switch (status) {
      case 'confirmed':
        order.timing.confirmedAt = now;
        break;
      case 'preparing':
        order.timing.preparedAt = now;
        break;
      case 'ready':
        order.timing.pickedUpAt = now;
        break;
      case 'delivered':
        order.timing.deliveredAt = now;
        order.payment.status = 'completed';
        break;
    }

    order.tracking.updates.push({
      status,
      timestamp: now,
      message: `Order ${status}`
    });

    await order.save();
    return order;
  }

  async trackOrder(orderId, userId) {
    const order = await Order.findOne({ _id: orderId, userId })
      .select('status tracking estimatedDelivery deliveryPartnerId');
    
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    return order;
  }
}

module.exports = new OrderService();