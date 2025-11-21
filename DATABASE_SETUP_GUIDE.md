# Database Setup Guide - Tunisian Bus Management System

## Prerequisites

- PostgreSQL 12+ installed on your Linux Ubuntu VM
- Access to PostgreSQL command line (psql)
- Database credentials:
  - User: `transport_user`
  - Password: `motdepasse123`
  - Database: `transport_db`
  - Port: `5432`

## Step 1: Connect to PostgreSQL

\`\`\`bash
# SSH into your Linux VM
ssh user@your-vm-ip

# Connect to PostgreSQL as postgres user
sudo -u postgres psql
\`\`\`

## Step 2: Create Database and User (if not already created)

\`\`\`sql
-- Create user
CREATE USER transport_user WITH PASSWORD 'motdepasse123';

-- Create database
CREATE DATABASE transport_db OWNER transport_user;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE transport_db TO transport_user;

-- Exit
\q
\`\`\`

## Step 3: Run Setup Scripts

\`\`\`bash
# Connect to the database as transport_user
psql -U transport_user -d transport_db -h localhost

# Or if connecting from Windows via NAT port forwarding:
psql -U transport_user -d transport_db -h localhost -p 5432
\`\`\`

### Option A: Run scripts from psql prompt

\`\`\`sql
-- Step 1: Drop all existing tables (CLEAN START)
\i /path/to/scripts/000-drop-all-tables.sql

-- Step 2: Create fresh tables
\i /path/to/scripts/001-create-tables.sql

-- Step 3: Insert seed data
\i /path/to/scripts/002-seed-data.sql
\`\`\`

### Option B: Run scripts from command line

\`\`\`bash
# Clean database
psql -U transport_user -d transport_db -h localhost -f scripts/000-drop-all-tables.sql

# Create tables
psql -U transport_user -d transport_db -h localhost -f scripts/001-create-tables.sql

# Seed data
psql -U transport_user -d transport_db -h localhost -f scripts/002-seed-data.sql
\`\`\`

## Step 4: Verify Setup

\`\`\`sql
-- Check tables
\dt

-- Check user count
SELECT COUNT(*) FROM users;

-- Check routes
SELECT * FROM routes LIMIT 5;

-- Check upcoming trips
SELECT 
  t.id,
  r.origin,
  r.destination,
  t.departure_time,
  t.available_seats,
  b.bus_number
FROM trips t
JOIN routes r ON t.route_id = r.id
JOIN buses b ON t.bus_id = b.id
ORDER BY t.departure_time
LIMIT 10;
\`\`\`

## Demo Accounts

After running the seed script, you'll have these accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@bustn.com | password123 | admin |
| driver@bustn.com | password123 | driver |
| client@bustn.com | password123 | client |

## Troubleshooting

### Connection Refused

\`\`\`bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL
sudo systemctl start postgresql

# Enable on boot
sudo systemctl enable postgresql
\`\`\`

### Permission Denied

\`\`\`bash
# Edit PostgreSQL config to allow connections
sudo nano /etc/postgresql/14/main/pg_hba.conf

# Add this line (replace with your IP range):
host    transport_db    transport_user    0.0.0.0/0    md5

# Restart PostgreSQL
sudo systemctl restart postgresql
\`\`\`

### Cannot connect from Windows

\`\`\`bash
# Edit postgresql.conf
sudo nano /etc/postgresql/14/main/postgresql.conf

# Change listen_addresses:
listen_addresses = '*'

# Restart PostgreSQL
sudo systemctl restart postgresql

# Check firewall
sudo ufw allow 5432
\`\`\`

## Windows Server .env.local Setup

Create a `.env.local` file in your project root:

\`\`\`env
DB_HOST=localhost
DB_PORT=5432
DB_USER=transport_user
DB_PASSWORD=motdepasse123
DB_NAME=transport_db
JWT_SECRET=your-super-secret-jwt-key-change-this
\`\`\`

## Test Connection from Windows

\`\`\`bash
# Install PostgreSQL client on Windows
# Then test connection:
psql -U transport_user -d transport_db -h localhost -p 5432

# Or use the API health check after starting the app:
curl http://localhost:3000/api/health
\`\`\`

## Need Help?

Common issues:
1. **500 errors**: Check database connection and logs
2. **No trips found**: Run seed script again
3. **Login fails**: Password is "password123" for all demo accounts
4. **Connection timeout**: Check NAT port forwarding and firewall settings
