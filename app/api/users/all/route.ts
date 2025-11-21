import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
  try {
    const result = await query(
      `SELECT id, email, full_name, phone, role, created_at 
       FROM users 
       ORDER BY created_at DESC`,
    )

    return NextResponse.json({ users: result.rows })
  } catch (error) {
    console.error("[v0] Error fetching all users:", error)
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("id")

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 })
    }

    // Don't allow deleting users with active reservations
    const reservationCheck = await query(
      "SELECT COUNT(*) as count FROM reservations WHERE user_id = $1 AND status IN ('confirmed', 'pending')",
      [userId],
    )

    if (Number.parseInt(reservationCheck.rows[0].count) > 0) {
      return NextResponse.json({ error: "Cannot delete user with active reservations" }, { status: 400 })
    }

    await query("DELETE FROM users WHERE id = $1", [userId])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error deleting user:", error)
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
  }
}
