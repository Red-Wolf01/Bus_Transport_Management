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

    const result = await query("SELECT * FROM users WHERE email = $1", [email])

    console.log("[v0] User query result:", result.rows.length, "rows")

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    const user = result.rows[0]
    let validPassword = false

    try {
      if (user.password_hash) {
        // Real database with hashed password
        validPassword = await bcrypt.compare(password, user.password_hash)
        console.log("[v0] Bcrypt password check:", validPassword)
      } else if (user.password) {
        // Mock data with plain text password
        validPassword = user.password === password
        console.log("[v0] Plain text password check:", validPassword)
      } else {
        console.log("[v0] No password field found on user")
        validPassword = false
      }
    } catch (bcryptError: any) {
      console.error("[v0] Password comparison error:", bcryptError.message)
      validPassword = false
    }

    console.log("[v0] Password validation:", validPassword)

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
  } catch (error: any) {
    console.error("[v0] Login error:", error)

    if (error.message?.includes("authentication failed") || error.message?.includes("password authentication")) {
      console.error("[v0] Database authentication failed - check PostgreSQL credentials")
      return NextResponse.json({ error: "Database connection error. Check server logs." }, { status: 503 })
    }

    return NextResponse.json({ error: error.message || "Login failed" }, { status: 500 })
  }
}
