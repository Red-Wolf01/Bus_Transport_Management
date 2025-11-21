"use client"

import { Button } from "@/components/ui/button"
import { Download, Check } from "lucide-react"

interface TicketDisplayProps {
  reservation: any
  trip: any
  passengerName: string
  onClose: () => void
}

export function TicketDisplay({ reservation, trip, passengerName, onClose }: TicketDisplayProps) {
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

  const handleDownload = () => {
    // Simple text download for ticket info
    const ticketText = `
BUS TICKET
==========
Ticket Code: ${reservation.ticket_code}
Passenger: ${passengerName}
Route: ${trip.origin} → ${trip.destination}
Departure: ${formatDateTime(trip.departure_time)}
Bus: ${trip.bus_number}
Seat: #${reservation.seat_number}
    `.trim()

    const blob = new Blob([ticketText], { type: "text/plain" })
    const link = document.createElement("a")
    link.download = `ticket-${reservation.ticket_code}.txt`
    link.href = URL.createObjectURL(blob)
    link.click()
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 mb-2">
          <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">Booking Confirmed!</h3>
        <p className="text-sm text-muted-foreground">Show this ticket code to the driver.</p>
      </div>

      <div className="border-2 border-dashed border-border rounded-lg p-6 space-y-4">
        <div className="flex justify-center p-8 bg-muted rounded-lg">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-2">TICKET CODE</p>
            <p className="font-mono text-2xl font-bold text-foreground tracking-wider">{reservation.ticket_code}</p>
          </div>
        </div>

        <div className="h-px bg-border" />

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Passenger</span>
            <span className="font-medium text-foreground">{passengerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Route</span>
            <span className="font-medium text-foreground">
              {trip.origin} → {trip.destination}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Departure</span>
            <span className="font-medium text-foreground">{formatDateTime(trip.departure_time)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Bus</span>
            <span className="font-medium text-foreground">{trip.bus_number}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Seat</span>
            <span className="font-medium text-foreground">#{reservation.seat_number}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={handleDownload} variant="outline" className="flex-1 bg-transparent">
          <Download className="mr-2 h-4 w-4" />
          Download Ticket
        </Button>
        <Button onClick={onClose} className="flex-1">
          Done
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        This ticket will also be sent to your email. Keep it safe!
      </p>
    </div>
  )
}
