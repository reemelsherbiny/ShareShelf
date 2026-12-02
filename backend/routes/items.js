
const express = require('express');
const jwt = require('jsonwebtoken');
const Item = require('../models/Item');

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Please log in first'
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const { name, description, category, imageUrl } = req.body;

        if (!name || !description || !category) {
            return res.status(400).json({
                message: 'Please provide name, description, and category'
            });
        }

        const item = await Item.create({
            name,
            description,
            category,
            imageUrl,
            owner: decoded.id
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

module.exports = router;
