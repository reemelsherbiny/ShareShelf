
const express = require('express');
const jwt = require('jsonwebtoken');
const BorrowRequest = require('../models/BorrowRequest');
const Item = require('../models/Item');
require('../models/User');
const router = express.Router();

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
router.put('/:id/return', protect, async (req, res) => {
    try {
        const borrowRequest = await BorrowRequest.findById(req.params.id);

        if (!borrowRequest) {
            return res.status(404).json({
                message: 'Borrowing request not found'
            });
        }

        // Only the item owner can confirm the return
        if (borrowRequest.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'Only the item owner can confirm the return'
            });
        }

        if (borrowRequest.status !== 'approved') {
            return res.status(400).json({
                message: 'Only approved requests can be marked as returned'
            });
        }

        // Update borrowing request status
        borrowRequest.status = 'returned';
        await borrowRequest.save();

        // Make the item available again
        const item = await Item.findById(borrowRequest.item);

        if (!item) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        item.isAvailable = true;
        await item.save();

        return res.status(200).json({
            message: 'Item return confirmed successfully',
            borrowRequest,
            item
        });

    } catch (error) {
        console.error('Confirm return error:', error.message);

        return res.status(500).json({
            message: 'Server error while confirming item return'
        });
    }
});

// POST /api/borrow-requests
router.post('/', protect, async (req, res) => {
    try {
        const { itemId, startDate, endDate } = req.body;

        // Check required fields
        if (!itemId || !startDate || !endDate) {
            return res.status(400).json({
                message: 'Please provide item ID, start date and end date'
            });
        }

        // Validate dates
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                message: 'Please provide valid dates'
            });
        }

        if (end <= start) {
            return res.status(400).json({
                message: 'End date must be after start date'
            });
        }

        // Find the item
        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        // Check availability
        if (!item.isAvailable) {
            return res.status(400).json({
                message: 'This item is not available'
            });
        }

        // Prevent borrowing your own item
        if (item.owner.toString() === req.user.id) {
            return res.status(400).json({
                message: 'You cannot borrow your own item'
            });
        }

        // Save the borrowing request
        const borrowRequest = await BorrowRequest.create({
            item: item._id,
            borrower: req.user.id,
            owner: item.owner,
            startDate: start,
            endDate: end
        });

        return res.status(201).json({
            message: 'Borrowing request submitted successfully',
            borrowRequest
        });

    } catch (error) {
        console.error('Create borrow request error:', error.message);

        return res.status(500).json({
            message: 'Server error while creating borrowing request'
        });
    }
});
// GET /api/borrow-requests/incoming
// All requests for items owned by the logged-in user
router.get('/incoming', protect, async (req, res) => {
    try {
        const requests = await BorrowRequest.find({ owner: req.user.id })
            .populate('item', 'name category isAvailable')
            .populate('borrower', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({ requests });

    } catch (error) {
        console.error('Load incoming requests error:', error.message);

        return res.status(500).json({
            message: 'Server error while loading borrowing requests'
        });
    }
});

// PUT /api/borrow-requests/:id/status
// The item owner approves or rejects a pending request
router.put('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;

        if (status !== 'approved' && status !== 'rejected') {
            return res.status(400).json({
                message: 'Status must be approved or rejected'
            });
        }

        const borrowRequest = await BorrowRequest.findById(req.params.id);

        if (!borrowRequest) {
            return res.status(404).json({
                message: 'Borrowing request not found'
            });
        }

        // Only the item owner can decide
        if (borrowRequest.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'Only the item owner can manage this request'
            });
        }

        // A request can only be decided once
        if (borrowRequest.status !== 'pending') {
            return res.status(400).json({
                message: `This request is already ${borrowRequest.status}`
            });
        }

        // Approving lends the item out (UC 6 makes it available again)
        if (status === 'approved') {
            const item = await Item.findOneAndUpdate(
                { _id: borrowRequest.item, isAvailable: true },
                { isAvailable: false }
            );

            if (!item) {
                return res.status(400).json({
                    message: 'This item is no longer available'
                });
            }
        }

        borrowRequest.status = status;
        await borrowRequest.save();

        return res.status(200).json({
            message: `Request ${status} successfully`,
            borrowRequest
        });

    } catch (error) {
        console.error('Manage borrow request error:', error.message);

        return res.status(500).json({
            message: 'Server error while updating the request'
        });
    }
});
module.exports = router;
