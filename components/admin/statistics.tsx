"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bus, Users, Ticket, TrendingUp } from "lucide-react"

interface BusStats {
  bus_id: number
  bus_number: string
  license_plate: string
  total_bookings: number
  total_revenue: number
  occupancy_rate: number | null
}

interface RouteStats {
  route_id: number
  origin: string
  destination: string
  total_bookings: number
  total_revenue: number
}

interface OverviewStats {
  total_users: number
  total_bookings: number
  total_revenue: number
  active_trips: number
}

export function Statistics() {
  const [busStats, setBusStats] = useState<BusStats[]>([])
  const [routeStats, setRouteStats] = useState<RouteStats[]>([])
  const [overview, setOverview] = useState<OverviewStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStatistics()
  }, [])

  const fetchStatistics = async () => {
    try {
      const response = await fetch("/api/statistics")
      const data = await response.json()
      setBusStats(data.busStats || [])
      setRouteStats(data.routeStats || [])
      setOverview(data.overview || null)
    } catch (error) {
      console.error("Error fetching statistics:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading statistics...</div>
      </div>
    )
  }

  const maxBookings = Math.max(...busStats.map((b) => b.total_bookings), 1)
  const maxRevenue = Math.max(...routeStats.map((r) => r.total_revenue), 1)

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.total_users || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.total_bookings || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.total_revenue || 0} TND</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Trips</CardTitle>
            <Bus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.active_trips || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Bus Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Bus Performance</CardTitle>
          <CardDescription>Bookings and revenue by bus</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {busStats.length === 0 ? (
              <p className="text-sm text-muted-foreground">No booking data available yet</p>
            ) : (
              busStats.map((bus) => {
                const occupancyRate = Number(bus.occupancy_rate) || 0
                return (
                  <div key={bus.bus_id} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Bus className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {bus.bus_number} ({bus.license_plate})
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-muted-foreground">{bus.total_bookings} bookings</span>
                        <span className="font-medium">{bus.total_revenue} TND</span>
                        <span className="text-xs text-muted-foreground">{occupancyRate.toFixed(0)}% full</span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${(bus.total_bookings / maxBookings) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Route Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Route Performance</CardTitle>
          <CardDescription>Popular routes and revenue</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {routeStats.length === 0 ? (
              <p className="text-sm text-muted-foreground">No route data available yet</p>
            ) : (
              routeStats.map((route) => (
                <div key={route.route_id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {route.origin} → {route.destination}
                    </span>
                    <div className="flex items-center gap-4">
                      <span className="text-muted-foreground">{route.total_bookings} bookings</span>
                      <span className="font-medium">{route.total_revenue} TND</span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{ width: `${(route.total_revenue / maxRevenue) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
