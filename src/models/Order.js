const { supabase, supabaseAdmin } = require('../config/database');
const { generateOrderId, log, logError } = require('../utils/helpers');

class OrderModel {
    // Create new order
    static async create(orderData) {
        try {
            const orderId = generateOrderId();
            const orderWithId = {
                ...orderData,
                order_id: orderId,
                status: 'pending',
                created_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('orders')
                .insert([orderWithId])
                .select(`
                    *,
                    service:services(*)
                `)
                .single();

            if (error) {
                logError(error, 'OrderModel.create');
                throw error;
            }

            log('Order created:', data.order_id);
            return data;
        } catch (error) {
            logError(error, 'OrderModel.create');
            throw error;
        }
    }

    // Get order by ID
    static async getById(orderId) {
        try {
            const { data, error } = await supabase
                .from('orders')
                .select(`
                    *,
                    service:services(*)
                `)
                .eq('order_id', orderId)
                .single();

            if (error) {
                logError(error, 'OrderModel.getById');
                throw error;
            }

            return data;
        } catch (error) {
            logError(error, 'OrderModel.getById');
            throw error;
        }
    }

    // Get orders with pagination
    static async getAll(options = {}) {
        try {
            const { 
                page = 1, 
                limit = 10, 
                status, 
                sortBy = 'created_at', 
                sortOrder = 'desc' 
            } = options;

            const offset = (page - 1) * limit;

            let query = supabaseAdmin
                .from('orders')
                .select(`
                    *,
                    service:services(name, price, icon)
                `, { count: 'exact' })
                .order(sortBy, { ascending: sortOrder === 'asc' })
                .range(offset, offset + limit - 1);

            if (status) {
                query = query.eq('status', status);
            }

            const { data, error, count } = await query;

            if (error) {
                logError(error, 'OrderModel.getAll');
                throw error;
            }

            return {
                data,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: count,
                    pages: Math.ceil(count / limit)
                }
            };
        } catch (error) {
            logError(error, 'OrderModel.getAll');
            throw error;
        }
    }

    // Update order status
    static async updateStatus(orderId, status, notes = null) {
        try {
            const updateData = {
                status,
                updated_at: new Date().toISOString()
            };

            if (notes) {
                updateData.admin_notes = notes;
            }

            const { data, error } = await supabaseAdmin
                .from('orders')
                .update(updateData)
                .eq('order_id', orderId)
                .select()
                .single();

            if (error) {
                logError(error, 'OrderModel.updateStatus');
                throw error;
            }

            log(`Order ${orderId} status updated to ${status}`);
            return data;
        } catch (error) {
            logError(error, 'OrderModel.updateStatus');
            throw error;
        }
    }

    // Get dashboard statistics
    static async getDashboardStats() {
        try {
            // Total orders
            const { count: totalOrders, error: totalError } = await supabaseAdmin
                .from('orders')
                .select('*', { count: 'exact', head: true });

            if (totalError) throw totalError;

            // Today's orders
            const today = new Date().toISOString().split('T')[0];
            const { count: todayOrders, error: todayError } = await supabaseAdmin
                .from('orders')
                .select('*', { count: 'exact', head: true })
                .gte('created_at', today);

            if (todayError) throw todayError;

            // Pending orders
            const { count: pendingOrders, error: pendingError } = await supabaseAdmin
                .from('orders')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'pending');

            if (pendingError) throw pendingError;

            // Completed orders
            const { count: completedOrders, error: completedError } = await supabaseAdmin
                .from('orders')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'completed');

            if (completedError) throw completedError;

            // Total revenue
            const { data: revenueData, error: revenueError } = await supabaseAdmin
                .from('orders')
                .select('amount')
                .eq('status', 'completed');

            if (revenueError) throw revenueError;

            const totalRevenue = revenueData.reduce((sum, order) => sum + order.amount, 0);

            return {
                totalOrders: totalOrders || 0,
                todayOrders: todayOrders || 0,
                pendingOrders: pendingOrders || 0,
                completedOrders: completedOrders || 0,
                totalRevenue
            };
        } catch (error) {
            logError(error, 'OrderModel.getDashboardStats');
            throw error;
        }
    }

    // Get orders by customer email
    static async getByCustomerEmail(email) {
        try {
            const { data, error } = await supabase
                .from('orders')
                .select(`
                    *,
                    service:services(name, icon)
                `)
                .eq('customer_email', email)
                .order('created_at', { ascending: false });

            if (error) {
                logError(error, 'OrderModel.getByCustomerEmail');
                throw error;
            }

            return data;
        } catch (error) {
            logError(error, 'OrderModel.getByCustomerEmail');
            throw error;
        }
    }
}

module.exports = OrderModel;
