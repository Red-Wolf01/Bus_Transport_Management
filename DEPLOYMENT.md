# Bus Management System - Deployment Guide

## Prerequisites

- Windows Server with Node.js 18+ installed
- Linux Ubuntu VM with PostgreSQL 12+ installed
- NAT Port Forwarding configured from Windows to Linux VM port 5432

## Step 1: Database Setup (Linux Ubuntu VM)

### 1.1 Install PostgreSQL (if not already installed)
\`\`\`bash
sudo apt update
sudo apt install postgresql postgresql-contrib
\`\`\`

### 1.2 Configure PostgreSQL for Remote Connections

Edit PostgreSQL configuration:
\`\`\`bash
sudo nano /etc/postgresql/14/main/postgresql.conf
\`\`\`

Change this line:
\`\`\`
listen_addresses = '*'
\`\`\`

Edit pg_hba.conf:
\`\`\`bash
sudo nano /etc/postgresql/14/main/pg_hba.conf
\`\`\`

Add this line at the end:
\`\`\`
host    all             all             0.0.0.0/0               md5
\`\`\`

Restart PostgreSQL:
\`\`\`bash
sudo systemctl restart postgresql
\`\`\`

### 1.3 Create Database and User

\`\`\`bash
sudo -u postgres psql
\`\`\`

In PostgreSQL shell:
\`\`\`sql
CREATE DATABASE bus_management;
CREATE USER your_username WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE bus_management TO your_username;
\q
\`\`\`

### 1.4 Run Database Schema Scripts

\`\`\`bash
psql -U your_username -d bus_management -f scripts/001-create-tables.sql
psql -U your_username -d bus_management -f scripts/002-seed-data.sql
psql -U your_username -d bus_management -f scripts/003-add-demo-users.sql
\`\`\`

## Step 2: Windows Server Setup

### 2.1 Clone/Download the Project

Download the project files to your Windows server, for example:
\`\`\`
C:\bus-management-system\
\`\`\`

### 2.2 Install Dependencies

Open PowerShell or Command Prompt:
\`\`\`bash
cd C:\bus-management-system
npm install
\`\`\`

### 2.3 Configure Environment Variables

Create a `.env.local` file in the project root:
\`\`\`env
# Database Configuration (Linux VM)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bus_management
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Node Environment
NODE_ENV=production
\`\`\`

**Important:** If using NAT port forwarding, set `DB_HOST=localhost`. Otherwise, use the Linux VM's IP address.

### 2.4 Build the Application

\`\`\`bash
npm run build
\`\`\`

### 2.5 Start the Application

For testing:
\`\`\`bash
npm run start
\`\`\`

For production with PM2 (recommended):
\`\`\`bash
npm install -g pm2
pm2 start npm --name "bus-management" -- start
pm2 save
pm2 startup
\`\`\`

## Step 3: Network Configuration

### 3.1 NAT Port Forwarding (if using VirtualBox/VMware)

Configure port forwarding in your VM settings:
- Host Port: 5432
- Guest Port: 5432
- Protocol: TCP

### 3.2 Firewall Configuration

**On Linux VM:**
\`\`\`bash
sudo ufw allow 5432/tcp
\`\`\`

**On Windows Server:**
Allow Node.js through Windows Firewall for port 3000 (or your chosen port)

## Step 4: Verify Connection

### 4.1 Test Database Connection

Create a test script `test-db.js`:
\`\`\`javascript
const { Pool } = require('pg')

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'bus_management',
  user: 'your_username',
  password: 'your_password',
})

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Connection error:', err)
  } else {
    console.log('Connected successfully:', res.rows[0])
  }
  pool.end()
})
\`\`\`

Run it:
\`\`\`bash
node test-db.js
\`\`\`

### 4.2 Access the Application

Open your browser:
\`\`\`
http://localhost:3000
\`\`\`

Or use your Windows server's IP address:
\`\`\`
http://your-windows-ip:3000
\`\`\`

## Default Login Credentials

- **Admin:** admin@bustn.com / admin123
- **Driver:** driver@bustn.com / driver123

## Troubleshooting

### Issue: "Connection refused" error

**Solution:**
1. Check if PostgreSQL is running: `sudo systemctl status postgresql`
2. Verify port forwarding is configured correctly
3. Check firewall settings on both Windows and Linux
4. Test direct connection: `psql -h localhost -p 5432 -U your_username -d bus_management`

### Issue: "Password authentication failed"

**Solution:**
1. Verify credentials in `.env.local` match PostgreSQL user
2. Check pg_hba.conf has `md5` authentication method
3. Reset PostgreSQL user password if needed

### Issue: Application crashes on startup

**Solution:**
1. Check Node.js version: `node --version` (should be 18+)
2. Verify all environment variables are set correctly
3. Check logs: `pm2 logs bus-management` (if using PM2)

## Production Recommendations

1. **Use HTTPS:** Configure nginx or IIS as reverse proxy with SSL
2. **Backup Database:** Set up automated PostgreSQL backups
3. **Monitor Application:** Use PM2 or similar process manager
4. **Secure Environment Variables:** Never commit `.env.local` to git
5. **Update Dependencies:** Regularly update npm packages for security patches

## Performance Optimization

1. **Database Indexes:** Already included in schema scripts
2. **Connection Pooling:** Configured with max 20 connections
3. **PM2 Cluster Mode:** For multiple CPU cores
   \`\`\`bash
   pm2 start npm --name "bus-management" -i max -- start
   \`\`\`

## Support

For issues or questions, refer to:
- PostgreSQL Documentation: https://www.postgresql.org/docs/
- Next.js Documentation: https://nextjs.org/docs
- Node.js Documentation: https://nodejs.org/docs/
