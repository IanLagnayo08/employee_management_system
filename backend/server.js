// Main server file - ULTIMATE FIX
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcrypt');
const db = require('./db');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employee');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// ========== CORS CONFIGURATION ==========
app.use(cors({
    origin: 'http://127.0.0.1:5500', // Your Live Server URL
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========== SESSION ==========
app.use(session({
    secret: 'your-secret-key-change-this-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // set to true if using https
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true
    }
}));

// ========== REGISTER ENDPOINT ==========
app.post('/api/register', async (req, res) => {
    try {
        const { employeeNumber, fullName, password, position, dateHired } = req.body;

        // Validate input
        if (!employeeNumber || !fullName || !password || !position || !dateHired) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if employee number already exists
        const [existing] = await db.query(
            'SELECT id FROM users WHERE employeeNumber = ?',
            [employeeNumber]
        );

        if (existing.length > 0) {
            return res.status(400).json({ error: 'Employee number already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        await db.query(
            'INSERT INTO users (employeeNumber, fullName, password, position, dateHired, role) VALUES (?, ?, ?, ?, ?, "employee")',
            [employeeNumber, fullName, hashedPassword, position, dateHired]
        );

        res.json({ message: 'Registration successful' });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== ROUTES ==========
app.use('/api', authRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/admin', adminRoutes);

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});