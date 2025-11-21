import bcrypt from "bcryptjs"
import { Pool } from "pg"
import * as dotenv from "dotenv"

dotenv.config({ path: ".env.local" })

async function verifyLogin() {
  const pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number.parseInt(process.env.DB_PORT || "5432"),
    database: process.env.DB_NAME || "transport_db",
    user: process.env.DB_USER || "transport_user",
    password: process.env.DB_PASSWORD || "motdepasse123",
  })

  try {
    console.log("\n🔍 Testing PostgreSQL connection...")
    const testResult = await pool.query("SELECT NOW()")
    console.log("✅ Database connected successfully!")
    console.log("   Time:", testResult.rows[0].now)

    console.log("\n🔍 Fetching users from database...")
    const usersResult = await pool.query("SELECT id, email, full_name, role, password_hash FROM users ORDER BY id")

    if (usersResult.rows.length === 0) {
      console.log("❌ No users found in database!")
      console.log("   Run: npm run db:setup")
      return
    }

    console.log(`\n✅ Found ${usersResult.rows.length} users:\n`)

    for (const user of usersResult.rows) {
      console.log(`👤 ${user.full_name} (${user.role})`)
      console.log(`   Email: ${user.email}`)
      console.log(`   Password Hash: ${user.password_hash?.substring(0, 20)}...`)

      // Test password123
      const testPassword123 = await bcrypt.compare("password123", user.password_hash)
      console.log(`   ✓ password123: ${testPassword123 ? "✅ WORKS" : "❌ FAILS"}`)

      // Test admin123 for admin user
      if (user.email === "admin@bustn.com") {
        const testAdmin123 = await bcrypt.compare("admin123", user.password_hash)
        console.log(`   ✓ admin123: ${testAdmin123 ? "✅ WORKS" : "❌ FAILS"}`)
      }

      // Test driver123 for driver user
      if (user.email === "driver@bustn.com") {
        const testDriver123 = await bcrypt.compare("driver123", user.password_hash)
        console.log(`   ✓ driver123: ${testDriver123 ? "✅ WORKS" : "❌ FAILS"}`)
      }

      console.log()
    }

    console.log("\n📋 SUMMARY:")
    console.log("=".repeat(50))
    console.log("Based on the seed data, all demo accounts use:")
    console.log("   Password: password123")
    console.log("\nTo login as admin:")
    console.log("   Email: admin@bustn.com")
    console.log("   Password: password123")
    console.log("\nTo login as driver:")
    console.log("   Email: driver@bustn.com")
    console.log("   Password: password123")
    console.log("=".repeat(50))
  } catch (error: any) {
    console.error("\n❌ Error:", error.message)

    if (error.message?.includes("password authentication failed")) {
      console.error("\n🔧 SOLUTION: Check your .env.local file")
      console.error("   Make sure DB_USER and DB_PASSWORD match your PostgreSQL setup")
    } else if (error.code === "ECONNREFUSED") {
      console.error("\n🔧 SOLUTION: PostgreSQL is not running or not accessible")
      console.error("   Check your Linux VM and NAT port forwarding")
    }
  } finally {
    await pool.end()
  }
}

verifyLogin()
