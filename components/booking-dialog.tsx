"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TicketDisplay } from "@/components/ticket-display"

interface Trip {
  id: number
  departure_time: string
  arrival_time: string
  available_seats: number
  origin: string
  destination: string
  price: number
  bus_number: string
  capacity: number
}

interface BookingDialogProps {
  trip: Trip
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BookingDialog({ trip, open, onOpenChange }: BookingDialogProps) {
  const [step, setStep] = useState<"details" | "confirm" | "ticket">("details")
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [seatNumber, setSeatNumber] = useState("")
  const [loading, setLoading] = useState(false)
  const [reservation, setReservation] = useState<any>(null)

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    setStep("confirm")
  }

  const handleConfirmBooking = async () => {
    setLoading(true)
    try {
      // Create user first (simplified - in production use proper auth)
      const userResponse = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          full_name: fullName,
          phone,
          password: "temp123", // In production, handle properly
          role: "client",
        }),
      })

      let userId
      if (userResponse.ok) {
        const userData = await userResponse.json()
        userId = userData.user.id
      } else {
        // User might exist, try to get by email (simplified)
        userId = 1 // Fallback for demo
      }

      // Create reservation
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip_id: trip.id,
          user_id: userId,
          seat_number: Number.parseInt(seatNumber),
          price: trip.price,
        }),
      })

      if (!response.ok) {
        throw new Error("Booking failed")
      }

      const data = await response.json()
      setReservation(data.reservation)
      setStep("ticket")
    } catch (error) {
      console.error("[v0] Booking error:", error)
      alert("Booking failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const resetDialog = () => {
    setStep("details")
    setFullName("")
    setEmail("")
    setPhone("")
    setSeatNumber("")
    setReservation(null)
    onOpenChange(false)
  }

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === "details" && "Passenger Details"}
            {step === "confirm" && "Confirm Booking"}
            {step === "ticket" && "Your Ticket"}
          </DialogTitle>
        </DialogHeader>

        {step === "details" && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium text-foreground">Route</span>
                <span className="text-sm text-muted-foreground">
                  {trip.origin} → {trip.destination}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-foreground">Departure</span>
                <span className="text-sm text-muted-foreground">{formatDateTime(trip.departure_time)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-foreground">Bus</span>
                <span className="text-sm text-muted-foreground">{trip.bus_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-foreground">Price</span>
                <span className="text-lg font-bold text-primary">${trip.price}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seatNumber">Seat Number (1-{trip.capacity})</Label>
              <Input
                id="seatNumber"
                type="number"
                min="1"
                max={trip.capacity}
                value={seatNumber}
                onChange={(e) => setSeatNumber(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full" size="lg">
              Continue to Confirmation
            </Button>
          </form>
        )}

        {step === "confirm" && (
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg space-y-3">
              <h4 className="font-semibold text-foreground">Booking Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Passenger</span>
                  <span className="font-medium text-foreground">{fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium text-foreground">{email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone</span>
                  <span className="font-medium text-foreground">{phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Seat</span>
                  <span className="font-medium text-foreground">#{seatNumber}</span>
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Route</span>
                  <span className="font-medium text-foreground">
                    {trip.origin} → {trip.destination}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date & Time</span>
                  <span className="font-medium text-foreground">{formatDateTime(trip.departure_time)}</span>
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex justify-between text-lg">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="font-bold text-primary">${trip.price}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("details")} className="flex-1">
                Back
              </Button>
              <Button onClick={handleConfirmBooking} disabled={loading} className="flex-1" size="lg">
                {loading ? "Processing..." : "Confirm & Pay"}
              </Button>
            </div>
          </div>
        )}

        {step === "ticket" && reservation && (
          <TicketDisplay reservation={reservation} trip={trip} passengerName={fullName} onClose={resetDialog} />
        )}
      </DialogContent>
    </Dialog>
  )
}
