// Employee Routes - Handles profile management and document uploads
// All routes are protected (require login)

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ========== MULTER CONFIGURATION (File Upload) ==========

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Create unique filename: userId-timestamp-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, req.session.userId + '-' + uniqueSuffix + ext);
    }
});

// File filter - accept only PDF, JPG, PNG
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only PDF, JPG and PNG files are allowed'));
    }
};

// Configure multer upload
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: fileFilter
}).fields([
    { name: 'sss', maxCount: 1 },
    { name: 'pagibig', maxCount: 1 },
    { name: 'philhealth', maxCount: 1 },
    { name: 'tin', maxCount: 1 },
    { name: 'medical', maxCount: 1 }
]);

// ========== MIDDLEWARE: Check if user is logged in ==========
const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({ error: 'Please login first' });
    }
    next();
};

// ========== GET EMPLOYEE PROFILE ==========
// GET /api/employee/profile
router.get('/profile', requireLogin, async (req, res) => {
    try {
        const [users] = await db.query(
            `SELECT id, employeeNumber, fullName, position, 
                    DATE_FORMAT(dateHired, '%Y/%m/%d') as dateHired,
                    employmentStatus 
             FROM users WHERE id = ?`,
            [req.session.userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = users[0];

        // Get document counts
        const [docs] = await db.query(
            'SELECT sss, pagibig, philhealth, tin, medical FROM documents WHERE userId = ?',
            [req.session.userId]
        );

        let uploadedCount = 0;
        let documents = { sss: null, pagibig: null, philhealth: null, tin: null, medical: null };
        
        if (docs.length > 0) {
            documents = docs[0];
            uploadedCount = Object.values(documents).filter(doc => doc !== null).length;
        }

        res.json({
            ...user,
            documents,
            documentsUploaded: uploadedCount,
            totalDocuments: 5
        });

    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== UPDATE EMPLOYEE PROFILE ==========
// POST /api/employee/update-profile
router.post('/update-profile', requireLogin, async (req, res) => {
    try {
        const { fullName, position, dateHired } = req.body;

        // Validate input
        if (!fullName || !position || !dateHired) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Format date for database (MySQL expects YYYY-MM-DD)
        const formattedDate = dateHired.replace(/\//g, '-');

        // Update user in database
        await db.query(
            'UPDATE users SET fullName = ?, position = ?, dateHired = ? WHERE id = ?',
            [fullName, position, formattedDate, req.session.userId]
        );

        // Get updated profile with formatted date
        const [users] = await db.query(
            `SELECT id, employeeNumber, fullName, position, 
                    DATE_FORMAT(dateHired, '%Y/%m/%d') as dateHired,
                    employmentStatus 
             FROM users WHERE id = ?`,
            [req.session.userId]
        );

        res.json({ 
            message: 'Profile updated successfully',
            profile: users[0]
        });

    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== UPLOAD DOCUMENTS ==========
// POST /api/employee/upload
router.post('/upload', requireLogin, (req, res) => {
    upload(req, res, async function(err) {
        // Handle multer errors
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ error: 'File too large. Max 5MB' });
            }
            return res.status(400).json({ error: err.message });
        } else if (err) {
            return res.status(400).json({ error: err.message });
        }

        try {
            const files = req.files;
            const userId = req.session.userId;

            // Check if user already has document records
            const [existing] = await db.query(
                'SELECT id FROM documents WHERE userId = ?',
                [userId]
            );

            // Prepare document data
            const docData = {
                sss: files.sss ? files.sss[0].filename : null,
                pagibig: files.pagibig ? files.pagibig[0].filename : null,
                philhealth: files.philhealth ? files.philhealth[0].filename : null,
                tin: files.tin ? files.tin[0].filename : null,
                medical: files.medical ? files.medical[0].filename : null
            };

            if (existing.length > 0) {
                // Update existing records
                await db.query(
                    `UPDATE documents SET 
                     sss = COALESCE(?, sss),
                     pagibig = COALESCE(?, pagibig),
                     philhealth = COALESCE(?, philhealth),
                     tin = COALESCE(?, tin),
                     medical = COALESCE(?, medical)
                     WHERE userId = ?`,
                    [docData.sss, docData.pagibig, docData.philhealth, docData.tin, docData.medical, userId]
                );
            } else {
                // Insert new records
                await db.query(
                    `INSERT INTO documents (userId, sss, pagibig, philhealth, tin, medical)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [userId, docData.sss, docData.pagibig, docData.philhealth, docData.tin, docData.medical]
                );
            }

            // Get updated documents
            const [updatedDocs] = await db.query(
                'SELECT sss, pagibig, philhealth, tin, medical FROM documents WHERE userId = ?',
                [userId]
            );

            const uploadedCount = updatedDocs.length > 0 
                ? Object.values(updatedDocs[0]).filter(doc => doc !== null).length 
                : 0;

            res.json({ 
                message: 'Documents uploaded successfully',
                documents: updatedDocs[0] || {},
                uploadedCount
            });

        } catch (error) {
            console.error('Upload error:', error);
            res.status(500).json({ error: 'Server error during upload' });
        }
    });
});

// ========== GET DOCUMENT STATUS ==========
// GET /api/employee/documents
router.get('/documents', requireLogin, async (req, res) => {
    try {
        const [docs] = await db.query(
            'SELECT sss, pagibig, philhealth, tin, medical FROM documents WHERE userId = ?',
            [req.session.userId]
        );

        if (docs.length === 0) {
            return res.json({
                sss: null, pagibig: null, philhealth: null, tin: null, medical: null
            });
        }

        res.json(docs[0]);

    } catch (error) {
        console.error('Document fetch error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ========== VIEW DOCUMENT ==========
// GET /api/employee/view-document/:type
router.get('/view-document/:type', requireLogin, async (req, res) => {
    try {
        const { type } = req.params;
        const userId = req.session.userId;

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

// ========== DELETE DOCUMENT ==========
// DELETE /api/employee/delete-document/:type
router.delete('/delete-document/:type', requireLogin, async (req, res) => {
    try {
        const { type } = req.params;
        const userId = req.session.userId;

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

        // Delete file if exists
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Update database - set to NULL
        await db.query(
            `UPDATE documents SET ${type} = NULL WHERE userId = ?`,
            [userId]
        );

        // Get updated documents
        const [updatedDocs] = await db.query(
            'SELECT sss, pagibig, philhealth, tin, medical FROM documents WHERE userId = ?',
            [userId]
        );

        const uploadedCount = updatedDocs.length > 0 
            ? Object.values(updatedDocs[0]).filter(doc => doc !== null).length 
            : 0;

        res.json({ 
            message: 'Document deleted successfully',
            documents: updatedDocs[0] || {},
            uploadedCount
        });

    } catch (error) {
        console.error('Delete document error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;