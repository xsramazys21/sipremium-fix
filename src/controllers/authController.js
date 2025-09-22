const UserModel = require('../models/User');
const { successResponse, errorResponse, log, logError, generateToken } = require('../utils/helpers');

class AuthController {
    // User login
    static async login(req, res, next) {
        try {
            const { email, password } = req.body;
            
            const result = await UserModel.authenticate(email, password);
            
            if (!result) {
                return res.status(401).json(errorResponse('Invalid email or password', 401));
            }
            
            res.json(successResponse({
                user: result.user,
                token: result.token
            }, 'Login successful'));
            
        } catch (error) {
            logError(error, 'AuthController.login');
            next(error);
        }
    }

    // User registration
    static async register(req, res, next) {
        try {
            const { name, email, password } = req.body;
            
            // Check if user already exists
            const existingUser = await UserModel.getByEmail(email);
            if (existingUser) {
                return res.status(400).json(errorResponse('Email already registered', 400));
            }
            
            const userData = {
                name,
                email,
                password,
                role: 'customer'
            };
            
            const user = await UserModel.create(userData);
            
            res.status(201).json(successResponse(user, 'User registered successfully', 201));
            
        } catch (error) {
            logError(error, 'AuthController.register');
            next(error);
        }
    }

    // Get current user profile
    static async getProfile(req, res, next) {
        try {
            const user = await UserModel.getById(req.user.id);
            
            if (!user) {
                return res.status(404).json(errorResponse('User not found', 404));
            }
            
            res.json(successResponse(user, 'Profile retrieved successfully'));
            
        } catch (error) {
            next(error);
        }
    }

    // Update user profile
    static async updateProfile(req, res, next) {
        try {
            const { name, password } = req.body;
            const updates = {};
            
            if (name) updates.name = name;
            if (password) updates.password = password;
            
            const user = await UserModel.update(req.user.id, updates);
            
            res.json(successResponse(user, 'Profile updated successfully'));
            
        } catch (error) {
            next(error);
        }
    }

    // Admin login (separate endpoint for admin)
    static async adminLogin(req, res, next) {
        try {
            const { email, password } = req.body;
            
            console.log('Admin login attempt:', { email, password: '***' });
            
            // Check if it's default admin credentials from env
            if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
                const adminUser = {
                    id: 'admin',
                    name: 'Admin',
                    email: process.env.ADMIN_EMAIL,
                    role: 'admin'
                };
                
                const token = generateToken({ 
                    id: 'admin', 
                    email: process.env.ADMIN_EMAIL, 
                    role: 'admin' 
                });
                
                console.log('Admin login successful with env credentials');
                return res.json(successResponse({
                    user: adminUser,
                    token
                }, 'Admin login successful'));
            }
            
            // Try database authentication for admin users
            try {
                const result = await UserModel.authenticate(email, password);
                
                if (!result || result.user.role !== 'admin') {
                    console.log('Admin login failed - invalid credentials or not admin role');
                    return res.status(401).json(errorResponse('Invalid admin credentials', 401));
                }
                
                console.log('Admin login successful with database credentials');
                return res.json(successResponse({
                    user: result.user,
                    token: result.token
                }, 'Admin login successful'));
                
            } catch (dbError) {
                console.log('Database authentication failed, trying env credentials only');
                return res.status(401).json(errorResponse('Invalid admin credentials', 401));
            }
            
        } catch (error) {
            logError(error, 'AuthController.adminLogin');
            next(error);
        }
    }
    
    // Check admin authentication (for testing)
    static async checkAdminAuth(req, res, next) {
        try {
            const token = req.headers.authorization?.split(' ')[1];
            
            if (!token) {
                return res.status(401).json(errorResponse('No token provided', 401));
            }
            
            // This will be handled by the auth middleware
            res.json(successResponse({
                user: req.user,
                authenticated: true
            }, 'Admin authenticated successfully'));
            
        } catch (error) {
            logError(error, 'AuthController.checkAdminAuth');
            next(error);
        }
    }
    
    // Logout (clear client-side token)
    static async logout(req, res, next) {
        try {
            // Since we're using JWT, we just need to tell client to remove token
            // In a more complex app, we might maintain a blacklist of tokens
            
            res.json(successResponse(null, 'Logout successful'));
            
        } catch (error) {
            logError(error, 'AuthController.logout');
            next(error);
        }
    }
}

module.exports = AuthController;
