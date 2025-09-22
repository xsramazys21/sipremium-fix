const express = require('express');
const router = express.Router();

// Import controllers
const ServiceController = require('../controllers/serviceController');
const OrderController = require('../controllers/orderController');
const AuthController = require('../controllers/authController');

// Import middleware
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { 
    validateService, 
    validateOrder, 
    validateLogin, 
    validateRegister,
    validateUUID 
} = require('../middleware/validation');

// ===== PUBLIC ROUTES =====
// Services routes
router.get('/services', ServiceController.getServices);
router.get('/services/popular', ServiceController.getPopularServices);
router.get('/services/:id', validateUUID, ServiceController.getServiceById);

// Orders routes
router.post('/orders', validateOrder, OrderController.createOrder);
router.get('/orders/:orderId', OrderController.getOrderById);

// Auth routes
router.post('/auth/login', validateLogin, AuthController.login);
router.post('/auth/register', validateRegister, AuthController.register);
router.post('/auth/admin-login', validateLogin, AuthController.adminLogin);
router.post('/auth/logout', AuthController.logout);

// ===== PROTECTED USER ROUTES =====
router.get('/user/profile', authenticateToken, AuthController.getProfile);
router.put('/user/profile', authenticateToken, AuthController.updateProfile);
router.get('/user/orders/:email', authenticateToken, OrderController.getCustomerOrders);

// ===== PROTECTED ADMIN ROUTES =====
// Admin auth check
router.get('/admin/auth-check', authenticateToken, requireAdmin, AuthController.checkAdminAuth);

// Dashboard
router.get('/admin/dashboard', authenticateToken, requireAdmin, OrderController.getDashboardStats);

// Orders management
router.get('/admin/orders', authenticateToken, requireAdmin, OrderController.getOrders);
router.put('/admin/orders/:orderId', authenticateToken, requireAdmin, OrderController.updateOrderStatus);
router.post('/admin/orders/bulk-update', authenticateToken, requireAdmin, OrderController.bulkUpdateOrderStatus);
router.get('/admin/orders/export', authenticateToken, requireAdmin, OrderController.exportOrders);

// Services management  
router.get('/admin/services', authenticateToken, requireAdmin, ServiceController.getServices);
router.post('/admin/services', authenticateToken, requireAdmin, validateService, ServiceController.createService);
router.put('/admin/services/:id', authenticateToken, requireAdmin, validateUUID, ServiceController.updateService);
router.delete('/admin/services/:id', authenticateToken, requireAdmin, validateUUID, ServiceController.deleteService);
router.post('/admin/services/bulk-update', authenticateToken, requireAdmin, ServiceController.bulkUpdateServices);

// ===== API INFO ROUTE =====
router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'SIPREMIUM Clone API',
        version: '1.0.0',
        endpoints: {
            services: 'GET /api/services',
            orders: 'POST /api/orders',
            auth: 'POST /api/auth/login',
            adminAuth: 'POST /api/auth/admin-login',
            admin: 'GET /api/admin/dashboard (requires auth)',
            health: 'GET /health'
        }
    });
});

module.exports = router;
