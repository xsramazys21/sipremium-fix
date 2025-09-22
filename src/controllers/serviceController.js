const ServiceModel = require('../models/Service');
const { successResponse, errorResponse } = require('../utils/helpers');

class ServiceController {
    // Get all services
    static async getServices(req, res, next) {
        try {
            console.log('ServiceController.getServices called');
            const { page = 1, limit = 50, search } = req.query;
            
            let result;
            if (search) {
                console.log('Searching services with term:', search);
                result = await ServiceModel.search(search);
                result = { data: result, pagination: null };
            } else {
                console.log('Getting all services with pagination:', { page, limit });
                result = await ServiceModel.getAll({ page, limit });
            }

            console.log('Services result:', result);
            res.json(successResponse(result, 'Services retrieved successfully'));
        } catch (error) {
            console.error('ServiceController.getServices error:', error);
            next(error);
        }
    }

    // Get popular services
    static async getPopularServices(req, res, next) {
        try {
            console.log('ServiceController.getPopularServices called');
            const { limit = 6 } = req.query;
            const services = await ServiceModel.getPopular(limit);
            
            console.log('Popular services:', services);
            res.json(successResponse(services, 'Popular services retrieved successfully'));
        } catch (error) {
            console.error('ServiceController.getPopularServices error:', error);
            next(error);
        }
    }

    // Get service by ID
    static async getServiceById(req, res, next) {
        try {
            const { id } = req.params;
            console.log('Getting service by ID:', id);
            
            const service = await ServiceModel.getById(id);
            
            if (!service) {
                return res.status(404).json(errorResponse('Service not found', 404));
            }

            res.json(successResponse(service, 'Service retrieved successfully'));
        } catch (error) {
            console.error('ServiceController.getServiceById error:', error);
            next(error);
        }
    }

    // Create new service (admin only)
    static async createService(req, res, next) {
        try {
            console.log('Creating new service:', req.body);
            
            const serviceData = {
                ...req.body,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            
            const service = await ServiceModel.create(serviceData);
            
            res.status(201).json(successResponse(service, 'Service created successfully', 201));
        } catch (error) {
            console.error('ServiceController.createService error:', error);
            next(error);
        }
    }

    // Update service (admin only)
    static async updateService(req, res, next) {
        try {
            const { id } = req.params;
            console.log('Updating service:', id, req.body);
            
            const updates = {
                ...req.body,
                updated_at: new Date().toISOString()
            };
            
            const service = await ServiceModel.update(id, updates);
            
            if (!service) {
                return res.status(404).json(errorResponse('Service not found', 404));
            }
            
            res.json(successResponse(service, 'Service updated successfully'));
        } catch (error) {
            console.error('ServiceController.updateService error:', error);
            next(error);
        }
    }

    // Delete service (admin only)
    static async deleteService(req, res, next) {
        try {
            const { id } = req.params;
            console.log('Deleting service:', id);
            
            const service = await ServiceModel.delete(id);
            
            if (!service) {
                return res.status(404).json(errorResponse('Service not found', 404));
            }
            
            res.json(successResponse(null, 'Service deleted successfully'));
        } catch (error) {
            console.error('ServiceController.deleteService error:', error);
            next(error);
        }
    }

    // Bulk update services (admin only)
    static async bulkUpdateServices(req, res, next) {
        try {
            const { serviceIds, updates } = req.body;
            
            if (!serviceIds || !Array.isArray(serviceIds) || serviceIds.length === 0) {
                return res.status(400).json(errorResponse('Service IDs are required', 400));
            }
            
            const results = [];
            for (const serviceId of serviceIds) {
                try {
                    const service = await ServiceModel.update(serviceId, {
                        ...updates,
                        updated_at: new Date().toISOString()
                    });
                    results.push({ id: serviceId, success: true, data: service });
                } catch (error) {
                    results.push({ id: serviceId, success: false, error: error.message });
                }
            }
            
            res.json(successResponse(results, 'Bulk update completed'));
        } catch (error) {
            next(error);
        }
    }
}

module.exports = ServiceController;
