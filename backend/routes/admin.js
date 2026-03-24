// Admin Routes - Handles employee management for admin users
// All routes require admin role

const express = require('express');
const router = express.Router();
const db = require('../db');
const path = require('path');
const fs = require('fs');

// ========== MIDDLEWARE: Check if user is admin ==========
const requireAdmin = async (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({ error: 'Please login first' });
    }

    try {
        const [users] = await db.query(
            'SELECT role FROM users WHERE id = ?',
            [req.session.userId]
        );

        if (users.length === 0 || users[0].role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        next();
    } catch (error) {
        console.error('Admin check error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// ========== GET ADMIN DASHBOARD STATISTICS ==========
// GET /api/admin/statistics
router.get('/statistics', requireAdmin, async (req, res) => {
    try {
        // Get total employees count
        const [totalResult] = await db.query(
            'SELECT COUNT(*) as count FROM users WHERE role = "employee"'
        );
        const totalEmployees = totalResult[0].count;

        // Get pending employees count
        const [pendingResult] = await db.query(
            'SELECT COUNT(*) as count FROM users WHERE role = "employee" AND employmentStatus = "Pending"'
        );
        const pendingEmployees = pendingResult[0].count;

        // Get approved employees count
        const [approvedResult] = await db.query(
            'SELECT COUNT(*) as count FROM users WHERE role = "employee" AND employmentStatus = "Approved"'
        );
        const approvedEmployees = approvedResult[0].count;

        // Get rejected employees count (NEW)
        const [rejectedResult] = await db.query(
            'SELECT COUNT(*) as count FROM users WHERE role = "employee" AND employmentStatus = "Rejected"'
        );
        const rejectedEmployees = rejectedResult[0].count;

        res.json({
            totalEmployees,
            pendingEmployees,
            approvedEmployees,
            rejectedEmployees  // Changed from documentsTotal to rejectedEmployees
        });

    } catch (error) {
        console.error('Fetch statistics error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== GET ALL EMPLOYEES ==========
// GET /api/admin/employees
router.get('/employees', requireAdmin, async (req, res) => {
    try {
        const { search } = req.query;
        
        let query = `
            SELECT 
                u.id,
                u.employeeNumber,
                u.fullName,
                u.position,
                DATE_FORMAT(u.dateHired, '%Y/%m/%d') as dateHired,
                DATE_FORMAT(u.created_at, '%Y/%m/%d') as dateSubmitted,
                u.employmentStatus,
                d.sss, d.pagibig, d.philhealth, d.tin, d.medical
            FROM users u
            LEFT JOIN documents d ON u.id = d.userId
            WHERE u.role = 'employee'
        `;
        
        const params = [];
        
        if (search) {
            query += ` AND (u.employeeNumber LIKE ? OR u.fullName LIKE ? OR u.position LIKE ?)`;
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }
        
        query += ` ORDER BY u.created_at DESC`;
        
        const [employees] = await db.query(query, params);

        // Calculate document counts for each employee
        const employeesWithCounts = employees.map(emp => {
            const docs = [emp.sss, emp.pagibig, emp.philhealth, emp.tin, emp.medical];
            const uploadedCount = docs.filter(doc => doc !== null).length;
            
            return {
                id: emp.id,
                employeeNumber: emp.employeeNumber,
                fullName: emp.fullName,
                position: emp.position,
                dateHired: emp.dateHired,
                dateSubmitted: emp.dateSubmitted,
                employmentStatus: emp.employmentStatus,
                documentsComplied: `${uploadedCount}/5`,
                documents: {
                    sss: emp.sss,
                    pagibig: emp.pagibig,
                    philhealth: emp.philhealth,
                    tin: emp.tin,
                    medical: emp.medical
                }
            };
        });

        res.json(employeesWithCounts);

    } catch (error) {
        console.error('Fetch employees error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== UPDATE EMPLOYEE STATUS ==========
// POST /api/admin/update-status
router.post('/update-status', requireAdmin, async (req, res) => {
    try {
        const { employeeId, status } = req.body;

        // Validate input
        if (!employeeId || !status) {
            return res.status(400).json({ error: 'Employee ID and status required' });
        }

        if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        // Update employee status
        await db.query(
            'UPDATE users SET employmentStatus = ? WHERE id = ? AND role = "employee"',
            [status, employeeId]
        );

        res.json({ message: `Employee status updated to ${status}` });

    } catch (error) {
        console.error('Status update error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== GET EMPLOYEE DETAILS FOR ADMIN ==========
// GET /api/admin/employee-details/:userId
router.get('/employee-details/:userId', requireAdmin, async (req, res) => {
    try {
        const { userId } = req.params;

        // Get employee details with formatted dates
        const [users] = await db.query(
            `SELECT 
                id, employeeNumber, fullName, position,
                DATE_FORMAT(dateHired, '%Y/%m/%d') as dateHired,
                DATE_FORMAT(created_at, '%Y/%m/%d') as dateSubmitted,
                employmentStatus
             FROM users 
             WHERE id = ? AND role = 'employee'`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        // Get documents
        const [docs] = await db.query(
            'SELECT sss, pagibig, philhealth, tin, medical FROM documents WHERE userId = ?',
            [userId]
        );

        let documents = {
            sss: null, pagibig: null, philhealth: null, tin: null, medical: null
        };

        if (docs.length > 0) {
            documents = docs[0];
        }

        res.json({
            employee: users[0],
            documents: documents
        });

    } catch (error) {
        console.error('Fetch employee details error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== VIEW EMPLOYEE DOCUMENT (ADMIN) ==========
// GET /api/admin/view-document/:userId/:type
router.get('/view-document/:userId/:type', requireAdmin, async (req, res) => {
    try {
        const { userId, type } = req.params;

        // Validate document type
        const validTypes = ['sss', 'pagibig', 'philhealth', 'tin', 'medical'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({ error: 'Invalid document type' });
        }

        // Get filename from database
        const [docs] = await db.query(
            `SELECT ${type} FROM documents WHERE userId = ?`,
            [userId]
        );

        if (docs.length === 0 || !docs[0][type]) {
            return res.status(404).json({ error: 'Document not found' });
        }

        const filename = docs[0][type];
        
        // Security: Prevent path traversal
        if (filename.includes('/') || filename.includes('\\')) {
            return res.status(400).json({ error: 'Invalid file path' });
        }

        const filePath = path.join(__dirname, '../uploads', filename);

        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found on server' });
        }

        // Send file
        res.sendFile(filePath);

    } catch (error) {
        console.error('View document error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;