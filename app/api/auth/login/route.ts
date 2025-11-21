import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { createToken } from "@/lib/auth"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    console.log("[v0] Login attempt:", email)

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    // Get user
    const result = await query("SELECT id, email, password_hash, full_name, role FROM users WHERE email = $1", [email])

    console.log("[v0] User found:", result.rows.length > 0)

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    const user = result.rows[0]

    // In production with real PostgreSQL, use bcrypt
    let validPassword = false

    // Check if password_hash is a bcrypt hash (starts with $2a$ or $2b$)
    if (user.password_hash && user.password_hash.startsWith("$2")) {
      validPassword = await bcrypt.compare(password, user.password_hash)
    } else {
      // Simple comparison for mock data
      validPassword = password === user.password_hash || password === user.password
    }

    console.log("[v0] Password valid:", validPassword)

    if (!validPassword) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    // Create token
    const token = await createToken({
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    })

    // Set cookie
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    })

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    })

    return response
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
