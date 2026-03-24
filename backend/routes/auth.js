// ========================================
// AUTH ROUTES - PRODUCTION READY
// ========================================

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db');

// ========== ADMIN LOGIN ==========
router.post('/admin-login', async (req, res) => {
    try {
        const { employeeNumber, password } = req.body;

        // Validate input
        if (!employeeNumber || !password) {
            return res.status(400).json({ error: 'Employee number and password required' });
        }

        console.log(`🔐 Login attempt for: ${employeeNumber}`);

        // IMPORTANT: Only get users with role = 'admin'
        const [users] = await db.query(
            'SELECT * FROM users WHERE employeeNumber = ? AND role = "admin"',
            [employeeNumber]
        );

        if (users.length === 0) {
            console.log(`❌ Admin not found: ${employeeNumber}`);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];
        
        // Verify password with bcrypt
        const validPassword = await bcrypt.compare(password, user.password);
        
        if (!validPassword) {
            console.log(`❌ Invalid password for admin: ${employeeNumber}`);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Set session
        req.session.userId = user.id;
        req.session.role = user.role;
        
        // Save session explicitly
        req.session.save((err) => {
            if (err) {
                console.error('Session save error:', err);
                return res.status(500).json({ error: 'Session error' });
            }
            
            console.log(`✅ Admin login successful - ID: ${user.id}`);
            
            res.json({ 
                message: 'Login successful',
                role: user.role
            });
        });

    } catch (error) {
        console.error('🔥 Login error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== EMPLOYEE LOGIN ==========
router.post('/login', async (req, res) => {
    try {
        const { employeeNumber, password } = req.body;

        if (!employeeNumber || !password) {
            return res.status(400).json({ error: 'Employee number and password required' });
        }

        const [users] = await db.query(
            'SELECT * FROM users WHERE employeeNumber = ?',
            [employeeNumber]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        req.session.userId = user.id;
        req.session.role = user.role;
        
        req.session.save((err) => {
            if (err) {
                return res.status(500).json({ error: 'Session error' });
            }
            res.json({ 
                message: 'Login successful',
                role: user.role
            });
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== CHECK SESSION ==========
router.get('/check-session', (req, res) => {
    console.log('Session check - UserId:', req.session?.userId);
    console.log('Session check - Role:', req.session?.role);
    
    if (req.session && req.session.userId) {
        res.json({
            loggedIn: true,
            userId: req.session.userId,
            role: req.session.role
        });
    } else {
        res.json({ loggedIn: false });
    }
});

// ========== LOGOUT ==========
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Logout failed' });
        }
        res.json({ message: 'Logged out successfully' });
    });
});

module.exports = router;