import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const origin = searchParams.get("origin")
    const destination = searchParams.get("destination")
    const date = searchParams.get("date")

    console.log("[v0] Trips search params:", { origin, destination, date })

    let queryText = `
      SELECT 
        t.id,
        t.departure_time,
        t.arrival_time,
        t.available_seats,
        t.status,
        r.origin,
        r.destination,
        r.base_price as price,
        r.duration_minutes,
        b.bus_number,
        b.license_plate,
        b.capacity
      FROM trips t
      JOIN routes r ON t.route_id = r.id
      JOIN buses b ON t.bus_id = b.id
      WHERE t.status = 'scheduled'
        AND t.departure_time > NOW()
    `

    const params: any[] = []
    let paramIndex = 1

    if (origin) {
      queryText += ` AND r.origin ILIKE $${paramIndex}`
      params.push(`%${origin}%`)
      paramIndex++
    }

    if (destination) {
      queryText += ` AND r.destination ILIKE $${paramIndex}`
      params.push(`%${destination}%`)
      paramIndex++
    }

    if (date) {
      queryText += ` AND DATE(t.departure_time) = $${paramIndex}`
      params.push(date)
      paramIndex++
    }

    queryText += ` ORDER BY t.departure_time ASC`

    console.log("[v0] Executing query:", queryText)
    console.log("[v0] Query params:", params)

    const result = await query(queryText, params)

    console.log("[v0] Found trips:", result.rows.length)

    const formattedTrips = result.rows.map((row) => ({
      id: row.id,
      departure_time: row.departure_time,
      arrival_time: row.arrival_time,
      price: Number.parseFloat(row.price),
      available_seats: row.available_seats,
      route: {
        origin: row.origin,
        destination: row.destination,
      },
      bus: {
        license_plate: row.license_plate || row.bus_number,
      },
    }))

    return NextResponse.json({ trips: formattedTrips })
  } catch (error: any) {
    console.error("[v0] Error fetching trips:", error)
    return NextResponse.json({ error: "Failed to fetch trips", details: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { route_id, bus_id, driver_id, departure_time, arrival_time } = body

    if (!route_id || !bus_id || !departure_time || !arrival_time) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get bus capacity
    const busResult = await query("SELECT capacity FROM buses WHERE id = $1", [bus_id])

    if (busResult.rows.length === 0) {
      return NextResponse.json({ error: "Bus not found" }, { status: 404 })
    }

    const capacity = busResult.rows[0].capacity

    const result = await query(
      `INSERT INTO trips (route_id, bus_id, driver_id, departure_time, arrival_time, available_seats, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'scheduled')
       RETURNING *`,
      [route_id, bus_id, driver_id, departure_time, arrival_time, capacity],
    )

    return NextResponse.json({ trip: result.rows[0] }, { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating trip:", error)
    return NextResponse.json({ error: "Failed to create trip" }, { status: 500 })
  }
}
