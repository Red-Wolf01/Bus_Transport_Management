# Tunisia Bus Management System - Quick Start Guide

## Prerequisites

1. **PostgreSQL Database** running on your Linux Ubuntu VM
2. **Node.js 18+** installed on your Windows server
3. **Environment variables** configured

## Step 1: Configure Environment Variables

Create a `.env.local` file in the project root:

\`\`\`env
DB_HOST=localhost
DB_PORT=5432
DB_USER=transport_user
DB_PASSWORD=motdepasse123
DB_NAME=transport_db
JWT_SECRET=your-random-secret-key-change-this
\`\`\`

**DB_HOST Options:**
- `localhost` - If PostgreSQL is on the same machine
- `127.0.0.1` - If using NAT port forwarding from Linux VM
- `192.168.x.x` - Your Linux VM's IP address on local network

## Step 2: Install Dependencies

\`\`\`bash
npm install
\`\`\`

## Step 3: Setup Database

This command will:
- Drop all existing tables (clean slate)
- Create fresh tables with proper schema
- Seed with Tunisian routes and demo data

\`\`\`bash
npm run db:setup
\`\`\`

Expected output:
\`\`\`
✓ Database connection successful
✓ Script executed successfully (drop tables)
✓ Script executed successfully (create tables)
✓ Script executed successfully (seed data)
✓ Database setup completed successfully!
\`\`\`

## Step 4: Verify Database

The setup script will show:
- All created tables
- Record counts for each table
- Demo user accounts

**Demo Accounts:**
- Admin: `admin@bustn.com` / `password123`
- Driver: `driver@bustn.com` / `password123`
- Client: `client@bustn.com` / `password123`

## Step 5: Start the Application

\`\`\`bash
npm run dev
\`\`\`

The application will be available at: `http://localhost:3000`

## Troubleshooting

### Connection Refused
- Check if PostgreSQL is running: `sudo systemctl status postgresql`
- Verify NAT port forwarding is configured correctly
- Test connection: `psql -h localhost -p 5432 -U transport_user -d transport_db`

### Authentication Failed
- Verify credentials in `.env.local` match PostgreSQL user
- Check PostgreSQL pg_hba.conf allows password authentication

### Tables Already Exist
- The setup script automatically drops existing tables
- Or manually drop: `DROP TABLE IF EXISTS reservations, trips, routes, buses, users CASCADE;`

### Permission Denied
- Ensure the PostgreSQL user has proper permissions:
\`\`\`sql
GRANT ALL PRIVILEGES ON DATABASE transport_db TO transport_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO transport_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO transport_user;
\`\`\`

## Testing the System

1. **Homepage**: Search for trips between Tunisian cities
2. **Login**: Use demo accounts to access different roles
3. **Admin Panel**: `/admin` - Manage buses, routes, trips, reservations
4. **Driver Portal**: `/driver` - Scan and verify tickets
5. **My Tickets**: `/my-tickets` - View booked tickets (after login)

## Database Schema

The system uses 5 main tables:
- `users` - User accounts (admin, driver, client)
- `buses` - Bus fleet information
- `routes` - Routes between Tunisian cities
- `trips` - Scheduled trips with specific buses and times
- `reservations` - Ticket bookings with QR codes

## Next Steps

- Customize routes in `002-seed-data.sql`
- Add more buses and schedules
- Configure email notifications
- Set up production deployment
