const jwt = require('jsonwebtoken');
const { supabaseAdmin } = require('../config/database');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({
                success: false,
                error: { message: 'Access token required' }
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Handle admin token (from environment credentials)
        if (decoded.id === 'admin' && decoded.role === 'admin') {
            req.user = {
                id: 'admin',
                name: 'Admin',
                email: process.env.ADMIN_EMAIL,
                role: 'admin'
            };
            return next();
        }
        
        // Get user from database for regular users
        const { data: user, error } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('id', decoded.id)
            .single();

        if (error || !user) {
            console.error('User not found for token:', decoded.id);
            return res.status(401).json({
                success: false,
                error: { message: 'Invalid token' }
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({
            success: false,
            error: { message: 'Invalid token' }
        });
    }
};

// Middleware to check admin role
const requireAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        console.log('Admin access denied for user:', req.user);
        return res.status(403).json({
            success: false,
            error: { message: 'Admin access required' }
        });
    }
};

// Middleware for optional authentication
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Handle admin token
            if (decoded.id === 'admin' && decoded.role === 'admin') {
                req.user = {
                    id: 'admin',
                    name: 'Admin',
                    email: process.env.ADMIN_EMAIL,
                    role: 'admin'
                };
                return next();
            }
            
            const { data: user } = await supabaseAdmin
                .from('users')
                .select('*')
                .eq('id', decoded.id)
                .single();

            if (user) {
                req.user = user;
            }
        }
        
        next();
    } catch (error) {
        // Continue without user if token is invalid
        next();
    }
};

module.exports = {
    authenticateToken,
    requireAdmin,
    optionalAuth
};
