import { Pool } from "pg"

let pool: Pool | null = null
let useMockData = false

const mockUsers = [
  {
    id: 1,
    email: "admin@bustn.com",
    password: "admin123",
    full_name: "Admin User",
    role: "admin",
    phone: "+216 12 345 678",
  },
  {
    id: 2,
    email: "driver@bustn.com",
    password: "driver123",
    full_name: "Driver User",
    role: "driver",
    phone: "+216 12 345 679",
  },
  {
    id: 3,
    email: "client@bustn.com",
    password: "client123",
    full_name: "Client User",
    role: "client",
    phone: "+216 12 345 680",
  },
]

const mockBuses = [
  { id: 1, license_plate: "TUN-1234", capacity: 40, status: "active" },
  { id: 2, license_plate: "TUN-5678", capacity: 35, status: "active" },
  { id: 3, license_plate: "TUN-9012", capacity: 45, status: "active" },
]

const mockRoutes = [
  { id: 1, origin: "Tunis", destination: "Bizerte", distance_km: 65, base_price: 8.5 },
  { id: 2, origin: "Tunis", destination: "Beja", distance_km: 105, base_price: 12.0 },
  { id: 3, origin: "Tunis", destination: "Jendouba", distance_km: 170, base_price: 18.0 },
  { id: 4, origin: "Tunis", destination: "Tabarka", distance_km: 175, base_price: 20.0 },
  { id: 5, origin: "Bizerte", destination: "Beja", distance_km: 85, base_price: 10.0 },
  { id: 6, origin: "Beja", destination: "Jendouba", distance_km: 70, base_price: 9.0 },
  { id: 7, origin: "Jendouba", destination: "Kef", distance_km: 75, base_price: 9.5 },
]

const mockTrips = [
  { id: 1, route_id: 1, bus_id: 1, departure_time: "2025-01-22 08:00:00", available_seats: 40, status: "scheduled" },
  { id: 2, route_id: 1, bus_id: 2, departure_time: "2025-01-22 14:00:00", available_seats: 35, status: "scheduled" },
  { id: 3, route_id: 2, bus_id: 3, departure_time: "2025-01-22 09:00:00", available_seats: 45, status: "scheduled" },
  { id: 4, route_id: 3, bus_id: 1, departure_time: "2025-01-23 07:00:00", available_seats: 40, status: "scheduled" },
  { id: 5, route_id: 4, bus_id: 2, departure_time: "2025-01-23 10:00:00", available_seats: 35, status: "scheduled" },
]

const mockReservations: any[] = []

function mockQuery(text: string, params: any[] = []): any {
  console.log("[v0] Mock query:", text.substring(0, 80))

  if (text.includes("SELECT * FROM users WHERE email")) {
    const user = mockUsers.find((u) => u.email === params[0])
    return { rows: user ? [user] : [] }
  }

  if (text.includes("SELECT t.*, r.origin, r.destination, r.base_price, b.license_plate")) {
    const origin = params[0]
    const destination = params[1]

    const results = mockTrips
      .filter((trip) => {
        const route = mockRoutes.find((r) => r.id === trip.route_id)
        if (!route) return false
        const matchesOrigin = !origin || route.origin.toLowerCase().includes(origin.toLowerCase())
        const matchesDestination = !destination || route.destination.toLowerCase().includes(destination.toLowerCase())
        return matchesOrigin && matchesDestination
      })
      .map((trip) => {
        const route = mockRoutes.find((r) => r.id === trip.route_id)
        const bus = mockBuses.find((b) => b.id === trip.bus_id)
        return {
          ...trip,
          origin: route?.origin,
          destination: route?.destination,
          base_price: route?.base_price,
          license_plate: bus?.license_plate,
        }
      })

    console.log("[v0] Found", results.length, "trips")
    return { rows: results }
  }

  if (text.includes("SELECT available_seats FROM trips WHERE id")) {
    const trip = mockTrips.find((t) => t.id === params[0])
    return { rows: trip ? [{ available_seats: trip.available_seats }] : [] }
  }

  if (text.includes("SELECT * FROM reservations WHERE trip_id") && text.includes("seat_number")) {
    const existing = mockReservations.find((r) => r.trip_id === params[0] && r.seat_number === params[1])
    return { rows: existing ? [existing] : [] }
  }

  if (text.includes("INSERT INTO reservations")) {
    const newRes = {
      id: mockReservations.length + 1,
      trip_id: params[0],
      user_id: params[1],
      passenger_name: params[2],
      passenger_email: params[3],
      passenger_phone: params[4],
      seat_number: params[5],
      ticket_code: params[6],
      status: params[7],
    }
    mockReservations.push(newRes)
    const trip = mockTrips.find((t) => t.id === params[0])
    if (trip) trip.available_seats--
    return { rows: [newRes] }
  }

  if (text.includes("UPDATE trips SET available_seats")) {
    const trip = mockTrips.find((t) => t.id === params[1])
    if (trip) trip.available_seats = params[0]
    return { rows: [] }
  }

  if (text.includes("SELECT r.*, t.departure_time") && text.includes("JOIN trips")) {
    const results = mockReservations.map((res) => {
      const trip = mockTrips.find((t) => t.id === res.trip_id)
      const route = trip ? mockRoutes.find((r) => r.id === trip.route_id) : null
      const bus = trip ? mockBuses.find((b) => b.id === trip.bus_id) : null
      return {
        ...res,
        departure_time: trip?.departure_time,
        origin: route?.origin,
        destination: route?.destination,
        base_price: route?.base_price,
        license_plate: bus?.license_plate,
      }
    })
    return { rows: results }
  }

  if (text.includes("SELECT * FROM buses")) {
    return { rows: [...mockBuses] }
  }

  if (text.includes("SELECT * FROM routes")) {
    return { rows: [...mockRoutes] }
  }

  if (text.includes("SELECT * FROM trips") && !text.includes("JOIN")) {
    return { rows: [...mockTrips] }
  }

  if (text.includes("INSERT INTO buses")) {
    const newBus = { id: mockBuses.length + 1, license_plate: params[0], capacity: params[1], status: params[2] }
    mockBuses.push(newBus)
    return { rows: [newBus] }
  }

  if (text.includes("INSERT INTO routes")) {
    const newRoute = {
      id: mockRoutes.length + 1,
      origin: params[0],
      destination: params[1],
      distance_km: params[2],
      base_price: params[3],
    }
    mockRoutes.push(newRoute)
    return { rows: [newRoute] }
  }

  if (text.includes("INSERT INTO trips")) {
    const newTrip = {
      id: mockTrips.length + 1,
      route_id: params[0],
      bus_id: params[1],
      departure_time: params[2],
      available_seats: params[3],
      status: params[4],
    }
    mockTrips.push(newTrip)
    return { rows: [newTrip] }
  }

  return { rows: [] }
}

