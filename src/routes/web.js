const express = require('express');
const path = require('path');
const router = express.Router();

// Serve main website
router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../../public/index.html'));
});

// Serve admin dashboard
router.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../../public/admin.html'));
});

// Serve admin login page
router.get('/admin/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../../public/admin-login.html'));
});

// Serve order tracking page
router.get('/track/:orderId', (req, res) => {
    res.sendFile(path.join(__dirname, '../../public/track.html'));
});

// API documentation redirect
router.get('/docs', (req, res) => {
    res.redirect('/api');
});

module.exports = router;
