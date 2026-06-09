-- USERS
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'ADMIN',
    oauth_provider VARCHAR(50),
    oauth_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- VEHICLES
CREATE TABLE vehicles (
    id BIGSERIAL PRIMARY KEY,
    registration_number VARCHAR(50) UNIQUE NOT NULL,
    driver_name VARCHAR(100) NOT NULL,
    max_weight_capacity DECIMAL(10,2) NOT NULL,
    current_load DECIMAL(10,2) DEFAULT 0.0,
    status VARCHAR(20) DEFAULT 'AVAILABLE',
    created_at TIMESTAMP DEFAULT NOW()
);

-- DELIVERY ORDERS
CREATE TABLE delivery_orders (
    id BIGSERIAL PRIMARY KEY,
    tracking_number VARCHAR(100) UNIQUE NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    pickup_location VARCHAR(255) NOT NULL,
    delivery_location VARCHAR(255) NOT NULL,
    weight DECIMAL(10,2) NOT NULL,
    distance_km DECIMAL(10,2) NOT NULL,
    base_fare DECIMAL(10,2) NOT NULL,
    priority VARCHAR(10) NOT NULL DEFAULT 'LOW',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    vehicle_id BIGINT REFERENCES vehicles(id),
    expected_delivery TIMESTAMP,
    actual_delivery TIMESTAMP,
    final_payout DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT NOW()
);