export function getPool() {
  if (useMockData) {
    console.log("[v0] Using mock data mode")
    return null
  }

  if (!pool) {
    try {
      const config = {
        host: process.env.DB_HOST || "localhost",
        port: Number.parseInt(process.env.DB_PORT || "5432"),
        database: process.env.DB_NAME || "transport_db",
        user: process.env.DB_USER || "transport_user",
        password: process.env.DB_PASSWORD || "motdepasse123",
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      }

      console.log("[v0] Attempting PostgreSQL connection with config:", {
        host: config.host,
        port: config.port,
        database: config.database,
        user: config.user,
        password: config.password ? "***" + config.password.slice(-3) : "NOT SET",
      })

      pool = new Pool(config)

      pool.on("error", (err) => {
        console.error("[v0] Unexpected error on idle client", err)
        if (err.message?.includes("password authentication failed")) {
          console.error("[v0] ❌ PostgreSQL authentication failed - Check your .env.local file")
          console.error("[v0] Expected DB_USER:", config.user)
          console.error("[v0] Expected DB_NAME:", config.database)
        }
      })

      pool.query("SELECT NOW()", (err, res) => {
        if (err) {
          console.error("[v0] ❌ Database connection test failed")
          console.error("[v0] Error code:", err.code)
          console.error("[v0] Error message:", err.message)

          if (err.message?.includes("addon.node")) {
            console.log("[v0] ⚠️  Native module error - Switching to mock data mode")
            useMockData = true
          } else if (err.message?.includes("password authentication failed")) {
            console.error("[v0] ❌ PostgreSQL credentials are incorrect!")
            console.error("[v0] Please check your .env.local file has correct values for:")
            console.error("[v0]   - DB_USER (current:", config.user, ")")
            console.error("[v0]   - DB_PASSWORD")
            console.error("[v0]   - DB_NAME (current:", config.database, ")")
          } else if (err.code === "ECONNREFUSED") {
            console.error("[v0] ❌ PostgreSQL server not reachable at", config.host + ":" + config.port)
            console.error("[v0] Make sure PostgreSQL is running on your Linux VM")
          }
        } else {
          console.log("[v0] ✅ Database connected successfully at:", res.rows[0].now)
        }
      })
    } catch (error: any) {
      console.error("[v0] Failed to create pool:", error.message)
      useMockData = true
    }
  }
  return pool
}

export async function query(text: string, params?: any[]) {
  if (useMockData) {
    return mockQuery(text, params || [])
  }

  const pool = getPool()
  if (!pool) {
    return mockQuery(text, params || [])
  }

  try {
    console.log("[v0] Executing query:", text.substring(0, 100), "...")
    const result = await pool.query(text, params)
    console.log("[v0] Query result rows:", result.rows.length)
    return result
  } catch (error: any) {
    console.error("[v0] ❌ Database query error:", error.message)
    console.error("[v0] Error code:", error.code)

    if (error.message?.includes("password authentication failed")) {
      console.error("[v0] ❌ PostgreSQL authentication failed during query")
      console.error("[v0] This means your .env.local credentials don't match your PostgreSQL database")
      throw new Error("Database authentication failed. Check your .env.local credentials.")
    }

    if (error.message?.includes("addon.node") || error.code === "ECONNREFUSED") {
      console.log("[v0] Falling back to mock data")
      useMockData = true
      return mockQuery(text, params || [])
    }

    console.error("[v0] Query:", text)
    console.error("[v0] Params:", params)
    throw error
  }
}

export async function getClient() {
  const pool = getPool()
  return await pool.connect()
}

export async function testConnection() {
  try {
    const result = await query("SELECT NOW() as time, version() as version")
    return {
      success: true,
      time: result.rows[0].time,
      version: result.rows[0].version,
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
    }
  }
}
