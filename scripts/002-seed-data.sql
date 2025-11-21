-- Insert admin user (password: admin123)
INSERT INTO users (email, password_hash, full_name, phone, role)
VALUES ('admin@bustn.com', '$2a$10$rBV2kA.3ZNhHu4.zF7LBHeCqjW4Gu8X8kDg2LlhLjYx5f9K9Ks7he', 'System Admin', '+216 12 345 678', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert driver user (bcrypt hash for 'driver123')
INSERT INTO users (email, password_hash, full_name, phone, role)
VALUES ('driver@bustn.com', '$2a$10$rBV2kA.3ZNhHu4.zF7LBHeCqjW4Gu8X8kDg2LlhLjYx5f9K9Ks7he', 'Demo Driver', '+216 98 765 432', 'driver')
ON CONFLICT (email) DO NOTHING;

-- Insert client user (bcrypt hash for 'client123')
INSERT INTO users (email, password_hash, full_name, phone, role)
VALUES ('client@bustn.com', '$2a$10$rBV2kA.3ZNhHu4.zF7LBHeCqjW4Gu8X8kDg2LlhLjYx5f9K9Ks7he', 'Demo Client', '+216 55 123 456', 'client')
ON CONFLICT (email) DO NOTHING;

-- Insert sample buses
INSERT INTO buses (bus_number, license_plate, capacity, status)
VALUES 
  ('BUS-001', 'TUN-1234', 45, 'active'),
  ('BUS-002', 'TUN-5678', 50, 'active'),
  ('BUS-003', 'TUN-9012', 40, 'active'),
  ('BUS-004', 'TUN-3456', 45, 'maintenance'),
  ('BUS-005', 'TUN-7890', 50, 'active')
ON CONFLICT (bus_number) DO NOTHING;

-- Updated routes to Tunisian cities
-- Insert Tunisian routes
INSERT INTO routes (origin, destination, distance_km, duration_minutes, price)
VALUES 
  ('Tunis', 'Bizerte', 65, 75, 8.50),
  ('Tunis', 'Beja', 105, 90, 12.00),
  ('Tunis', 'Jendouba', 180, 150, 18.00),
  ('Tunis', 'Tabarka', 220, 180, 22.00),
  ('Bizerte', 'Beja', 85, 90, 10.00),
  ('Beja', 'Jendouba', 95, 80, 11.00),
  ('Jendouba', 'Kef', 78, 70, 9.50),
  ('Bizerte', 'Tunis', 65, 75, 8.50),
  ('Beja', 'Tunis', 105, 90, 12.00),
  ('Jendouba', 'Tunis', 180, 150, 18.00),
  ('Tabarka', 'Tunis', 220, 180, 22.00),
  ('Beja', 'Bizerte', 85, 90, 10.00),
  ('Jendouba', 'Beja', 95, 80, 11.00),
  ('Kef', 'Jendouba', 78, 70, 9.50)
ON CONFLICT DO NOTHING;

-- Insert sample trips (upcoming trips for Tunisian routes)
INSERT INTO trips (route_id, bus_id, driver_id, departure_time, arrival_time, available_seats, status)
VALUES 
  (1, 1, NULL, CURRENT_TIMESTAMP + INTERVAL '2 days', CURRENT_TIMESTAMP + INTERVAL '2 days 75 minutes', 45, 'scheduled'),
  (2, 2, NULL, CURRENT_TIMESTAMP + INTERVAL '1 day', CURRENT_TIMESTAMP + INTERVAL '1 day 90 minutes', 50, 'scheduled'),
  (3, 3, NULL, CURRENT_TIMESTAMP + INTERVAL '3 days', CURRENT_TIMESTAMP + INTERVAL '3 days 150 minutes', 40, 'scheduled'),
  (4, 1, NULL, CURRENT_TIMESTAMP + INTERVAL '4 days', CURRENT_TIMESTAMP + INTERVAL '4 days 180 minutes', 45, 'scheduled'),
  (5, 2, NULL, CURRENT_TIMESTAMP + INTERVAL '2 days', CURRENT_TIMESTAMP + INTERVAL '2 days 90 minutes', 50, 'scheduled'),
  (6, 3, NULL, CURRENT_TIMESTAMP + INTERVAL '1 day', CURRENT_TIMESTAMP + INTERVAL '1 day 80 minutes', 40, 'scheduled'),
  (7, 5, NULL, CURRENT_TIMESTAMP + INTERVAL '3 days', CURRENT_TIMESTAMP + INTERVAL '3 days 70 minutes', 50, 'scheduled'),
  (8, 1, NULL, CURRENT_TIMESTAMP + INTERVAL '2 days 6 hours', CURRENT_TIMESTAMP + INTERVAL '2 days 7 hours 15 minutes', 45, 'scheduled'),
  (9, 2, NULL, CURRENT_TIMESTAMP + INTERVAL '1 day 8 hours', CURRENT_TIMESTAMP + INTERVAL '1 day 9 hours 30 minutes', 50, 'scheduled'),
  (10, 3, NULL, CURRENT_TIMESTAMP + INTERVAL '3 days 10 hours', CURRENT_TIMESTAMP + INTERVAL '3 days 12 hours 30 minutes', 40, 'scheduled')
ON CONFLICT DO NOTHING;
