
const BorrowRequest = require('../models/BorrowRequest');
const Item = require('../models/Item');
require('../models/User');

// Confirm that an item has been returned
const confirmReturn = async (req, res) => {
    try {
        const borrowRequest = await BorrowRequest.findById(req.params.id);

        if (!borrowRequest) {
            return res.status(404).json({
                message: 'Borrowing request not found'
            });
        }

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

        borrowRequest.status = 'returned';
        await borrowRequest.save();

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
};

// Create a borrowing request
const createBorrowRequest = async (req, res) => {
    try {
        const { itemId, startDate, endDate } = req.body;

        if (!itemId || !startDate || !endDate) {
            return res.status(400).json({
                message: 'Please provide item ID, start date and end date'
            });
        }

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

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        if (!item.isAvailable) {
            return res.status(400).json({
                message: 'This item is not available'
            });
        }

        if (item.owner.toString() === req.user.id) {
            return res.status(400).json({
                message: 'You cannot borrow your own item'
            });
        }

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
};

// Get incoming borrowing requests
const getIncomingRequests = async (req, res) => {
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
};

// Approve or reject a borrowing request
const updateBorrowRequestStatus = async (req, res) => {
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

        if (borrowRequest.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'Only the item owner can manage this request'
            });
        }

        if (borrowRequest.status !== 'pending') {
            return res.status(400).json({
                message: `This request is already ${borrowRequest.status}`
            });
        }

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
};

module.exports = {
    confirmReturn,
    createBorrowRequest,
    getIncomingRequests,
    updateBorrowRequestStatus
};
