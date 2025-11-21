import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { generateTicketCode } from "@/lib/ticket-utils"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get("userId")

    let queryText = `
      SELECT 
        res.id,
        res.ticket_code,
        res.seat_number,
        res.status,
        res.price,
        res.booking_date,
        t.departure_time,
        t.arrival_time,
        r.origin,
        r.destination,
        b.bus_number
      FROM reservations res
      JOIN trips t ON res.trip_id = t.id
      JOIN routes r ON t.route_id = r.id
      JOIN buses b ON t.bus_id = b.id
    `

    const params: any[] = []

    if (userId) {
      queryText += ` WHERE res.user_id = $1`
      params.push(userId)
    }

    queryText += ` ORDER BY res.booking_date DESC`

    const result = await query(queryText, params)

    return NextResponse.json({ reservations: result.rows })
  } catch (error) {
    console.error("[v0] Error fetching reservations:", error)
    return NextResponse.json({ error: "Failed to fetch reservations" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { trip_id, user_id, seat_number, price } = body

    if (!trip_id || !user_id || !seat_number || !price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if seat is available
    const seatCheck = await query(
      `SELECT id FROM reservations 
       WHERE trip_id = $1 AND seat_number = $2 AND status != 'cancelled'`,
      [trip_id, seat_number],
    )

    if (seatCheck.rows.length > 0) {
      return NextResponse.json({ error: "Seat already reserved" }, { status: 400 })
    }

    // Check available seats
    const tripCheck = await query("SELECT available_seats FROM trips WHERE id = $1", [trip_id])

    if (tripCheck.rows.length === 0 || tripCheck.rows[0].available_seats <= 0) {
      return NextResponse.json({ error: "No seats available" }, { status: 400 })
    }

    // Generate unique ticket code
    const ticketCode = generateTicketCode()

    // Create reservation
    const result = await query(
      `INSERT INTO reservations (trip_id, user_id, seat_number, ticket_code, price, status)
       VALUES ($1, $2, $3, $4, $5, 'confirmed')
       RETURNING *`,
      [trip_id, user_id, seat_number, ticketCode, price],
    )

    // Update available seats
    await query("UPDATE trips SET available_seats = available_seats - 1 WHERE id = $1", [trip_id])

    return NextResponse.json({ reservation: result.rows[0] }, { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating reservation:", error)
    return NextResponse.json({ error: "Failed to create reservation" }, { status: 500 })
  }
}
