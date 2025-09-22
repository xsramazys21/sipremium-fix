const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Generate JWT token
const generateToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
};

// Hash password
const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

// Compare password
const comparePassword = async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
};

// Generate random string
const generateRandomString = (length = 32) => {
    return crypto.randomBytes(length).toString('hex');
};

// Generate order ID
const generateOrderId = () => {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 5);
    return `ORD-${timestamp}-${random}`.toUpperCase();
};

// Format currency (Indonesian Rupiah)
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

// Sanitize string for database
const sanitizeString = (str) => {
    if (typeof str !== 'string') return str;
    return str.trim().replace(/[<>]/g, '');
};

// Validate email format
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Validate phone number (Indonesian format)
const isValidPhoneNumber = (phone) => {
    const phoneRegex = /^(\+62|62|0)[0-9]{9,13}$/;
    return phoneRegex.test(phone.replace(/[^0-9+]/g, ''));
};

// Parse JSON safely
const safeJsonParse = (str, defaultValue = null) => {
    try {
        return JSON.parse(str);
    } catch (error) {
        return defaultValue;
    }
};

// Sleep utility for testing
const sleep = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

// Log with timestamp
const log = (...args) => {
    console.log(`[${new Date().toISOString()}]`, ...args);
};

// Error logging
const logError = (error, context = '') => {
    console.error(`[${new Date().toISOString()}] ERROR ${context}:`, error);
};

// Success response formatter
const successResponse = (data, message = 'Success', statusCode = 200) => {
    return {
        success: true,
        message,
        data,
        statusCode
    };
};

// Error response formatter
const errorResponse = (message, statusCode = 500, details = null) => {
    return {
        success: false,
        error: {
            message,
            statusCode,
            ...(details && { details })
        }
    };
};

// Pagination helper
const getPaginationData = (page = 1, limit = 10) => {
    const offset = (page - 1) * limit;
    return {
        limit: parseInt(limit),
        offset: parseInt(offset),
        page: parseInt(page)
    };
};

// WhatsApp URL generator
const generateWhatsAppURL = (phone, message) => {
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};

// Send Telegram notification
const sendTelegramNotification = async (message) => {
    if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) {
        return false;
    }
    
    try {
        const axios = require('axios');
        const url = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`;
        const response = await axios.post(url, {
            chat_id: process.env.TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        });
        return response.data;
    } catch (error) {
        logError(error, 'sendTelegramNotification');
        return false;
    }
};

module.exports = {
    generateToken,
    hashPassword,
    comparePassword,
    generateRandomString,
    generateOrderId,
    formatCurrency,
    sanitizeString,
    isValidEmail,
    isValidPhoneNumber,
    safeJsonParse,
    sleep,
    log,
    logError,
    successResponse,
    errorResponse,
    getPaginationData,
    generateWhatsAppURL,
    sendTelegramNotification
};
