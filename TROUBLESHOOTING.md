# PostgreSQL Connection Troubleshooting Guide

## Error: "password authentication failed for user 'transport_user'"

This error means your Node.js app is successfully connecting to PostgreSQL, but the credentials are wrong.

### Solution Steps:

#### 1. Verify PostgreSQL User Exists

On your Linux Ubuntu VM, run:

\`\`\`bash
sudo -u postgres psql
\`\`\`

Then check if the user exists:

\`\`\`sql
\du
\`\`\`

You should see `transport_user` in the list. If not, create it:

\`\`\`sql
CREATE USER transport_user WITH PASSWORD 'motdepasse123';
\`\`\`

#### 2. Verify Database Exists

\`\`\`sql
\l
\`\`\`

You should see `transport_db`. If not, create it:

\`\`\`sql
CREATE DATABASE transport_db OWNER transport_user;
\`\`\`

#### 3. Grant Permissions

\`\`\`sql
GRANT ALL PRIVILEGES ON DATABASE transport_db TO transport_user;
\c transport_db
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO transport_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO transport_user;
\`\`\`

#### 4. Check Your .env.local File

On your Windows server, make sure `.env.local` has:

\`\`\`
DB_HOST=localhost
DB_PORT=5432
DB_USER=transport_user
DB_PASSWORD=motdepasse123
DB_NAME=transport_db
JWT_SECRET=your-secret-key-here
\`\`\`

#### 5. Verify pg_hba.conf Allows Password Authentication

On Linux, edit:

\`\`\`bash
sudo nano /etc/postgresql/*/main/pg_hba.conf
\`\`\`

Make sure you have this line (for local connections):

\`\`\`
host    transport_db    transport_user    0.0.0.0/0    md5
\`\`\`

Or for localhost only:

\`\`\`
host    transport_db    transport_user    127.0.0.1/32    md5
\`\`\`

Then restart PostgreSQL:

\`\`\`bash
sudo systemctl restart postgresql
\`\`\`

#### 6. Test Connection from Windows

On your Windows server, test the connection:

\`\`\`bash
npm run db:test
\`\`\`

Add this script to package.json:

\`\`\`json
"db:test": "node -e \"const {testConnection} = require('./lib/db'); testConnection().then(r => console.log(r))\""
\`\`\`

## Other Common Errors

### "ECONNREFUSED"

PostgreSQL is not running or not accessible from Windows.

**Fix:**
- Make sure PostgreSQL is running: `sudo systemctl status postgresql`
- Check NAT port forwarding is configured
- Verify firewall allows port 5432

### "database 'transport_db' does not exist"

Run the database setup script:

\`\`\`bash
npm run db:setup
\`\`\`

### Check Server Logs

Watch the Node.js console when starting the app. You should see:

\`\`\`
[v0] ✅ Database connected successfully at: [timestamp]
\`\`\`

If you see errors with detailed codes and messages, they will help diagnose the issue.
