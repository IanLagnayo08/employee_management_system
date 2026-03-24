-- =============================================
-- EMPLOYEE MANAGEMENT SYSTEM - DATABASE SCHEMA
-- =============================================

-- Create database
CREATE DATABASE IF NOT EXISTS employee_management_system;
USE employee_management_system;

-- =============================================
-- TABLE 1: users
-- Stores all user accounts (employees and admins)
-- =============================================
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employeeNumber VARCHAR(50) UNIQUE NOT NULL,
    fullName VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,  -- Hashed password
    role ENUM('employee', 'admin') DEFAULT 'employee',
    position VARCHAR(100),
    dateHired DATE,
    employmentStatus ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =============================================
-- TABLE 2: documents
-- Stores uploaded document filenames for each employee
-- =============================================
CREATE TABLE IF NOT EXISTS documents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    sss VARCHAR(255),        -- Filename of SSS document
    pagibig VARCHAR(255),    -- Filename of PAGIBIG document
    philhealth VARCHAR(255),  -- Filename of PHILHEALTH document
    tin VARCHAR(255),         -- Filename of TIN document
    medical VARCHAR(255),     -- Filename of Medical document
    dateSubmitted TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- =============================================
-- INSERT DEFAULT ADMIN ACCOUNT
-- =============================================
-- Password: admin123 (hashed using bcrypt with 10 salt rounds)
-- The hash below is for 'admin123' - generated with bcrypt
INSERT INTO users (employeeNumber, fullName, password, role, position, dateHired, employmentStatus) 
VALUES (
    'admin',
    'System Administrator',
    '$2b$10GQ/m1bVrntCecioOhBvm.u4UAnJWddFjEfx6YN1O04Nlb5Mj3k1Mu', -- YOU NEED TO GENERATE THIS!
    'admin',
    'Administrator',
    CURDATE(),
    'Approved'
);

-- IMPORTANT: You must generate the actual bcrypt hash for 'admin123'
-- You can generate it by running this Node.js code:
/*
const bcrypt = require('bcrypt');
const hash = bcrypt.hashSync('admin123', 10);
console.log(hash);
*/
-- Then replace the placeholder above with the generated hash

-- =============================================
-- SAMPLE DATA (Optional - for testing)
-- =============================================

-- Insert sample employee (password: employee123)
-- Hash for 'employee123' would be different - generate your own
INSERT INTO users (employeeNumber, fullName, password, position, dateHired, employmentStatus) 
VALUES (
    'EMP001',
    'John Doe',
    '$2b$10$SampleHashHere', -- Replace with actual hash
    'Software Developer',
    '2024-01-15',
    'Pending'
);

-- Insert sample documents for the employee
INSERT INTO documents (userId, sss, pagibig, philhealth) 
VALUES (
    LAST_INSERT_ID(),
    'sss_sample.pdf',
    'pagibig_sample.pdf',
    'philhealth_sample.pdf'
);