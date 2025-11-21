-- Seed data for Tunisian Bus Management System

-- Insert demo users with bcrypt hashed passwords
-- Password for all demo accounts: password123
-- Generated with: bcrypt.hash('password123', 10)

INSERT INTO users (email, password_hash, full_name, phone, role)
VALUES 
  ('admin@bustn.com', '$2a$10$rBV2kA3ZNhHu4zF7LBHeCqjW4Gu8X8kDg2LlhLjYx5f9K9Ks7he', 'System Admin', '+216 12 345 678', 'admin'),
  ('driver@bustn.com', '$2a$10$rBV2kA3ZNhHu4zF7LBHeCqjW4Gu8X8kDg2LlhLjYx5f9K9Ks7he', 'Demo Driver', '+216 98 765 432', 'driver'),
  ('client@bustn.com', '$2a$10$rBV2kA3ZNhHu4zF7LBHeCqjW4Gu8X8kDg2LlhLjYx5f9K9Ks7he', 'Demo Client', '+216 55 123 456', 'client')
ON CONFLICT (email) DO NOTHING;

-- Insert sample buses
INSERT INTO buses (bus_number, license_plate, capacity, status)
VALUES 
  ('BUS-001', 'TUN-1234-01', 45, 'active'),
  ('BUS-002', 'TUN-5678-02', 50, 'active'),
  ('BUS-003', 'TUN-9012-03', 40, 'active'),
  ('BUS-004', 'TUN-3456-04', 45, 'maintenance'),
  ('BUS-005', 'TUN-7890-05', 50, 'active')
ON CONFLICT (bus_number) DO NOTHING;

-- Insert Tunisian routes (bidirectional)
INSERT INTO routes (origin, destination, distance_km, duration_minutes, base_price)
VALUES 
  -- Tunis routes
  ('Tunis', 'Bizerte', 65, 75, 8.50),
  ('Tunis', 'Beja', 105, 90, 12.00),
  ('Tunis', 'Jendouba', 180, 150, 18.00),
  ('Tunis', 'Tabarka', 220, 180, 22.00),
  -- Return routes
  ('Bizerte', 'Tunis', 65, 75, 8.50),
  ('Beja', 'Tunis', 105, 90, 12.00),
  ('Jendouba', 'Tunis', 180, 150, 18.00),
  ('Tabarka', 'Tunis', 220, 180, 22.00),
  -- Inter-city routes
  ('Bizerte', 'Beja', 85, 90, 10.00),
  ('Beja', 'Bizerte', 85, 90, 10.00),
  ('Beja', 'Jendouba', 95, 80, 11.00),
  ('Jendouba', 'Beja', 95, 80, 11.00),
  ('Jendouba', 'Kef', 78, 70, 9.50),
  ('Kef', 'Jendouba', 78, 70, 9.50)
ON CONFLICT DO NOTHING;

-- Insert sample trips for the next 7 days
INSERT INTO trips (route_id, bus_id, driver_id, departure_time, arrival_time, available_seats, status)
SELECT 
  r.id,
  ((r.id % 3) + 1),  -- Cycle through buses 1-3
  2,  -- Driver user ID
  CURRENT_TIMESTAMP + (d.day_offset || ' days')::INTERVAL + (r.id % 3 * 4 || ' hours')::INTERVAL,
  CURRENT_TIMESTAMP + (d.day_offset || ' days')::INTERVAL + (r.id % 3 * 4 || ' hours')::INTERVAL + (r.duration_minutes || ' minutes')::INTERVAL,
  b.capacity,
  'scheduled'
FROM routes r
CROSS JOIN (
  SELECT 1 as day_offset UNION ALL
  SELECT 2 UNION ALL
  SELECT 3 UNION ALL
  SELECT 4 UNION ALL
  SELECT 5 UNION ALL
  SELECT 6 UNION ALL
  SELECT 7
) d
JOIN buses b ON b.id = ((r.id % 3) + 1)
WHERE r.id <= 14  -- All 14 routes
ON CONFLICT DO NOTHING;

-- Confirmation message
SELECT 'Seed data inserted successfully' AS status;
SELECT COUNT(*) as user_count FROM users;
SELECT COUNT(*) as bus_count FROM buses;
SELECT COUNT(*) as route_count FROM routes;
SELECT COUNT(*) as trip_count FROM trips;
