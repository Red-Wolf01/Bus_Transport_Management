import bcrypt from "bcryptjs"

async function generateHashes() {
  console.log("\n🔐 Generating bcrypt password hashes...\n")

  const password = "password123"
  const saltRounds = 10

  console.log(`Password to hash: "${password}"`)
  console.log(`Salt rounds: ${saltRounds}\n`)

  // Generate 3 hashes (one for each user)
  for (let i = 1; i <= 3; i++) {
    const hash = await bcrypt.hash(password, saltRounds)
    console.log(`Hash ${i}: ${hash}`)

    // Verify it works
    const isValid = await bcrypt.compare(password, hash)
    console.log(`   ✓ Verification: ${isValid ? "✅ WORKS" : "❌ FAILS"}\n`)
  }

  console.log("📋 Copy these hashes to scripts/002-seed-data.sql")
  console.log("   Replace the existing password_hash values in the INSERT statement")
}

generateHashes()
