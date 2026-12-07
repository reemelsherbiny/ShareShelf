
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Item = require('../models/Item');

const router = express.Router();

// Protect routes using JWT authentication
const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Please log in first'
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

// GET /api/items - Get all available items for borrowing
router.get('/', async (req, res) => {
    try {
        const items = await Item.find({ isAvailable: true })
            .populate('owner', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({ items });

    } catch (error) {
        console.error('Fetch available items error:', error.message);

        return res.status(500).json({
            message: 'Server error while fetching available items'
        });
    }
});

// GET /api/items/my - Get listings owned by the logged-in user
router.get('/my', protect, async (req, res) => {
    try {
        const items = await Item.find({ owner: req.user.id })
            .sort({ createdAt: -1 });

        return res.status(200).json({ items });

    } catch (error) {
        console.error('Fetch my items error:', error.message);

        return res.status(500).json({
            message: 'Server error while fetching your listings'
        });
    }
});

// POST /api/items - Create a new item listing
router.post('/', protect, async (req, res) => {
    try {
        const { name, description, category, imageUrl } = req.body;

        if (!name || !description || !category) {
            return res.status(400).json({
                message: 'Please provide name, description, and category'
            });
        }

        const item = await Item.create({
            name: name.trim(),
            description: description.trim(),
            category: category.trim(),
            imageUrl: imageUrl ? imageUrl.trim() : '',
            owner: req.user.id
        });

        return res.status(201).json({
            message: 'Item created successfully',
            item
        });

    } catch (error) {
        console.error('Create item error:', error.message);

        return res.status(500).json({
            message: 'Server error while creating item'
        });
    }
});

// PUT /api/items/:id - Update an existing item listing (owner only)
router.put('/:id', protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid item ID'
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        if (item.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'Only the item owner can edit this listing'
            });
        }

        const { name, description, category, imageUrl, isAvailable } = req.body;

        if (
            !name || !name.trim() ||
            !description || !description.trim() ||
            !category || !category.trim()
        ) {
            return res.status(400).json({
                message: 'Please provide name, description, and category'
            });
        }

        item.name = name.trim();
        item.description = description.trim();
        item.category = category.trim();
        item.imageUrl = imageUrl !== undefined
            ? String(imageUrl).trim()
            : item.imageUrl;

        if (typeof isAvailable === 'boolean') {
            item.isAvailable = isAvailable;
        }

        await item.save();

        return res.status(200).json({
            message: 'Item updated successfully',
            item
        });

    } catch (error) {
        console.error('Update item error:', error.message);

        return res.status(500).json({
            message: 'Server error while updating item'
        });
    }
});

// DELETE /api/items/:id - Delete an existing item listing (owner only)
router.delete('/:id', protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid item ID'
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        if (item.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'Only the item owner can delete this listing'
            });
        }

        await item.deleteOne();

        return res.status(200).json({
            message: 'Item removed successfully',
            deletedItemId: item._id
        });

    } catch (error) {
        console.error('Delete item error:', error.message);

        return res.status(500).json({
            message: 'Server error while deleting item'
        });
    }
});

module.exports = router;
