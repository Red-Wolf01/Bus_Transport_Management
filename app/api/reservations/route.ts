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
        res.passenger_name,
        res.passenger_email,
        res.passenger_phone,
        res.seat_number,
        res.status,
        res.price,
        res.booking_date,
        res.scanned_at,
        t.departure_time,
        t.arrival_time,
        r.origin,
        r.destination,
        b.bus_number,
        b.license_plate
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
  } catch (error: any) {
    console.error("[v0] Error fetching reservations:", error)
    return NextResponse.json({ error: "Failed to fetch reservations", details: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { trip_id, user_id, seat_number, price, passenger_name, passenger_email, passenger_phone } = body

    console.log("[v0] Creating reservation:", { trip_id, seat_number, passenger_name, passenger_email })

    if (!trip_id || !seat_number || !price || !passenger_name || !passenger_email) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    let actualUserId = user_id
    const userCheck = await query("SELECT id, role FROM users WHERE email = $1", [passenger_email])

    if (userCheck.rows.length > 0) {
      // User exists, use their ID
      actualUserId = userCheck.rows[0].id
      console.log("[v0] Found existing user for email:", passenger_email, "ID:", actualUserId)
    } else {
      // Guest booking - no user_id
      actualUserId = null
      console.log("[v0] Guest booking for:", passenger_email)
    }

    const seatCheck = await query(
      `SELECT id, status FROM reservations 
       WHERE trip_id = $1 AND seat_number = $2 AND status IN ('confirmed', 'pending', 'used')`,
      [trip_id, seat_number],
    )

    if (seatCheck.rows.length > 0) {
      console.log("[v0] Seat already reserved:", seatCheck.rows[0])
      return NextResponse.json({ error: "Seat already reserved" }, { status: 400 })
    }

    const tripCheck = await query("SELECT available_seats, status FROM trips WHERE id = $1", [trip_id])

    console.log("[v0] Trip check:", tripCheck.rows)

    if (tripCheck.rows.length === 0) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 })
    }

    if (tripCheck.rows[0].status !== "scheduled") {
      return NextResponse.json({ error: "Trip is not available for booking" }, { status: 400 })
    }

    if (tripCheck.rows[0].available_seats <= 0) {
      return NextResponse.json({ error: "No seats available" }, { status: 400 })
    }

    // Generate unique ticket code
    const ticketCode = generateTicketCode()

    console.log("[v0] Generated ticket code:", ticketCode)

    const phoneNumber = passenger_phone || passenger_email || "N/A"

    const result = await query(
      `INSERT INTO reservations (
        trip_id, user_id, seat_number, ticket_code, price, status,
        passenger_name, passenger_email, passenger_phone
      )
       VALUES ($1, $2, $3, $4, $5, 'confirmed', $6, $7, $8)
       RETURNING id, trip_id, user_id, seat_number, ticket_code, price, status, booking_date, passenger_name, passenger_email, passenger_phone`,
      [trip_id, actualUserId, seat_number, ticketCode, price, passenger_name, passenger_email, phoneNumber],
    )

    console.log("[v0] Reservation created:", result.rows[0])

    const updateResult = await query(
      "UPDATE trips SET available_seats = available_seats - 1 WHERE id = $1 RETURNING available_seats",
      [trip_id],
    )

    console.log("[v0] Updated available seats:", updateResult.rows[0].available_seats)

    return NextResponse.json({ reservation: result.rows[0] }, { status: 201 })
  } catch (error: any) {
    console.error("[v0] Error creating reservation:", error.message)
    console.error("[v0] Error stack:", error.stack)
    return NextResponse.json({ error: "Failed to create reservation", details: error.message }, { status: 500 })
  }
}
