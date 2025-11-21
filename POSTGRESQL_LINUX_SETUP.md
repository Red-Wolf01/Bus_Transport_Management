# PostgreSQL Setup on Linux Ubuntu for Bus Management System

This guide will help you set up PostgreSQL on your Linux Ubuntu VM to work with the Bus Management application running on Windows via NAT port forwarding.

## Step 1: Install PostgreSQL on Ubuntu

\`\`\`bash
# Update package list
sudo apt update

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Check PostgreSQL is running
sudo systemctl status postgresql

# If not running, start it
sudo systemctl start postgresql
sudo systemctl enable postgresql
\`\`\`

## Step 2: Create Database and User

\`\`\`bash
# Switch to postgres user
sudo -u postgres psql

# Now you're in PostgreSQL shell, run these commands:
\`\`\`

\`\`\`sql
-- Create the database
CREATE DATABASE transport_db;

-- Create the user with password
CREATE USER transport_user WITH PASSWORD 'motdepasse123';

-- Grant all privileges on the database
GRANT ALL PRIVILEGES ON DATABASE transport_db TO transport_user;

-- Connect to the transport_db database
\c transport_db

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO transport_user;

-- Grant default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO transport_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO transport_user;

-- Exit PostgreSQL shell
\q
\`\`\`

## Step 3: Configure PostgreSQL for Remote Connections

### 3.1 Edit postgresql.conf

\`\`\`bash
# Find your PostgreSQL version
ls /etc/postgresql/

# Edit the configuration file (replace 14 with your version)
sudo nano /etc/postgresql/14/main/postgresql.conf
\`\`\`

Find and modify this line:
\`\`\`
# Change from:
#listen_addresses = 'localhost'

# To (allow all connections):
listen_addresses = '*'
\`\`\`

Save and exit (Ctrl+X, then Y, then Enter)

### 3.2 Edit pg_hba.conf

\`\`\`bash
# Edit the authentication file
sudo nano /etc/postgresql/14/main/pg_hba.conf
\`\`\`

Add this line at the end of the file:
\`\`\`
# Allow connections from your Windows machine
host    transport_db    transport_user    0.0.0.0/0    md5
\`\`\`

Or for better security, replace `0.0.0.0/0` with your Windows machine's IP:
\`\`\`
host    transport_db    transport_user    192.168.1.100/32    md5
\`\`\`

Save and exit (Ctrl+X, then Y, then Enter)

### 3.3 Configure Firewall

\`\`\`bash
# Allow PostgreSQL port through firewall
sudo ufw allow 5432/tcp

# Check firewall status
sudo ufw status
\`\`\`

### 3.4 Restart PostgreSQL

\`\`\`bash
sudo systemctl restart postgresql

# Verify it's running
sudo systemctl status postgresql
\`\`\`

## Step 4: Test Local Connection

\`\`\`bash
# Test connection as transport_user
psql -U transport_user -d transport_db -h localhost

# If prompted for password, enter: motdepasse123

# If successful, you should see the PostgreSQL prompt
# Exit with: \q
\`\`\`

## Step 5: NAT Port Forwarding Setup

### On Your Router/Network:

1. **Find your Linux VM's IP address:**
\`\`\`bash
ip addr show
# Look for inet address, something like 192.168.1.x
\`\`\`

2. **Configure NAT Port Forwarding:**
   - If your Windows and Linux are on the same local network, you don't need NAT - just use the Linux VM's IP directly
   - If using VirtualBox/VMware NAT:
     - Open VM settings → Network → Advanced → Port Forwarding
     - Add rule: Host Port: 5432 → Guest Port: 5432
     - Protocol: TCP

### On Windows (if using VM NAT):

Your `.env.local` should have:
\`\`\`env
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=transport_user
DB_PASSWORD=motdepasse123
DB_NAME=transport_db
JWT_SECRET=your-random-secret-key-here
\`\`\`

### On Windows (if same local network):

Your `.env.local` should have:
\`\`\`env
DB_HOST=192.168.1.x    # Replace with your Linux VM's actual IP
DB_PORT=5432
DB_USER=transport_user
DB_PASSWORD=motdepasse123
DB_NAME=transport_db
JWT_SECRET=your-random-secret-key-here
\`\`\`

## Step 6: Test Connection from Windows

Install PostgreSQL client on Windows or use Node.js to test:

\`\`\`bash
# On Windows with Node.js, create test.js:
\`\`\`

\`\`\`javascript
const { Pool } = require('pg');

const pool = new Pool({
  host: '127.0.0.1', // or your Linux VM IP
  port: 5432,
  user: 'transport_user',
  password: 'motdepasse123',
  database: 'transport_db'
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Connection error:', err);
  } else {
    console.log('Connection successful!');
    console.log('Server time:', res.rows[0]);
  }
  pool.end();
});
\`\`\`

Run: `node test.js`

## Step 7: Run Database Setup Scripts

Once connection works from Windows:

\`\`\`bash
# On Windows in your project directory
npm run db:setup
\`\`\`

This will create all tables and seed data.

## Troubleshooting

### Error: "connection refused"
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Check firewall: `sudo ufw status`
- Verify port 5432 is listening: `sudo netstat -plnt | grep 5432`

### Error: "password authentication failed"
- Verify user exists: `sudo -u postgres psql -c "\du"`
- Reset password:
\`\`\`sql
sudo -u postgres psql
ALTER USER transport_user WITH PASSWORD 'motdepasse123';
\q
\`\`\`

### Error: "no pg_hba.conf entry"
- Check pg_hba.conf includes the line for your Windows IP
- Restart PostgreSQL after changes: `sudo systemctl restart postgresql`

### Check PostgreSQL Logs
\`\`\`bash
sudo tail -f /var/log/postgresql/postgresql-14-main.log
\`\`\`

## Security Notes

⚠️ **For Production:**
- Change the default password `motdepasse123` to something stronger
- Use specific IP addresses in pg_hba.conf instead of `0.0.0.0/0`
- Consider using SSL/TLS for encrypted connections
- Keep PostgreSQL updated: `sudo apt update && sudo apt upgrade postgresql`

## Verification Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `transport_db` created
- [ ] User `transport_user` created with correct password
- [ ] `postgresql.conf` allows remote connections
- [ ] `pg_hba.conf` allows authentication from Windows
- [ ] Firewall allows port 5432
- [ ] NAT/Port forwarding configured (if needed)
- [ ] Connection test from Windows successful
- [ ] Database tables created with `npm run db:setup`
