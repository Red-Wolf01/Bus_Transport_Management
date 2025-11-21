import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { ticket_code, driver_id } = body

    console.log("[v0] Verifying ticket:", ticket_code)

    if (!ticket_code) {
      return NextResponse.json({ error: "Ticket code is required" }, { status: 400 })
    }

    const result = await query(
      `SELECT 
        res.id,
        res.ticket_code,
        res.seat_number,
        res.status,
        res.scanned_at,
        res.passenger_name,
        res.passenger_email,
        t.departure_time,
        t.arrival_time,
        r.origin,
        r.destination,
        b.bus_number
      FROM reservations res
      JOIN trips t ON res.trip_id = t.id
      JOIN routes r ON t.route_id = r.id
      JOIN buses b ON t.bus_id = b.id
      WHERE res.ticket_code = $1`,
      [ticket_code],
    )

    console.log("[v0] Verification result:", result.rows.length > 0 ? "Found" : "Not found")

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 })
    }

    const reservation = result.rows[0]

    if (reservation.status === "cancelled") {
      return NextResponse.json({ error: "Ticket has been cancelled", valid: false }, { status: 400 })
    }

    if (reservation.status === "used") {
      return NextResponse.json({
        error: "Ticket already used",
        valid: false,
        scanned_at: reservation.scanned_at,
      })
    }

    // Mark ticket as used if driver_id provided
    if (driver_id) {
      await query(
        `UPDATE reservations 
         SET status = 'used', scanned_at = NOW(), scanned_by = $1
         WHERE ticket_code = $2`,
        [driver_id, ticket_code],
      )
    }

    return NextResponse.json({
      valid: true,
      reservation: {
        ...reservation,
        status: driver_id ? "used" : reservation.status,
      },
    })
  } catch (error) {
    console.error("[v0] Error verifying ticket:", error)
    return NextResponse.json({ error: "Failed to verify ticket" }, { status: 500 })
  }
}
