const OrderModel = require('../models/Order');
const ServiceModel = require('../models/Service');
const { successResponse, errorResponse, generateWhatsAppURL, sendTelegramNotification } = require('../utils/helpers');

class OrderController {
    // Create new order
    static async createOrder(req, res, next) {
        try {
            const { service_id, customer_name, customer_email, customer_phone, notes } = req.body;
            
            // Verify service exists
            const service = await ServiceModel.getById(service_id);
            if (!service) {
                return res.status(404).json(errorResponse('Service not found', 404));
            }

            const orderData = {
                service_id,
                service_name: service.name,
                customer_name,
                customer_email,
                customer_phone,
                amount: service.price,
                notes
            };

            const order = await OrderModel.create(orderData);
            
            // Generate WhatsApp URL for easy contact
            const whatsappMessage = `Halo, saya ${customer_name} ingin memesan ${service.name}. Order ID: ${order.order_id}`;
            const whatsappURL = generateWhatsAppURL(process.env.WHATSAPP_NUMBER, whatsappMessage);

            res.status(201).json(successResponse({
                order,
                whatsappURL
            }, 'Order created successfully', 201));
        } catch (error) {
            next(error);
        }
    }

    // Get order by ID
    static async getOrderById(req, res, next) {
        try {
            const { orderId } = req.params;
            const order = await OrderModel.getById(orderId);
            
            if (!order) {
                return res.status(404).json(errorResponse('Order not found', 404));
            }

            res.json(successResponse(order, 'Order retrieved successfully'));
        } catch (error) {
            next(error);
        }
    }

    // Get all orders (admin only)
    static async getOrders(req, res, next) {
        try {
            const { page = 1, limit = 10, status, search } = req.query;
            let result;
            
            if (search) {
                result = await OrderModel.search(search, { page, limit, status });
            } else {
                result = await OrderModel.getAll({ page, limit, status });
            }
            
            res.json(successResponse(result, 'Orders retrieved successfully'));
        } catch (error) {
            next(error);
        }
    }

    // Update order status (admin only)
    static async updateOrderStatus(req, res, next) {
        try {
            const { orderId } = req.params;
            const { status, notes } = req.body;
            
            const order = await OrderModel.updateStatus(orderId, status, notes);
            
            if (!order) {
                return res.status(404).json(errorResponse('Order not found', 404));
            }
            
            res.json(successResponse(order, 'Order status updated successfully'));
        } catch (error) {
            next(error);
        }
    }

    // Bulk update order status (admin only)
    static async bulkUpdateOrderStatus(req, res, next) {
        try {
            const { orderIds, status, notes } = req.body;
            
            if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
                return res.status(400).json(errorResponse('Order IDs are required', 400));
            }
            
            if (!status) {
                return res.status(400).json(errorResponse('Status is required', 400));
            }
            
            const results = [];
            for (const orderId of orderIds) {
                try {
                    const order = await OrderModel.updateStatus(orderId, status, notes);
                    results.push({ orderId, success: true, data: order });
                } catch (error) {
                    results.push({ orderId, success: false, error: error.message });
                }
            }
            
            res.json(successResponse(results, `Bulk update completed for ${results.filter(r => r.success).length} orders`));
        } catch (error) {
            next(error);
        }
    }

    // Get dashboard statistics (admin only)
    static async getDashboardStats(req, res, next) {
        try {
            const stats = await OrderModel.getDashboardStats();
            res.json(successResponse(stats, 'Dashboard statistics retrieved successfully'));
        } catch (error) {
            next(error);
        }
    }

    // Get orders by customer email
    static async getCustomerOrders(req, res, next) {
        try {
            const { email } = req.params;
            const orders = await OrderModel.getByCustomerEmail(email);
            
            res.json(successResponse(orders, 'Customer orders retrieved successfully'));
        } catch (error) {
            next(error);
        }
    }

    // Export orders to CSV (admin only)
    static async exportOrders(req, res, next) {
        try {
            const { status, limit = 1000 } = req.query;
            const result = await OrderModel.getAll({ page: 1, limit, status });
            
            if (!result.data || result.data.length === 0) {
                return res.status(404).json(errorResponse('No orders found to export', 404));
            }
            
            // Generate CSV content
            const csvHeader = 'Order ID,Customer Name,Customer Email,Customer Phone,Service Name,Amount,Status,Notes,Created At\n';
            const csvRows = result.data.map(order => {
                return [
                    order.order_id,
                    order.customer_name,
                    order.customer_email,
                    order.customer_phone || '',
                    order.service_name || '',
                    order.amount,
                    order.status,
                    (order.notes || '').replace(/,/g, ';'),
                    new Date(order.created_at).toLocaleString('id-ID')
                ].join(',');
            }).join('\n');
            
            const csvContent = csvHeader + csvRows;
            
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=orders_${new Date().toISOString().split('T')[0]}.csv`);
            res.send(csvContent);
            
        } catch (error) {
            next(error);
        }
    }
}

module.exports = OrderController;
