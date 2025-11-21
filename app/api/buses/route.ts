import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
  try {
    const result = await query(`
      SELECT id, bus_number, license_plate, capacity, status
      FROM buses
      ORDER BY bus_number
    `)

    return NextResponse.json({ buses: result.rows })
  } catch (error) {
    console.error("[v0] Error fetching buses:", error)
    return NextResponse.json({ error: "Failed to fetch buses" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { bus_number, license_plate, capacity, status } = body

    if (!bus_number || !license_plate || !capacity) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = await query(
      `INSERT INTO buses (bus_number, license_plate, capacity, status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [bus_number, license_plate, capacity, status || "active"],
    )

    return NextResponse.json({ bus: result.rows[0] }, { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating bus:", error)
    return NextResponse.json({ error: "Failed to create bus" }, { status: 500 })
  }
}
