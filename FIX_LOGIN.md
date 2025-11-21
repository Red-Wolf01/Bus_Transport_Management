# Fix Login Issue - Step by Step

## Problem
The bcrypt password hashes in the database are invalid and don't match "password123".

## Solution

### Step 1: Generate Real Password Hashes
\`\`\`bash
npm run db:hash
\`\`\`

This will output 3 valid bcrypt hashes for "password123".

### Step 2: Update the Seed File
Copy the generated hashes from Step 1 and paste them into `scripts/002-seed-data.sql`, replacing the current hashes in the INSERT statement:

\`\`\`sql
INSERT INTO users (email, password_hash, full_name, phone, role)
VALUES 
  ('admin@bustn.com', 'PASTE_HASH_1_HERE', 'System Admin', '+216 12 345 678', 'admin'),
  ('driver@bustn.com', 'PASTE_HASH_2_HERE', 'Demo Driver', '+216 98 765 432', 'driver'),
  ('client@bustn.com', 'PASTE_HASH_3_HERE', 'Demo Client', '+216 55 123 456', 'client')
\`\`\`

### Step 3: Reset the Database
\`\`\`bash
npm run db:setup
\`\`\`

### Step 4: Verify Login Works
\`\`\`bash
npm run db:verify
\`\`\`

You should see ✅ WORKS next to "password123" for all users.

### Step 5: Test in the App
\`\`\`bash
npm run dev
\`\`\`

Login with:
- **Email:** admin@bustn.com
- **Password:** password123

## Why This Happened
The bcrypt hashes in the original seed file were fake/invalid strings that don't represent any actual password. Bcrypt hashes must be generated using the bcrypt.hash() function to be valid.

## Alternative: Direct Database Update
If you want to fix it immediately without recreating tables, run this SQL on your PostgreSQL database after generating hashes:

\`\`\`sql
-- First, run: npm run db:hash
-- Then copy the generated hashes and update:
UPDATE users SET password_hash = 'YOUR_GENERATED_HASH_1' WHERE email = 'admin@bustn.com';
UPDATE users SET password_hash = 'YOUR_GENERATED_HASH_2' WHERE email = 'driver@bustn.com';
UPDATE users SET password_hash = 'YOUR_GENERATED_HASH_3' WHERE email = 'client@bustn.com';
