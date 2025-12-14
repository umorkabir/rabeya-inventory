-- Rabeya Pharma Database Schema
-- Import this in phpMyAdmin to create all necessary tables

CREATE DATABASE IF NOT EXISTS rabeya_pharma_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE rabeya_pharma_db;

-- Settings (Key-Value storage for system configuration)
CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(255) NOT NULL UNIQUE,
    setting_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Users
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    role ENUM('cashier', 'admin', 'developer', 'pharmacist') DEFAULT 'cashier',
    is_active BOOLEAN DEFAULT TRUE,
    avatar_url VARCHAR(500),
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Stores
CREATE TABLE stores (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories
CREATE TABLE categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Manufacturers
CREATE TABLE manufacturers (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Units
CREATE TABLE units (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Customer Groups
CREATE TABLE customer_groups (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products (main product info)
CREATE TABLE products (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(255),
    generic_name VARCHAR(255),
    strength VARCHAR(255),
    dosage_form VARCHAR(255),
    medicine_type ENUM('Generic', 'OTC', 'Prescription') DEFAULT 'Generic',
    shelf_location VARCHAR(255),
    is_taxable BOOLEAN DEFAULT FALSE,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    is_controlled BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Product Variations
CREATE TABLE product_variations (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36),
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(255),
    mrp DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    reorder_point INT DEFAULT 0,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Batches (for inventory tracking)
CREATE TABLE batches (
    id VARCHAR(36) PRIMARY KEY,
    variation_id VARCHAR(36),
    batch_number VARCHAR(255),
    expiry_date DATE,
    cost_price DECIMAL(10,2),
    stock_by_store JSON COMMENT 'Store stock levels: {"store_id": quantity}',
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (variation_id) REFERENCES product_variations(id)
);

-- Customers
CREATE TABLE customers (
    id VARCHAR(36) PRIMARY KEY,
    custom_id VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    business_name VARCHAR(255),
    tax_number VARCHAR(255),
    group_id VARCHAR(36),
    pay_term VARCHAR(255),
    join_date DATE,
    opening_balance DECIMAL(15,2) DEFAULT 0,
    credit_limit DECIMAL(15,2) DEFAULT 0,
    loyalty_points INT DEFAULT 0,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES customer_groups(id)
);

-- Suppliers
CREATE TABLE suppliers (
    id VARCHAR(36) PRIMARY KEY,
    company VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    address TEXT,
    opening_balance DECIMAL(15,2) DEFAULT 0,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Sales
CREATE TABLE sales (
    id VARCHAR(36) PRIMARY KEY,
    invoice_id VARCHAR(255) NOT NULL UNIQUE,
    date DATE NOT NULL,
    store_id VARCHAR(36),
    customer_id VARCHAR(36),
    customer_name VARCHAR(255),
    subtotal DECIMAL(15,2),
    discount_code VARCHAR(255),
    discount_amount DECIMAL(15,2) DEFAULT 0,
    redeemed_points INT DEFAULT 0,
    redeemed_amount DECIMAL(15,2) DEFAULT 0,
    tax_amount DECIMAL(15,2) DEFAULT 0,
    amount DECIMAL(15,2) NOT NULL,
    total_paid DECIMAL(15,2) DEFAULT 0,
    payment_method VARCHAR(255),
    payment_status ENUM('Paid', 'Partial', 'Due') DEFAULT 'Paid',
    status ENUM('Completed', 'Pending', 'Cancelled') DEFAULT 'Completed',
    shipping_status ENUM('Pending', 'Shipped', 'Delivered') DEFAULT 'Pending',
    sold_by VARCHAR(255),
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Sale Products (line items for sales)
CREATE TABLE sale_products (
    id VARCHAR(36) PRIMARY KEY,
    sale_id VARCHAR(36),
    medicine_id VARCHAR(36),
    medicine_name VARCHAR(255),
    variation_id VARCHAR(36),
    variation_name VARCHAR(255),
    quantity DECIMAL(10,2),
    unit_price DECIMAL(10,2),
    unit_cost DECIMAL(10,2),
    is_verified BOOLEAN DEFAULT FALSE,
    verified_by VARCHAR(36),
    verified_by_name VARCHAR(255),
    verified_at DATETIME NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
);

-- Purchases
CREATE TABLE purchases (
    id VARCHAR(36) PRIMARY KEY,
    invoice_id VARCHAR(255) NOT NULL UNIQUE,
    purchase_date DATE NOT NULL,
    supplier_id VARCHAR(36),
    supplier_name VARCHAR(255),
    store_id VARCHAR(36),
    total_cost DECIMAL(15,2),
    shipping_cost DECIMAL(15,2) DEFAULT 0,
    paid_amount DECIMAL(15,2) DEFAULT 0,
    payment_status ENUM('Paid', 'Partial', 'Due') DEFAULT 'Due',
    status ENUM('Received', 'Pending') DEFAULT 'Pending',
    notes TEXT,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (store_id) REFERENCES stores(id)
);

-- Purchase Products (line items for purchases)
CREATE TABLE purchase_products (
    id VARCHAR(36) PRIMARY KEY,
    purchase_id VARCHAR(36),
    medicine_id VARCHAR(36),
    medicine_name VARCHAR(255),
    variation_id VARCHAR(36),
    variation_name VARCHAR(255),
    quantity DECIMAL(10,2),
    unit_cost DECIMAL(10,2),
    batch_number VARCHAR(255),
    expiry_date DATE,
    FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE CASCADE
);

-- Stock Entries (manual stock additions/recording)
CREATE TABLE stock_entries (
    id VARCHAR(36) PRIMARY KEY,
    date DATE NOT NULL,
    product_id VARCHAR(36),
    product_name VARCHAR(255),
    variation_id VARCHAR(36),
    variation_name VARCHAR(255),
    store_id VARCHAR(36),
    quantity DECIMAL(10,2),
    supplier VARCHAR(255),
    reference_number VARCHAR(255),
    batch_number VARCHAR(255),
    cost_price DECIMAL(10,2),
    expiry_date DATE,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id)
);

-- Stock Adjustments
CREATE TABLE stock_adjustments (
    id VARCHAR(36) PRIMARY KEY,
    date DATE NOT NULL,
    medicine_id VARCHAR(36),
    medicine_name VARCHAR(255),
    variation_id VARCHAR(36),
    variation_name VARCHAR(255),
    sku VARCHAR(255),
    store_id VARCHAR(36),
    type ENUM('addition', 'subtraction'),
    quantity DECIMAL(10,2),
    reason TEXT,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id)
);

-- Expenses
CREATE TABLE expenses (
    id VARCHAR(36) PRIMARY KEY,
    date DATE NOT NULL,
    category_id VARCHAR(36),
    category_name VARCHAR(255),
    title VARCHAR(255),
    amount DECIMAL(15,2),
    payment_method ENUM('Cash', 'Bank', 'Mobile', 'Cheque'),
    paid_to VARCHAR(255),
    notes TEXT,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Expense Categories
CREATE TABLE expense_categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Customer Payments
CREATE TABLE customer_payments (
    id VARCHAR(36) PRIMARY KEY,
    date DATE NOT NULL,
    customer_id VARCHAR(36),
    customer_name VARCHAR(255),
    amount DECIMAL(15,2),
    payment_method VARCHAR(255),
    notes TEXT,
    adjustment_type ENUM('Single', 'Bulk'),
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Supplier Payments
CREATE TABLE supplier_payments (
    id VARCHAR(36) PRIMARY KEY,
    date DATE NOT NULL,
    supplier_id VARCHAR(36),
    supplier_name VARCHAR(255),
    amount DECIMAL(15,2),
    payment_method ENUM('Cash', 'Bank'),
    notes TEXT,
    deleted_at DATETIME NULL,
    custom_fields JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

-- Audit Logs
CREATE TABLE audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    timestamp DATETIME NOT NULL,
    user_id VARCHAR(36),
    user_name VARCHAR(255),
    action VARCHAR(255),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Default data inserts for essential records
INSERT INTO stores (id, name) VALUES 
('store-1', 'Main Store'),
('store-2', 'Branch Store');

INSERT INTO users (id, name, email, password, role) VALUES
('user-admin', 'Administrator', 'admin@rabeya-pharma.com', '$2a$10$wWpWj8w5PU6XwKdZQNKye.DMz8I8QSbHjvqEJ8nYFhfGjhrYwQKZi', 'admin'),
('user-developer', 'Developer', 'developer@rabeya-pharma.com', '$2a$10$wWpWj8w5PU6XwKdZQNKye.DMz8I8QSbHjvqEJ8nYFhfGjhrYwQKZi', 'developer'),
('user-pharmacist', 'Pharmacist', 'pharmacist@rabeya-pharma.com', '$2a$10$wWpWj8w5PU6XwKdZQNKye.DMz8I8QSbHjvqEJ8nYFhfGjhrYwQKZi', 'pharmacist'),
('user-cashier', 'Cashier', 'cashier@rabeya-pharma.com', '$2a$10$wWpWj8w5PU6XwKdZQNKye.DMz8I8QSbHjvqEJ8nYFhfGjhrYwQKZi', 'cashier');
