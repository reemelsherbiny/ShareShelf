

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');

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

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`ShareShelf backend running on port ${PORT}`);
    });
};

startServer();
