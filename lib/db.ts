import { Pool } from "pg"

let pool: Pool | null = null

export function getPool() {
  if (!pool) {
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

    console.log("[v0] Database config:", {
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
    })

    pool = new Pool(config)

    pool.on("error", (err) => {
      console.error("[v0] Unexpected error on idle client", err)
    })

    pool.query("SELECT NOW()", (err, res) => {
      if (err) {
        console.error("[v0] Database connection test failed:", err.message)
      } else {
        console.log("[v0] Database connected successfully at:", res.rows[0].now)
      }
    })
  }
  return pool
}

export async function query(text: string, params?: any[]) {
  const pool = getPool()
  try {
    console.log("[v0] Executing query:", text.substring(0, 100), "...", "params:", params)
    const result = await pool.query(text, params)
    console.log("[v0] Query result rows:", result.rows.length)
    return result
  } catch (error: any) {
    console.error("[v0] Database query error:", error.message)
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
