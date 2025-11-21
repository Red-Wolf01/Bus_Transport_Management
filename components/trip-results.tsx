"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, Users } from "lucide-react"
import { BookingDialog } from "@/components/booking-dialog"

interface Trip {
  id: number
  departure_time: string
  arrival_time: string
  available_seats: number
  origin: string
  destination: string
  price: number
  duration_minutes: number
  bus_number: string
  capacity: number
}

interface TripResultsProps {
  origin: string
  destination: string
  date: string
}

export function TripResults({ origin, destination, date }: TripResultsProps) {
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)

  useEffect(() => {
    const fetchTrips = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams({ origin, destination, date })
        const response = await fetch(`/api/trips?${params}`)
        const data = await response.json()
        setTrips(data.trips || [])
      } catch (error) {
        console.error("Error fetching trips:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTrips()
  }, [origin, destination, date])

  if (loading) {
    return (
      <div className="mt-8">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Searching for available trips...</p>
        </Card>
      </div>
    )
  }

  if (trips.length === 0) {
    return (
      <div className="mt-8">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No trips found for your search criteria.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="mt-8 space-y-4">
      <h3 className="text-xl font-semibold text-foreground">Available Trips ({trips.length})</h3>

      {trips.map((trip) => (
        <Card key={trip.id} className="p-6 hover:shadow-md transition-shadow">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold text-foreground">
                      {new Date(trip.departure_time).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{trip.origin}</p>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-px w-12 bg-border" />
                  <Clock className="h-4 w-4" />
                  <span className="text-xs">
                    {Math.floor(trip.duration_minutes / 60)}h {trip.duration_minutes % 60}m
                  </span>
                  <div className="h-px w-12 bg-border" />
                </div>

                <div className="flex-1 text-right">
                  <div className="flex items-center justify-end gap-2 mb-1">
                    <span className="font-semibold text-foreground">
                      {new Date(trip.arrival_time).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })}
                    </span>
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">{trip.destination}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <Badge variant="secondary">Bus {trip.bus_number}</Badge>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>{trip.available_seats} seats available</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 md:flex-col md:items-end">
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">${trip.price}</p>
                <p className="text-xs text-muted-foreground">per seat</p>
              </div>
              <Button onClick={() => setSelectedTrip(trip)} size="lg">
                Book Now
              </Button>
            </div>
          </div>
        </Card>
      ))}

      {selectedTrip && (
        <BookingDialog
          trip={selectedTrip}
          open={!!selectedTrip}
          onOpenChange={(open) => !open && setSelectedTrip(null)}
        />
      )}
    </div>
  )
}
