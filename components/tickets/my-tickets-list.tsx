"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Calendar, Download, Ticket } from "lucide-react"

interface Reservation {
  id: number
  ticket_code: string
  seat_number: number
  status: string
  price: number
  booking_date: string
  departure_time: string
  arrival_time: string
  origin: string
  destination: string
  bus_number: string
}

export function MyTicketsList({ userId }: { userId: number }) {
  const [tickets, setTickets] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState<Reservation | null>(null)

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

  useEffect(() => {
    fetchTickets()
  }, [userId])

  const fetchTickets = async () => {
    try {
      const response = await fetch(`/api/reservations?userId=${userId}`)
      const data = await response.json()
      setTickets(data.reservations || [])
    } catch (error) {
      console.error("[v0] Error fetching tickets:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = (ticket: Reservation) => {
    const ticketText = `
BUS TICKET
==========
Ticket Code: ${ticket.ticket_code}
Route: ${ticket.origin} → ${ticket.destination}
Departure: ${formatDateTime(ticket.departure_time)}
Bus: ${ticket.bus_number}
Seat: #${ticket.seat_number}
Status: ${ticket.status}
Price: $${ticket.price}
    `.trim()

    const blob = new Blob([ticketText], { type: "text/plain" })
    const link = document.createElement("a")
    link.download = `ticket-${ticket.ticket_code}.txt`
    link.href = URL.createObjectURL(blob)
    link.click()
  }

  if (loading) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Loading your tickets...</p>
      </Card>
    )
  }

  if (tickets.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">You don't have any tickets yet.</p>
        <Button className="mt-4" asChild>
          <a href="/">Book a ticket</a>
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">Your Tickets</h2>

      {selectedTicket && (
        <Card className="p-6 bg-accent/5">
          <div className="flex flex-col items-center gap-4">
            <div className="p-8 bg-muted rounded-lg border-2 border-dashed">
              <Ticket className="h-16 w-16 text-primary mb-4 mx-auto" />
              <p className="font-mono text-2xl font-bold text-foreground tracking-wider text-center">
                {selectedTicket.ticket_code}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">Show this code to the driver</p>
              <Button onClick={() => handleDownload(selectedTicket)} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4">
        {tickets.map((ticket) => (
          <Card key={ticket.id} className="p-4 hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-semibold text-foreground">
                      {ticket.origin} → {ticket.destination}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Bus {ticket.bus_number} • Seat #{ticket.seat_number}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDateTime(ticket.departure_time)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      ticket.status === "confirmed" ? "default" : ticket.status === "used" ? "secondary" : "outline"
                    }
                  >
                    {ticket.status}
                  </Badge>
                  <span className="text-sm font-mono text-muted-foreground">{ticket.ticket_code}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 md:flex-col md:items-end">
                <div className="text-right">
                  <p className="text-xl font-bold text-primary">${ticket.price}</p>
                </div>
                {ticket.status === "confirmed" && (
                  <Button
                    onClick={() => setSelectedTicket(selectedTicket?.id === ticket.id ? null : ticket)}
                    variant={selectedTicket?.id === ticket.id ? "secondary" : "default"}
                  >
                    {selectedTicket?.id === ticket.id ? "Hide Code" : "Show Code"}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
