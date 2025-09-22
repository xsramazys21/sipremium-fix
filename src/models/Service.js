const { supabase, supabaseAdmin } = require('../config/database');
const { log, logError } = require('../utils/helpers');

class ServiceModel {
    // Create new service
    static async create(serviceData) {
        try {
            console.log('ServiceModel.create called with:', serviceData);
            
            const { data, error } = await supabaseAdmin
                .from('services')
                .insert([serviceData])
                .select()
                .single();

            if (error) {
                logError(error, 'ServiceModel.create');
                throw error;
            }

            log('Service created:', data.id);
            return data;
        } catch (error) {
            logError(error, 'ServiceModel.create');
            throw error;
        }
    }

    // Get service by ID
    static async getById(id) {
        try {
            console.log('ServiceModel.getById called with:', id);
            
            const { data, error } = await supabase
                .from('services')
                .select('*')
                .eq('id', id)
                .single();

            if (error) {
                logError(error, 'ServiceModel.getById');
                throw error;
            }

            return data;
        } catch (error) {
            logError(error, 'ServiceModel.getById');
            throw error;
        }
    }

    // Get all services with pagination
    static async getAll(options = {}) {
        try {
            console.log('ServiceModel.getAll called with options:', options);
            
            const { 
                page = 1, 
                limit = 50, 
                status = 'active', 
                sortBy = 'sort_order', 
                sortOrder = 'asc' 
            } = options;

            const offset = (page - 1) * limit;

            let query = supabase
                .from('services')
                .select('*', { count: 'exact' })
                .eq('status', status)
                .order(sortBy, { ascending: sortOrder === 'asc' });

            // Add pagination if limit is not -1 (get all)
            if (limit !== -1) {
                query = query.range(offset, offset + limit - 1);
            }

            const { data, error, count } = await query;

            if (error) {
                console.error('ServiceModel.getAll error:', error);
                throw error;
            }

            console.log('ServiceModel.getAll result:', { dataLength: data?.length, count });

            return {
                data: data || [],
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: count || 0,
                    pages: limit !== -1 ? Math.ceil((count || 0) / limit) : 1
                }
            };
        } catch (error) {
            console.error('ServiceModel.getAll error:', error);
            logError(error, 'ServiceModel.getAll');
            throw error;
        }
    }

    // Search services
    static async search(searchTerm, options = {}) {
        try {
            console.log('ServiceModel.search called with:', searchTerm, options);
            
            const { page = 1, limit = 50, status = 'active' } = options;
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from('services')
                .select('*', { count: 'exact' })
                .eq('status', status)
                .or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
                .order('sort_order', { ascending: true })
                .range(offset, offset + limit - 1);

            if (error) {
                logError(error, 'ServiceModel.search');
                throw error;
            }

            return {
                data: data || [],
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: count || 0,
                    pages: Math.ceil((count || 0) / limit)
                }
            };
        } catch (error) {
            logError(error, 'ServiceModel.search');
            throw error;
        }
    }

    // Get popular services
    static async getPopular(limit = 6) {
        try {
            console.log('ServiceModel.getPopular called with limit:', limit);
            
            const { data, error } = await supabase
                .from('services')
                .select('*')
                .eq('status', 'active')
                .order('sort_order', { ascending: true })
                .limit(limit);

            if (error) {
                console.error('ServiceModel.getPopular error:', error);
                throw error;
            }

            console.log('Popular services result:', data);
            return data || [];
        } catch (error) {
            console.error('ServiceModel.getPopular error:', error);
            logError(error, 'ServiceModel.getPopular');
            throw error;
        }
    }

    // Update service
    static async update(id, updates) {
        try {
            console.log('ServiceModel.update called:', id, updates);
            
            const { data, error } = await supabaseAdmin
                .from('services')
                .update(updates)
                .eq('id', id)
                .select()
                .single();

            if (error) {
                logError(error, 'ServiceModel.update');
                throw error;
            }

            log(`Service ${id} updated`);
            return data;
        } catch (error) {
            logError(error, 'ServiceModel.update');
            throw error;
        }
    }

    // Delete service
    static async delete(id) {
        try {
            console.log('ServiceModel.delete called with:', id);
            
            const { data, error } = await supabaseAdmin
                .from('services')
                .delete()
                .eq('id', id)
                .select()
                .single();

            if (error) {
                logError(error, 'ServiceModel.delete');
                throw error;
            }

            log(`Service ${id} deleted`);
            return data;
        } catch (error) {
            logError(error, 'ServiceModel.delete');
            throw error;
        }
    }
}

module.exports = ServiceModel;
