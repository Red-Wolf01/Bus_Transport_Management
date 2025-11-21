// Helper script to generate bcrypt password hashes for seed data
// Run with: npx tsx scripts/generate-password-hash.ts

import bcrypt from "bcryptjs"

async function generateHash() {
  const password = "password123"
  const hash = await bcrypt.hash(password, 10)
  console.log("Password:", password)
  console.log("Bcrypt hash:", hash)
  console.log("\nCopy this hash to your seed data SQL file:")
  console.log(`'${hash}'`)
}

generateHash()
