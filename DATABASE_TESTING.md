# PostgreSQL Database Testing Guide

## Quick Test Commands

### 1. Test Database Connection

\`\`\`bash
# From your Linux Ubuntu VM
psql -U transport_user -d transport_db -h localhost -p 5432

# You should see:
# transport_db=>
\`\`\`

### 2. Verify Tables Were Created

\`\`\`sql
-- List all tables
\dt

-- Expected output:
-- buses, routes, trips, reservations, users
\`\`\`

### 3. Check Sample Data

\`\`\`sql
-- Check users
SELECT email, role FROM users;

-- Check buses
SELECT bus_number, capacity, status FROM buses;

-- Check routes
SELECT origin, destination, price FROM routes;

-- Check trips
SELECT id, departure_time, available_seats, status FROM trips;
\`\`\`

### 4. Test API Health Check

\`\`\`bash
# After starting the Next.js app
curl http://localhost:3000/api/health
\`\`\`

Expected response:
\`\`\`json
{
  "status": "healthy",
  "database": {
    "success": true,
    "time": "2025-01-22T10:30:00.000Z",
    "version": "PostgreSQL 14.x ..."
  }
}
\`\`\`

## Common Issues and Solutions

### Issue: Connection Refused

**Check 1:** PostgreSQL is running
\`\`\`bash
sudo systemctl status postgresql
\`\`\`

**Check 2:** PostgreSQL listening on correct port
\`\`\`bash
sudo netstat -plnt | grep 5432
\`\`\`

**Check 3:** PostgreSQL allows connections
Edit `/etc/postgresql/14/main/postgresql.conf`:
\`\`\`
listen_addresses = '*'  # or 'localhost' for NAT forwarding
\`\`\`

Edit `/etc/postgresql/14/main/pg_hba.conf`:
\`\`\`
# Add this line
host    transport_db    transport_user    0.0.0.0/0    md5
\`\`\`

Restart PostgreSQL:
\`\`\`bash
sudo systemctl restart postgresql
\`\`\`

### Issue: Authentication Failed

Recreate the user:
\`\`\`sql
DROP USER IF EXISTS transport_user;
CREATE USER transport_user WITH PASSWORD 'motdepasse123';
GRANT ALL PRIVILEGES ON DATABASE transport_db TO transport_user;
\c transport_db
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO transport_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO transport_user;
\`\`\`

### Issue: NAT Port Forwarding Not Working

**Windows Command Prompt (Run as Administrator):**
\`\`\`cmd
netsh interface portproxy add v4tov4 listenport=5432 listenaddress=0.0.0.0 connectport=5432 connectaddress=<LINUX_VM_IP>
\`\`\`

Check it's working:
\`\`\`cmd
netsh interface portproxy show all
\`\`\`

## Environment Variables

Create `.env.local` in your Windows server:
\`\`\`
DB_HOST=localhost
DB_PORT=5432
DB_USER=transport_user
DB_PASSWORD=motdepasse123
DB_NAME=transport_db
JWT_SECRET=your-secret-key-change-this
\`\`\`

## Running SQL Scripts

\`\`\`bash
# On Linux VM
psql -U transport_user -d transport_db -f scripts/001-create-tables.sql
psql -U transport_user -d transport_db -f scripts/002-seed-data.sql
\`\`\`

## Demo Credentials

- Admin: `admin@bustn.com` / `admin123`
- Driver: `driver@bustn.com` / `driver123`
- Client: `client@bustn.com` / `client123`
