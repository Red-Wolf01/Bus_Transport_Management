// Mock database for preview environment with localStorage persistence
// In production, replace this with actual PostgreSQL connection using 'pg' library

interface MockDatabase {
  users: any[]
  buses: any[]
  routes: any[]
  trips: any[]
  reservations: any[]
}

const STORAGE_KEY = "bustn_mock_db"

// Get initial default data
function getDefaultData(): MockDatabase {
  return {
    users: [
      {
        id: 1,
        email: "admin@bustn.com",
        password_hash: "admin123",
        password: "admin123",
        full_name: "Admin User",
        phone: "+216 20 123 456",
        role: "admin",
      },
      {
        id: 2,
        email: "driver@bustn.com",
        password_hash: "driver123",
        password: "driver123",
        full_name: "Driver User",
        phone: "+216 20 456 789",
        role: "driver",
      },
    ],
    buses: [
      { id: 1, bus_number: "TN-001", license_plate: "TN-001", capacity: 40, status: "active" },
      { id: 2, bus_number: "TN-002", license_plate: "TN-002", capacity: 50, status: "active" },
      { id: 3, bus_number: "TN-003", license_plate: "TN-003", capacity: 45, status: "active" },
    ],
    routes: [
      { id: 1, origin: "Tunis", destination: "Bizerte", distance_km: 65, base_price: 8.5, price: 8.5 },
      { id: 2, origin: "Tunis", destination: "Beja", distance_km: 105, base_price: 12.0, price: 12.0 },
      { id: 3, origin: "Tunis", destination: "Jendouba", distance_km: 155, base_price: 18.0, price: 18.0 },
      { id: 4, origin: "Tunis", destination: "Tabarka", distance_km: 175, base_price: 22.0, price: 22.0 },
      { id: 5, origin: "Bizerte", destination: "Beja", distance_km: 85, base_price: 10.0, price: 10.0 },
      { id: 6, origin: "Beja", destination: "Jendouba", distance_km: 70, base_price: 9.0, price: 9.0 },
      { id: 7, origin: "Jendouba", destination: "Kef", distance_km: 75, base_price: 9.5, price: 9.5 },
    ],
    trips: [
      {
        id: 1,
        route_id: 1,
        bus_id: 1,
        departure_time: "2025-01-22T08:00:00",
        arrival_time: "2025-01-22T09:30:00",
        available_seats: 40,
        status: "scheduled",
      },
      {
        id: 2,
        route_id: 1,
        bus_id: 2,
        departure_time: "2025-01-22T14:00:00",
        arrival_time: "2025-01-22T15:30:00",
        available_seats: 50,
        status: "scheduled",
      },
      {
        id: 3,
        route_id: 2,
        bus_id: 3,
        departure_time: "2025-01-22T09:00:00",
        arrival_time: "2025-01-22T11:00:00",
        available_seats: 45,
        status: "scheduled",
      },
      {
        id: 4,
        route_id: 3,
        bus_id: 1,
        departure_time: "2025-01-22T10:00:00",
        arrival_time: "2025-01-22T13:00:00",
        available_seats: 40,
        status: "scheduled",
      },
    ],
    reservations: [],
  }
}

function getMockDb(): MockDatabase {
  try {
    // Try to get from global object first (for server-side)
    if (typeof globalThis !== "undefined" && (globalThis as any).__mockDb) {
      console.log("[v0] Using global mock DB")
      return (globalThis as any).__mockDb
    }

    // Try localStorage (client-side)
    if (typeof localStorage !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        console.log("[v0] Loaded mock DB from localStorage")
        const data = JSON.parse(stored)
        // Store in global for subsequent calls
        if (typeof globalThis !== "undefined") {
          ;(globalThis as any).__mockDb = data
        }
        return data
      }
    }
  } catch (e) {
    console.error("[v0] Failed to load from storage:", e)
  }

  // Return default data
  console.log("[v0] Using default mock DB")
  const defaultData = getDefaultData()
  if (typeof globalThis !== "undefined") {
    ;(globalThis as any).__mockDb = defaultData
  }
  return defaultData
}

function saveMockDb(data: MockDatabase) {
  try {
    // Save to global
    if (typeof globalThis !== "undefined") {
      ;(globalThis as any).__mockDb = data
    }

    // Save to localStorage
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      console.log("[v0] Saved mock DB to localStorage - reservations:", data.reservations.length)
    }
  } catch (e) {
    console.error("[v0] Failed to save to storage:", e)
  }
}

