-- ============================================================
-- Transport Management System (TMS) - MySQL Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS tms_db;
USE tms_db;

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- USERS  (Admin, Dispatcher, Driver, Customer)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100)  NOT NULL,
    email           VARCHAR(150)  NOT NULL UNIQUE,
    password        VARCHAR(255)  NOT NULL,
    role            ENUM('admin','dispatcher','driver','customer') NOT NULL DEFAULT 'customer',
    phone           VARCHAR(20),
    address         VARCHAR(255),
    status          ENUM('active','inactive') DEFAULT 'active',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- DRIVERS  (extends users where role = driver)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS drivers;
CREATE TABLE drivers (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    user_id             INT NOT NULL,
    license_number      VARCHAR(50) NOT NULL UNIQUE,
    license_expiry      DATE NOT NULL,
    years_experience     INT DEFAULT 0,
    availability        ENUM('available','on_trip','off_duty','on_leave') DEFAULT 'available',
    rating              DECIMAL(3,2) DEFAULT 0.00,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- VEHICLES
-- ------------------------------------------------------------
DROP TABLE IF EXISTS vehicles;
CREATE TABLE vehicles (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    registration_number VARCHAR(50) NOT NULL UNIQUE,
    type                ENUM('truck','van','pickup','trailer','bike','other') DEFAULT 'truck',
    make                VARCHAR(50),
    model               VARCHAR(50),
    year                YEAR,
    capacity_kg         DECIMAL(10,2) NOT NULL,
    fuel_type           ENUM('diesel','petrol','cng','electric') DEFAULT 'diesel',
    status              ENUM('available','in_use','maintenance','inactive') DEFAULT 'available',
    current_odometer_km DECIMAL(12,2) DEFAULT 0,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- VEHICLE MAINTENANCE
-- ------------------------------------------------------------
DROP TABLE IF EXISTS vehicle_maintenance;
CREATE TABLE vehicle_maintenance (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id          INT NOT NULL,
    service_type        VARCHAR(100) NOT NULL,
    service_date        DATE NOT NULL,
    next_service_date   DATE,
    odometer_km         DECIMAL(12,2),
    cost                DECIMAL(10,2) DEFAULT 0,
    notes               TEXT,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- ROUTES
-- ------------------------------------------------------------
DROP TABLE IF EXISTS routes;
CREATE TABLE routes (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    name                VARCHAR(150),
    pickup_location     VARCHAR(255) NOT NULL,
    pickup_lat          DECIMAL(10,7),
    pickup_lng          DECIMAL(10,7),
    dropoff_location    VARCHAR(255) NOT NULL,
    dropoff_lat         DECIMAL(10,7),
    dropoff_lng         DECIMAL(10,7),
    distance_km         DECIMAL(10,2),
    estimated_minutes   INT,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- TRIPS
-- ------------------------------------------------------------
DROP TABLE IF EXISTS trips;
CREATE TABLE trips (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    route_id            INT NOT NULL,
    vehicle_id          INT NOT NULL,
    driver_id           INT NOT NULL,
    status              ENUM('pending','assigned','in_progress','completed','cancelled','delayed') DEFAULT 'pending',
    scheduled_start      DATETIME,
    start_time          DATETIME,
    end_time            DATETIME,
    actual_distance_km  DECIMAL(10,2),
    notes               TEXT,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id)   REFERENCES routes(id),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (driver_id)  REFERENCES drivers(id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- LIVE TRACKING (GPS pings for a trip)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS trip_locations;
CREATE TABLE trip_locations (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id             INT NOT NULL,
    latitude            DECIMAL(10,7) NOT NULL,
    longitude           DECIMAL(10,7) NOT NULL,
    speed_kmph          DECIMAL(6,2),
    recorded_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- SHIPMENTS
-- ------------------------------------------------------------
DROP TABLE IF EXISTS shipments;
CREATE TABLE shipments (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    trip_id             INT,
    customer_id         INT NOT NULL,
    tracking_number     VARCHAR(50) NOT NULL UNIQUE,
    package_description VARCHAR(255),
    weight_kg           DECIMAL(10,2),
    pickup_address      VARCHAR(255) NOT NULL,
    delivery_address    VARCHAR(255) NOT NULL,
    status              ENUM('booked','picked_up','in_transit','delivered','failed','cancelled') DEFAULT 'booked',
    proof_of_delivery   VARCHAR(255),
    delivered_at        DATETIME,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id)     REFERENCES trips(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- FUEL LOGS
-- ------------------------------------------------------------
DROP TABLE IF EXISTS fuel_logs;
CREATE TABLE fuel_logs (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id          INT NOT NULL,
    trip_id             INT,
    liters              DECIMAL(10,2) NOT NULL,
    cost                DECIMAL(10,2) NOT NULL,
    odometer_km         DECIMAL(12,2),
    fuel_date           DATE NOT NULL,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id)    REFERENCES trips(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- EXPENSES (tolls, repairs, other trip/vehicle costs)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS expenses;
CREATE TABLE expenses (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    trip_id             INT,
    vehicle_id          INT,
    type                ENUM('toll','repair','parking','fine','other') DEFAULT 'other',
    amount              DECIMAL(10,2) NOT NULL,
    expense_date        DATE NOT NULL,
    description         VARCHAR(255),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id)    REFERENCES trips(id) ON DELETE SET NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- INVOICES
-- ------------------------------------------------------------
DROP TABLE IF EXISTS invoices;
CREATE TABLE invoices (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    shipment_id         INT NOT NULL,
    customer_id         INT NOT NULL,
    amount              DECIMAL(10,2) NOT NULL,
    tax                 DECIMAL(10,2) DEFAULT 0,
    total_amount        DECIMAL(10,2) NOT NULL,
    status              ENUM('pending','paid','overdue','cancelled') DEFAULT 'pending',
    due_date            DATE,
    paid_at             DATETIME,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- PAYMENTS
-- ------------------------------------------------------------
DROP TABLE IF EXISTS payments;
CREATE TABLE payments (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id          INT NOT NULL,
    amount              DECIMAL(10,2) NOT NULL,
    payment_method      ENUM('cash','card','bank_transfer','mobile_wallet','other') DEFAULT 'cash',
    transaction_ref     VARCHAR(100),
    payment_date        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- NOTIFICATIONS
-- ------------------------------------------------------------
DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    user_id             INT NOT NULL,
    title               VARCHAR(150) NOT NULL,
    message             VARCHAR(500) NOT NULL,
    type                ENUM('trip_assignment','delay','maintenance','payment','general') DEFAULT 'general',
    is_read             BOOLEAN DEFAULT FALSE,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
-- USEFUL INDEXES
-- ------------------------------------------------------------
CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_shipments_tracking ON shipments(tracking_number);
CREATE INDEX idx_trip_locations_trip ON trip_locations(trip_id, recorded_at);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);

-- ------------------------------------------------------------
-- SEED DATA (sample admin user - password: Admin@123, bcrypt-hashed)
-- ------------------------------------------------------------
INSERT INTO users (name, email, password, role, phone) VALUES
('System Admin', 'admin@tms.com', '$2b$10$Q9h7T1o1c8d3xk1o1c8d3uQ9h7T1o1c8d3xk1o1c8d3xk1o1c8d3u', 'admin', '0100000000');
-- NOTE: Replace the password hash by registering via the API (POST /api/auth/register),
-- which will correctly bcrypt-hash the password. This seed row is illustrative only.
