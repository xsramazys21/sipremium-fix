const { supabaseAdmin } = require('../config/database');
const { hashPassword, comparePassword, generateToken, log, logError } = require('../utils/helpers');

class UserModel {
    // Create new user
    static async create(userData) {
        try {
            // Hash password
            const hashedPassword = await hashPassword(userData.password);
            
            const userWithHashedPassword = {
                ...userData,
                password: hashedPassword,
                role: userData.role || 'customer',
                created_at: new Date().toISOString()
            };

            const { data, error } = await supabaseAdmin
                .from('users')
                .insert([userWithHashedPassword])
                .select('id, name, email, role, created_at')
                .single();

            if (error) {
                logError(error, 'UserModel.create');
                throw error;
            }

            log('User created:', data.email);
            return data;
        } catch (error) {
            logError(error, 'UserModel.create');
            throw error;
        }
    }

    // Authenticate user
    static async authenticate(email, password) {
        try {
            // Get user with password
            const { data: user, error } = await supabaseAdmin
                .from('users')
                .select('*')
                .eq('email', email)
                .eq('status', 'active')
                .single();

            if (error || !user) {
                return null;
            }

            // Compare password
            const isValid = await comparePassword(password, user.password);
            if (!isValid) {
                return null;
            }

            // Generate token
            const token = generateToken({ id: user.id, email: user.email, role: user.role });

            // Remove password from response
            const { password: _, ...userWithoutPassword } = user;

            log('User authenticated:', email);
            return {
                user: userWithoutPassword,
                token
            };
        } catch (error) {
            logError(error, 'UserModel.authenticate');
            throw error;
        }
    }

    // Get user by ID
    static async getById(id) {
        try {
            const { data, error } = await supabaseAdmin
                .from('users')
                .select('id, name, email, role, created_at, updated_at')
                .eq('id', id)
                .eq('status', 'active')
                .single();

            if (error) {
                logError(error, 'UserModel.getById');
                throw error;
            }

            return data;
        } catch (error) {
            logError(error, 'UserModel.getById');
            throw error;
        }
    }

    // Get user by email
    static async getByEmail(email) {
        try {
            const { data, error } = await supabaseAdmin
                .from('users')
                .select('id, name, email, role, created_at')
                .eq('email', email)
                .eq('status', 'active')
                .single();

            if (error) {
                return null;
            }

            return data;
        } catch (error) {
            logError(error, 'UserModel.getByEmail');
            return null;
        }
    }

    // Update user
    static async update(id, updates) {
        try {
            // Hash password if provided
            if (updates.password) {
                updates.password = await hashPassword(updates.password);
            }

            updates.updated_at = new Date().toISOString();

            const { data, error } = await supabaseAdmin
                .from('users')
                .update(updates)
                .eq('id', id)
                .select('id, name, email, role, updated_at')
                .single();

            if (error) {
                logError(error, 'UserModel.update');
                throw error;
            }

            log('User updated:', id);
            return data;
        } catch (error) {
            logError(error, 'UserModel.update');
            throw error;
        }
    }

    // Get all users (admin only)
    static async getAll(options = {}) {
        try {
            const { page = 1, limit = 10, role } = options;
            const offset = (page - 1) * limit;

            let query = supabaseAdmin
                .from('users')
                .select('id, name, email, role, created_at', { count: 'exact' })
                .eq('status', 'active')
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);

            if (role) {
                query = query.eq('role', role);
            }

            const { data, error, count } = await query;

            if (error) {
                logError(error, 'UserModel.getAll');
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
            logError(error, 'UserModel.getAll');
            throw error;
        }
    }
}

module.exports = UserModel;
