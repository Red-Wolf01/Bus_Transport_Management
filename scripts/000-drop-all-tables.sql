-- Drop all tables in correct order (respecting foreign key constraints)
-- Run this script first to clean the database

DROP TABLE IF EXISTS reservations CASCADE;
DROP TABLE IF EXISTS trips CASCADE;
DROP TABLE IF EXISTS routes CASCADE;
DROP TABLE IF EXISTS buses CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop indexes if they exist
DROP INDEX IF EXISTS idx_trips_departure;
DROP INDEX IF EXISTS idx_reservations_ticket_code;
DROP INDEX IF EXISTS idx_reservations_user;
DROP INDEX IF EXISTS idx_reservations_trip;
DROP INDEX IF EXISTS idx_users_email;

-- Confirmation message
SELECT 'All tables dropped successfully' AS status;
