const { body, validationResult, param } = require('express-validator');

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: {
                message: 'Validation failed',
                details: errors.array()
            }
        });
    }
    next();
};

// Validation rules for services
const validateService = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Service name must be between 2-100 characters'),
    body('description')
        .trim()
        .isLength({ min: 10, max: 500 })
        .withMessage('Description must be between 10-500 characters'),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be a valid number'),
    body('period')
        .optional()
        .isIn(['day', 'week', 'month', 'year'])
        .withMessage('Period must be day, week, month, or year'),
    body('icon')
        .optional()
        .trim()
        .isLength({ min: 1, max: 50 })
        .withMessage('Icon must be between 1-50 characters'),
    body('color')
        .optional()
        .isIn(['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark'])
        .withMessage('Invalid color option'),
    body('features')
        .optional()
        .isArray()
        .withMessage('Features must be an array'),
    handleValidationErrors
];

// Validation rules for orders
const validateOrder = [
    body('customer_name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Customer name must be between 2-100 characters'),
    body('customer_email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email address required'),
    body('customer_phone')
        .optional()
        .isMobilePhone()
        .withMessage('Valid phone number required'),
    body('service_id')
        .isUUID()
        .withMessage('Valid service ID required'),
    body('notes')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Notes cannot exceed 1000 characters'),
    handleValidationErrors
];

// Validation rules for user registration
const validateRegister = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email address required'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2-100 characters'),
    handleValidationErrors
];

// Validation rules for login
const validateLogin = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email address required'),
    body('password')
        .notEmpty()
        .withMessage('Password is required'),
    handleValidationErrors
];

// Validation for UUID parameters
const validateUUID = [
    param('id').isUUID().withMessage('Invalid ID format'),
    handleValidationErrors
];

module.exports = {
    validateService,
    validateOrder,
    validateRegister,
    validateLogin,
    validateUUID,
    handleValidationErrors
};
