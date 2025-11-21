import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
  try {
    console.log("[v0] Fetching statistics...")

    // Get overview statistics
    const overviewResult = await query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'client') as total_users,
        (SELECT COUNT(*) FROM reservations WHERE status = 'confirmed') as total_bookings,
        (SELECT COALESCE(SUM(price), 0) FROM reservations WHERE status = 'confirmed') as total_revenue,
        (SELECT COUNT(*) FROM trips WHERE status = 'scheduled') as active_trips
    `)

    // Get bus statistics with better null handling
    const busStatsResult = await query(`
      SELECT 
        b.id as bus_id,
        b.bus_number,
        b.license_plate,
        COUNT(DISTINCT r.id) as total_bookings,
        COALESCE(SUM(r.price), 0) as total_revenue,
        0 as occupancy_rate
      FROM buses b
      LEFT JOIN trips t ON b.id = t.bus_id AND t.status = 'scheduled'
      LEFT JOIN reservations r ON t.id = r.trip_id AND r.status = 'confirmed'
      GROUP BY b.id, b.bus_number, b.license_plate, b.capacity
      ORDER BY total_bookings DESC
    `)

    // Get route statistics
    const routeStatsResult = await query(`
      SELECT 
        rt.id as route_id,
        rt.origin,
        rt.destination,
        COUNT(DISTINCT r.id) as total_bookings,
        COALESCE(SUM(r.price), 0) as total_revenue
      FROM routes rt
      LEFT JOIN trips t ON rt.id = t.route_id AND t.status = 'scheduled'
      LEFT JOIN reservations r ON t.id = r.trip_id AND r.status = 'confirmed'
      GROUP BY rt.id, rt.origin, rt.destination
      ORDER BY total_revenue DESC
    `)

    console.log("[v0] Statistics fetched successfully")

    return NextResponse.json({
      overview: overviewResult.rows[0] || { total_users: 0, total_bookings: 0, total_revenue: 0, active_trips: 0 },
      busStats: busStatsResult.rows || [],
      routeStats: routeStatsResult.rows || [],
    })
  } catch (error: any) {
    console.error("[v0] Error fetching statistics:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch statistics",
        details: error.message,
        overview: { total_users: 0, total_bookings: 0, total_revenue: 0, active_trips: 0 },
        busStats: [],
        routeStats: [],
      },
      { status: 500 },
    )
  }
}
