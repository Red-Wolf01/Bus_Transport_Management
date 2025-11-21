# Login Information

## Demo Account Credentials

All demo accounts in the database use the same password: **password123**

### Admin Account
- **Email:** admin@bustn.com
- **Password:** password123
- **Access:** Full system administration

### Driver Account
- **Email:** driver@bustn.com
- **Password:** password123
- **Access:** Ticket scanning and verification

### Client Account
- **Email:** client@bustn.com
- **Password:** password123
- **Access:** Ticket booking and viewing

## Verify Database Connection

Run this command to test your PostgreSQL connection and verify passwords:

\`\`\`bash
npm run db:verify
\`\`\`

This will:
1. Test the PostgreSQL connection
2. List all users in the database
3. Verify which passwords work for each account
4. Show you the correct login credentials

## Troubleshooting

If login fails:

1. **Check database connection:**
   \`\`\`bash
   npm run db:verify
   \`\`\`

2. **Verify .env.local file exists** with correct values:
   \`\`\`
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=transport_user
   DB_PASSWORD=motdepasse123
   DB_NAME=transport_db
   JWT_SECRET=your-secret-key-here
   \`\`\`

3. **Reset the database:**
   \`\`\`bash
   npm run db:setup
   \`\`\`

4. **Check server console** for error messages when you attempt to login

## Common Issues

### "Invalid email or password"
- Password in database is bcrypt hashed
- All demo accounts use: **password123**
- NOT admin123, driver123, or client123

### "Database connection error"
- PostgreSQL credentials in .env.local don't match your database
- Run `npm run db:verify` to diagnose

### "Internal Server Error"
- Check server console for detailed error messages
- Database query might be failing due to schema mismatch
