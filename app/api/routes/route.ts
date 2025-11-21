import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
  try {
    const result = await query(`
      SELECT 
        r.id,
        r.origin,
        r.destination,
        r.distance_km,
        r.duration_minutes,
        r.base_price as price
      FROM routes r
      ORDER BY r.origin, r.destination
    `)

    return NextResponse.json({ routes: result.rows })
  } catch (error) {
    console.error("[v0] Error fetching routes:", error)
    return NextResponse.json({ error: "Failed to fetch routes" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { origin, destination, distance_km, duration_minutes, price } = body

    if (!origin || !destination || !price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = await query(
      `INSERT INTO routes (origin, destination, distance_km, duration_minutes, base_price)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [origin, destination, distance_km, duration_minutes, price],
    )

    return NextResponse.json({ route: result.rows[0] }, { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating route:", error)
    return NextResponse.json({ error: "Failed to create route" }, { status: 500 })
  }
}
