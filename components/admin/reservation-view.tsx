"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Ticket, Calendar } from "lucide-react"

interface Reservation {
  id: number
  ticket_code: string
  seat_number: number
  status: string
  price: number
  booking_date: string
  departure_time: string
  origin: string
  destination: string
  bus_number: string
}

export function ReservationView() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  useEffect(() => {
    fetchReservations()
    const interval = setInterval(fetchReservations, 3000)
    return () => clearInterval(interval)
  }, [])

  const fetchReservations = async () => {
    try {
      console.log("[v0] Fetching reservations from API")
      const response = await fetch("/api/reservations")
      const data = await response.json()
      console.log("[v0] Received reservations:", data.reservations?.length)
      setReservations(data.reservations || [])
    } catch (error) {
      console.error("[v0] Error fetching reservations:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">All Reservations</h2>
        <Badge variant="secondary">{reservations.length} total</Badge>
      </div>

      <div className="space-y-3">
        {reservations.map((reservation) => (
          <Card key={reservation.id} className="p-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-muted-foreground" />
                  <span className="font-mono text-sm font-semibold text-foreground">{reservation.ticket_code}</span>
                  <Badge
                    variant={
                      reservation.status === "confirmed"
                        ? "default"
                        : reservation.status === "used"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {reservation.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDateTime(reservation.departure_time)}
                  </div>
                  <span>•</span>
                  <span>
                    {reservation.origin} → {reservation.destination}
                  </span>
                  <span>•</span>
                  <span>Bus {reservation.bus_number}</span>
                  <span>•</span>
                  <span>Seat #{reservation.seat_number}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">${reservation.price}</p>
                <p className="text-xs text-muted-foreground">Booked {formatDate(reservation.booking_date)}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
