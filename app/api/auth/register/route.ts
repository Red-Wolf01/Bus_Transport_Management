import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import bcrypt from "bcryptjs"
import { createToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, full_name, phone } = body

    console.log("[v0] Register attempt for:", email)

    if (!email || !password || !full_name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await query(`SELECT id FROM users WHERE email = $1`, [email])

    if (existingUser.rows.length > 0) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 })
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10)

    // Create user
    const result = await query(
      `INSERT INTO users (email, password_hash, full_name, phone, role)
       VALUES ($1, $2, $3, $4, 'client')
       RETURNING id, email, full_name, phone, role`,
      [email, password_hash, full_name, phone || null],
    )

    const user = result.rows[0]
    console.log("[v0] User created successfully:", user.id)

    // Generate token with same structure as login
    const token = await createToken({
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    })

    // Set cookie and return response
    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
        },
      },
      { status: 201 },
    )

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    })

    return response
  } catch (error: any) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json({ error: "Registration failed: " + error.message }, { status: 500 })
  }
}
