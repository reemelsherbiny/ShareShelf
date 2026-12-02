

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const borrowRequestRoutes = require('./routes/borrowRequests');
const itemRoutes = require('./routes/items');
const app = express();

app.use(express.json());
app.use(cors());
// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok'
    });
});

// Authentication routes
app.use('/api/auth', authRoutes);
app.use('/api/borrow-requests', borrowRequestRoutes);
app.use('/api/items', itemRoutes);

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`ShareShelf backend running on port ${PORT}`);
    });
};

startServer();
