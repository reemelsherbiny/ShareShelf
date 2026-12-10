
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    getAvailableItems,
    getMyItems,
    createItem,
    updateItem,
    deleteItem
} = require('../controllers/itemsController');

// GET /api/items - Get all available items
router.get('/', getAvailableItems);

// GET /api/items/my - Get my listings
router.get('/my', protect, getMyItems);

// POST /api/items - Create a listing
router.post('/', protect, createItem);

// PUT /api/items/:id - Update a listing
router.put('/:id', protect, updateItem);

// DELETE /api/items/:id - Delete a listing
router.delete('/:id', protect, deleteItem);

module.exports = router;
