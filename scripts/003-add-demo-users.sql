-- Add demo admin user (password: admin123)
INSERT INTO users (email, password_hash, full_name, phone, role)
VALUES ('admin@busmanagement.com', '$2a$10$rqYvN8cXZF5.aGZ8FwZ6uOYYZJVXJXZJZJZJZJZJZJZJZJZJZJZJZ', 'Admin User', '+1234567890', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Add demo driver user (password: driver123)
INSERT INTO users (email, password_hash, full_name, phone, role)
VALUES ('driver@busmanagement.com', '$2a$10$rqYvN8cXZF5.aGZ8FwZ6uOYYZJVXJXZJZJZJZJZJZJZJZJZJZJZJZ', 'Driver User', '+1987654321', 'driver')
ON CONFLICT (email) DO NOTHING;

-- Note: In production, hash passwords properly with bcrypt
-- These are placeholder hashes for demonstration
