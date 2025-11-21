import { Pool } from "pg"
import * as fs from "fs"
import * as path from "path"

// Database configuration from environment variables
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number.parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME || "transport_db",
  user: process.env.DB_USER || "transport_user",
  password: process.env.DB_PASSWORD || "motdepasse123",
})

// Function to execute SQL file
async function executeSQLFile(filename: string): Promise<void> {
  const filePath = path.join(__dirname, filename)
  console.log(`\n${"=".repeat(60)}`)
  console.log(`Executing: ${filename}`)
  console.log("=".repeat(60))

  try {
    const sql = fs.readFileSync(filePath, "utf8")
    const result = await pool.query(sql)

    console.log("✓ Script executed successfully")

    // Display any SELECT results (like confirmation messages)
    if (Array.isArray(result)) {
      result.forEach((res, index) => {
        if (res.rows && res.rows.length > 0) {
          console.log(`\nResult ${index + 1}:`)
          console.table(res.rows)
        }
      })
    } else if (result.rows && result.rows.length > 0) {
      console.log("\nResults:")
      console.table(result.rows)
    }
  } catch (error: any) {
    console.error(`✗ Error executing ${filename}:`)
    console.error(error.message)
    throw error
  }
}

// Function to verify database setup
async function verifySetup(): Promise<void> {
  console.log(`\n${"=".repeat(60)}`)
  console.log("Verifying Database Setup")
  console.log("=".repeat(60))

  try {
    // Check tables exist
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `)

    console.log("\n✓ Tables in database:")
    console.table(tablesResult.rows)

    // Check counts
    const counts = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM buses) as buses,
        (SELECT COUNT(*) FROM routes) as routes,
        (SELECT COUNT(*) FROM trips) as trips,
        (SELECT COUNT(*) FROM reservations) as reservations;
    `)

    console.log("\n✓ Record counts:")
    console.table(counts.rows)

    // Verify demo users
    const users = await pool.query(`
      SELECT id, email, full_name, role 
      FROM users 
      ORDER BY role, id;
    `)

    console.log("\n✓ Demo users:")
    console.table(users.rows)
    console.log("\nDemo password for all accounts: password123")
  } catch (error: any) {
    console.error("✗ Error verifying setup:")
    console.error(error.message)
    throw error
  }
}

// Main execution
async function main() {
  console.log("╔" + "═".repeat(58) + "╗")
  console.log("║  Tunisia Bus Management System - Database Setup         ║")
  console.log("╚" + "═".repeat(58) + "╝")
  console.log("\nDatabase Configuration:")
  console.log(`  Host: ${process.env.DB_HOST || "localhost"}`)
  console.log(`  Port: ${process.env.DB_PORT || "5432"}`)
  console.log(`  Database: ${process.env.DB_NAME || "transport_db"}`)
  console.log(`  User: ${process.env.DB_USER || "transport_user"}`)

  try {
    // Test connection
    console.log("\n→ Testing database connection...")
    await pool.query("SELECT NOW()")
    console.log("✓ Database connection successful\n")

    // Execute scripts in order
    await executeSQLFile("000-drop-all-tables.sql")
    await executeSQLFile("001-create-tables.sql")
    await executeSQLFile("002-seed-data.sql")

    // Verify setup
    await verifySetup()

    console.log("\n" + "═".repeat(60))
    console.log("✓ Database setup completed successfully!")
    console.log("═".repeat(60))
    console.log("\nYou can now start your application with: npm run dev\n")
  } catch (error: any) {
    console.error("\n" + "═".repeat(60))
    console.error("✗ Database setup failed")
    console.error("═".repeat(60))
    console.error("\nError details:", error.message)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

main()
