CREATE DATABASE IF NOT EXISTS labtracker;
USE labtracker;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    role VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS labs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(10) NOT NULL,
    name VARCHAR(100) NOT NULL UNIQUE,
    lab_type VARCHAR(100) NOT NULL,
    room_no VARCHAR(20) NOT NULL,
    total_pcs INT NOT NULL,
    working_pcs INT NOT NULL,
    under_repair INT NOT NULL DEFAULT 0,
    not_working INT NOT NULL DEFAULT 0,
    processor VARCHAR(100) NOT NULL,
    ram VARCHAR(50) NOT NULL,
    os VARCHAR(50) NOT NULL,
    faculty_incharge VARCHAR(100) NOT NULL,
    technician VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS maintenance_issues (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lab_name VARCHAR(100) NOT NULL,
    system_no VARCHAR(30) NOT NULL,
    issue_desc VARCHAR(255) NOT NULL,
    issue_date DATE NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'Normal',
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    reported_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO labs (code, name, lab_type, room_no, total_pcs, working_pcs, under_repair, not_working, processor, ram, os, faculty_incharge, technician, status) VALUES
('L1', 'CSE Lab 1', 'Programming Lab', 'B-101', 40, 38, 1, 1, 'Intel Core i5', '8 GB DDR4', 'Windows 10', 'Prof. R. Patil', 'Mr. A. Jadhav', 'Active'),
('L2', 'CSE Lab 2', 'Web Technology Lab', 'B-102', 40, 38, 1, 1, 'Intel Core i5', '8 GB DDR4', 'Windows 10', 'Prof. S. Kulkarni', 'Mr. A. Jadhav', 'Active'),
('L3', 'CSE Lab 3', 'DBMS Lab', 'B-103', 35, 34, 1, 0, 'Intel Core i3', '4 GB DDR3', 'Windows 10', 'Prof. M. Sharma', 'Mr. A. Jadhav', 'Active'),
('L4', 'CSE Lab 4', 'Networks and OS Lab', 'B-104', 35, 34, 1, 0, 'Intel Core i3', '4 GB DDR3', 'Ubuntu 22.04', 'Prof. A. Deshmukh', 'Mr. A. Jadhav', 'Active');

INSERT IGNORE INTO maintenance_issues (id, lab_name, system_no, issue_desc, issue_date, priority, status, reported_by) VALUES
(1, 'CSE Lab 1', 'PC-04', 'RAM Upgrade (4GB to 8GB)', '2025-10-10', 'Normal', 'Completed', 'Mr. A. Jadhav'),
(2, 'CSE Lab 2', 'PC-18', 'OS Re-installation (Windows 10)', '2025-10-12', 'Normal', 'Pending', 'Prof. S. Kulkarni'),
(3, 'CSE Lab 3', 'PC-09', 'SMPS Power Supply Replacement', '2025-10-14', 'High', 'Completed', 'Mr. A. Jadhav'),
(4, 'CSE Lab 4', 'PC-22', 'LAN Cable Replacement', '2025-10-15', 'High', 'Pending', 'Prof. A. Deshmukh');
