
const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

const {
    confirmReturn,
    createBorrowRequest,
    getIncomingRequests,
    updateBorrowRequestStatus
} = require('../controllers/borrowRequestsController');

// Confirm that the user is logged in
const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Not authorized. Please log in.'
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};

// PUT /api/borrow-requests/:id/return
router.put('/:id/return', protect, confirmReturn);

// POST /api/borrow-requests
router.post('/', protect, createBorrowRequest);

// GET /api/borrow-requests/incoming
router.get('/incoming', protect, getIncomingRequests);

// PUT /api/borrow-requests/:id/status
router.put('/:id/status', protect, updateBorrowRequestStatus);

module.exports = router;
