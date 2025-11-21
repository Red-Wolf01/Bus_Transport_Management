# Environment Variables Setup

For the application to connect to your PostgreSQL database on Linux Ubuntu VM, you need to set these environment variables:

## Required Variables:

\`\`\`bash
DB_HOST=localhost       # Or your Linux VM IP address (e.g., 192.168.1.100)
DB_PORT=5432
DB_USER=transport_user
DB_PASSWORD=motdepasse123
DB_NAME=transport_db
JWT_SECRET=your-secret-key-here-change-this-in-production
\`\`\`

## Setting Up DB_HOST:

**Option 1: NAT Port Forwarding (DB_HOST=localhost)**
- If you've set up NAT port forwarding from your Linux VM to your Windows machine
- The Windows app connects to localhost:5432 which forwards to the Linux VM

**Option 2: Direct IP Connection (DB_HOST=192.168.x.x)**
- Use the actual IP address of your Linux VM
- Example: DB_HOST=192.168.1.100
- Make sure PostgreSQL on Linux allows remote connections

## For Vercel Deployment:

Add these same variables in your Vercel project:
1. Go to Project Settings → Environment Variables
2. Add each variable with its value
3. Note: DB_HOST must be a publicly accessible address for Vercel to connect

## Testing Connection:

After setting variables, the app will automatically connect to your PostgreSQL database on startup.
Check the logs for any connection errors.