// Helper function to simulate SQL queries with mock data
export async function query(text: string, params?: any[]) {
  console.log("[v0] Mock query:", text.substring(0, 100), "params:", params)

  const mockDb = getMockDb()

  const lowerText = text.toLowerCase()

  // SELECT queries
  if (lowerText.includes("select")) {
    // Login query
    if (lowerText.includes("from users") && lowerText.includes("email")) {
      const email = params?.[0]
      const user = mockDb.users.find((u) => u.email === email)
      return { rows: user ? [user] : [] }
    }

    // Get user by ID
    if (lowerText.includes("from users") && lowerText.includes("where id")) {
      const id = params?.[0]
      const user = mockDb.users.find((u) => u.id === id)
      return { rows: user ? [user] : [] }
    }

    // Check available seats for a specific trip
    if (lowerText.includes("available_seats") && lowerText.includes("from trips") && lowerText.includes("where id")) {
      const tripId = params?.[0]
      const trip = mockDb.trips.find((t) => t.id === tripId)
      console.log("[v0] Checking available seats for trip", tripId, ":", trip?.available_seats)
      return { rows: trip ? [{ available_seats: trip.available_seats }] : [] }
    }

    // Check if seat is already reserved
    if (lowerText.includes("from reservations") && lowerText.includes("seat_number") && lowerText.includes("trip_id")) {
      const tripId = params?.[0]
      const seatNumber = params?.[1]
      const existingReservation = mockDb.reservations.find(
        (r) => r.trip_id === tripId && r.seat_number === seatNumber && r.status !== "cancelled",
      )
      console.log(
        "[v0] Checking seat reservation - trip:",
        tripId,
        "seat:",
        seatNumber,
        "reserved:",
        !!existingReservation,
      )
      return { rows: existingReservation ? [existingReservation] : [] }
    }

    if (lowerText.includes("from trips") && lowerText.includes("join routes")) {
      console.log("[v0] Trip search params:", params)
      const origin = params?.[0]
      const destination = params?.[1]
      const date = params?.[2]

      const results = mockDb.trips
        .filter((trip) => {
          const route = mockDb.routes.find((r) => r.id === trip.route_id)
          if (!route) return false

          // Filter by origin (case-insensitive partial match)
          if (origin && !route.origin.toLowerCase().includes(origin.toLowerCase().replace(/%/g, ""))) {
            console.log("[v0] Origin mismatch:", route.origin, "vs", origin)
            return false
          }

          // Filter by destination (case-insensitive partial match)
          if (destination && !route.destination.toLowerCase().includes(destination.toLowerCase().replace(/%/g, ""))) {
            console.log("[v0] Destination mismatch:", route.destination, "vs", destination)
            return false
          }

          // Filter by date (compare date parts only)
          if (date) {
            const tripDate = trip.departure_time.split("T")[0]
            if (tripDate !== date) {
              console.log("[v0] Date mismatch:", tripDate, "vs", date)
              return false
            }
          }

          return true
        })
        .map((trip) => {
          const route = mockDb.routes.find((r) => r.id === trip.route_id)
          const bus = mockDb.buses.find((b) => b.id === trip.bus_id)

          // Return in the format expected by the frontend
          return {
            id: trip.id,
            departure_time: trip.departure_time,
            arrival_time: trip.arrival_time,
            available_seats: trip.available_seats,
            status: trip.status,
            price: route?.price || 0,
            route: {
              origin: route?.origin || "",
              destination: route?.destination || "",
            },
            bus: {
              license_plate: bus?.license_plate || bus?.bus_number || "",
            },
          }
        })

      console.log("[v0] Trip search results:", results.length, "trips found")
      return { rows: results }
    }

    // Get all routes
    if (lowerText.includes("from routes")) {
      return { rows: mockDb.routes }
    }

    // Get all buses
    if (lowerText.includes("from buses")) {
      return { rows: mockDb.buses }
    }

    // Get reservations (with JOIN)
    if (lowerText.includes("from reservations") && lowerText.includes("join")) {
      const userId = params?.[0] // Optional user filter

      console.log("[v0] Fetching reservations from mockDb, total:", mockDb.reservations.length)

      const results = mockDb.reservations
        .filter((res) => !userId || res.user_id === userId)
        .map((res) => {
          const trip = mockDb.trips.find((t) => t.id === res.trip_id)
          const route = mockDb.routes.find((r) => r.id === trip?.route_id)
          const bus = mockDb.buses.find((b) => b.id === trip?.bus_id)

          return {
            id: res.id,
            ticket_code: res.ticket_code,
            seat_number: res.seat_number,
            status: res.status,
            price: res.price,
            booking_date: res.booking_date,
            departure_time: trip?.departure_time || "",
            arrival_time: trip?.arrival_time || "",
            origin: route?.origin || "",
            destination: route?.destination || "",
            bus_number: bus?.bus_number || "",
          }
        })
        .sort((a, b) => new Date(b.booking_date).getTime() - new Date(a.booking_date).getTime())

      console.log("[v0] Returning reservations:", results.length)
      return { rows: results }
    }

    // Get reservations
    if (lowerText.includes("from reservations")) {
      if (lowerText.includes("ticket_code")) {
        const ticketCode = params?.[0]
        const reservation = mockDb.reservations.find((r) => r.ticket_code === ticketCode)
        if (reservation) {
          const trip = mockDb.trips.find((t) => t.id === reservation.trip_id)
          const route = mockDb.routes.find((r) => r.id === trip?.route_id)
          return { rows: [{ ...reservation, ...route, departure_time: trip?.departure_time }] }
        }
        return { rows: [] }
      }
      return { rows: mockDb.reservations }
    }
  }

  // INSERT queries
  if (lowerText.includes("insert")) {
    // Insert user
    if (lowerText.includes("into users")) {
      const newUser = {
        id: mockDb.users.length + 1,
        email: params?.[0],
        password_hash: params?.[1],
        password: params?.[1],
        full_name: params?.[2],
        phone: params?.[3],
        role: "client",
      }
      mockDb.users.push(newUser)
      saveMockDb(mockDb)
      return { rows: [{ id: newUser.id }] }
    }

    // Insert reservation
    if (lowerText.includes("into reservations")) {
      const newReservation = {
        id: mockDb.reservations.length + 1,
        trip_id: params?.[0],
        user_id: params?.[1],
        seat_number: params?.[2],
        ticket_code: params?.[3],
        price: params?.[4],
        status: "confirmed",
        booking_date: new Date().toISOString(),
      }
      mockDb.reservations.push(newReservation)
      console.log("[v0] Created reservation:", newReservation, "Total reservations:", mockDb.reservations.length)
      saveMockDb(mockDb)
      return { rows: [newReservation] }
    }

    // Insert bus
    if (lowerText.includes("into buses")) {
      const newBus = {
        id: mockDb.buses.length + 1,
        bus_number: params?.[0],
        license_plate: params?.[0],
        capacity: params?.[1],
        status: params?.[2] || "active",
      }
      mockDb.buses.push(newBus)
      saveMockDb(mockDb)
      return { rows: [newBus] }
    }

    // Insert route
    if (lowerText.includes("into routes")) {
      const newRoute = {
        id: mockDb.routes.length + 1,
        origin: params?.[0],
        destination: params?.[1],
        distance_km: params?.[2],
        base_price: params?.[3],
        price: params?.[3],
      }
      mockDb.routes.push(newRoute)
      saveMockDb(mockDb)
      return { rows: [newRoute] }
    }

    // Insert trip
    if (lowerText.includes("into trips")) {
      const newTrip = {
        id: mockDb.trips.length + 1,
        route_id: params?.[0],
        bus_id: params?.[1],
        departure_time: params?.[2],
        arrival_time: params?.[3],
        available_seats: params?.[4],
        status: "scheduled",
      }
      mockDb.trips.push(newTrip)
      saveMockDb(mockDb)
      return { rows: [newTrip] }
    }
  }

  // UPDATE queries
  if (lowerText.includes("update trips") && lowerText.includes("set available_seats")) {
    const tripId = params?.[0]
    const trip = mockDb.trips.find((t) => t.id === tripId)
    if (trip) {
      trip.available_seats = Math.max(0, trip.available_seats - 1)
      console.log("[v0] Updated trip", tripId, "available seats:", trip.available_seats)
      saveMockDb(mockDb)
    }
    return { rows: [] }
  }

  if (lowerText.includes("update reservations") && lowerText.includes("set status")) {
    const ticketCode = params?.[1]
    const reservation = mockDb.reservations.find((r) => r.ticket_code === ticketCode)
    if (reservation) {
      reservation.status = params?.[0]
      saveMockDb(mockDb)
    }
    return { rows: [] }
  }

  return { rows: [] }
}

export function resetMockDb() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY)
    console.log("[v0] Reset mock database")
    window.location.reload()
  }
}

/* 
DEPLOYMENT INSTRUCTIONS:
======================
For production deployment to Windows Node.js server with Linux PostgreSQL:

1. Install pg library:
   npm install pg

2. Replace this file with the following code:

import { Pool } from "pg"

let pool: Pool | null = null

export function getPool() {
  if (!pool) {
    pool = new Pool({
      host: process.env.DB_HOST || "localhost",
      port: Number.parseInt(process.env.DB_PORT || "5432"),
      database: process.env.DB_NAME || "bus_management",
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "password",
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    })
  }
  return pool
}

export async function query(text: string, params?: any[]) {
  const pool = getPool()
  try {
    const result = await pool.query(text, params)
    return result
  } catch (error) {
    console.error("Database query error:", error)
    throw error
  }
}

3. Set environment variables in your Windows server:
   - DB_HOST: Your Linux VM IP (or localhost if using NAT port forwarding)
   - DB_PORT: 5432
   - DB_NAME: bus_management
   - DB_USER: your postgres username
   - DB_PASSWORD: your postgres password

4. Run the SQL scripts in scripts/ folder on your PostgreSQL database
*/
