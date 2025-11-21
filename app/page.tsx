"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Users, Bus, Ticket, CheckCircle } from "lucide-react"

interface Trip {
  id: number
  departure_time: string
  arrival_time: string
  price: number
  available_seats: number
  route: {
    origin: string
    destination: string
  }
  bus: {
    license_plate: string
  }
}

interface Reservation {
  id: number
  ticket_code: string
  passenger_name: string
  departure_time: string
  origin: string
  destination: string
  seat_number: number
  price: number
}

export default function HomePage() {
  const [origin, setOrigin] = useState("")
  const [destination, setDestination] = useState("")
  const [travelDate, setTravelDate] = useState("")
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)
  const [passengerName, setPassengerName] = useState("")
  const [passengerEmail, setPassengerEmail] = useState("")
  const [selectedSeats, setSelectedSeats] = useState<number[]>([])
  const [reservation, setReservation] = useState<Reservation | null>(null)
  const [bookingLoading, setBookingLoading] = useState(false)

  const searchTrips = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (origin) params.append("origin", origin)
      if (destination) params.append("destination", destination)
      if (travelDate) params.append("date", travelDate)

      const response = await fetch(`/api/trips?${params}`)
      const data = await response.json()
      setTrips(data.trips || [])
    } catch (error) {
      console.error("Error fetching trips:", error)
    }
    setLoading(false)
  }

  const toggleSeat = (seatNum: number) => {
    if (selectedSeats.includes(seatNum)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNum))
    } else {
      setSelectedSeats([...selectedSeats, seatNum])
    }
  }

  const calculateTotalPrice = () => {
    if (!selectedTrip) return 0
    return selectedTrip.price * selectedSeats.length
  }

  const bookTrip = async () => {
    if (!selectedTrip || !passengerName || !passengerEmail || selectedSeats.length === 0) {
      console.log("[v0] Missing required fields for booking")
      return
    }

    if (selectedSeats.length > selectedTrip.available_seats) {
      alert(`Only ${selectedTrip.available_seats} seats available`)
      return
    }

    setBookingLoading(true)
    console.log("[v0] Starting booking process for seats:", selectedSeats)

    if (!passengerEmail) {
      alert("Please provide your email address to book a ticket")
      setBookingLoading(false)
      return
    }

    const checkEmailResponse = await fetch(`/api/users?email=${encodeURIComponent(passengerEmail)}`)
    const checkData = await checkEmailResponse.json()

    if (!checkData.user) {
      const shouldRegister = confirm(
        "This email is not registered. Would you like to create an account to manage your bookings?",
      )
      if (shouldRegister) {
        // Save booking details in session storage
        sessionStorage.setItem(
          "pendingBooking",
          JSON.stringify({
            trip: selectedTrip,
            passengerName,
            passengerEmail,
            selectedSeats,
          }),
        )
        window.location.href = "/register"
        setBookingLoading(false)
        return
      } else {
        alert("You must register to book tickets")
        setBookingLoading(false)
        return
      }
    }

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip_id: selectedTrip.id,
          user_id: checkData.user.id, // Use actual user ID instead of hardcoded guest
          seat_number: selectedSeats[0],
          price: calculateTotalPrice(),
          passenger_name: passengerName,
          passenger_email: passengerEmail,
          passenger_phone: checkData.user.phone || "N/A",
        }),
      })

      const data = await response.json()
      console.log("[v0] Booking response:", data)

      if (data.reservation) {
        setReservation({
          ...data.reservation,
          passenger_name: passengerName,
          departure_time: selectedTrip.departure_time,
          origin: selectedTrip.route.origin,
          destination: selectedTrip.route.destination,
          price: calculateTotalPrice(),
        })
        setSelectedTrip(null)
        setPassengerName("")
        setPassengerEmail("")
        setSelectedSeats([])
      } else if (data.error) {
        alert(data.error)
      }
    } catch (error) {
      console.error("[v0] Error booking trip:", error)
      alert("Failed to book trip. Please try again.")
    }
    setBookingLoading(false)
  }

  const formatTime = (datetime: string) => {
    return new Date(datetime).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatDate = (datetime: string) => {
    return new Date(datetime).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const handleBookClick = () => {
    window.location.href = "/login"
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bus className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-blue-900">BusLine Tunisia</h1>
          </div>
          <nav className="flex gap-4">
            <Button variant="ghost" asChild>
              <a href="/my-tickets">My Tickets</a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="/login">Login</a>
            </Button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        {!reservation && (
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Book Your Bus Ticket Online</h2>
            <p className="text-xl text-gray-600">Fast, reliable, and comfortable bus travel across Tunisia</p>
          </div>
        )}

        {/* Ticket Display */}
        {reservation && (
          <Card className="max-w-2xl mx-auto mb-8 border-2 border-green-500">
            <CardHeader className="bg-green-50">
              <div className="flex items-center gap-2 text-green-700">
                <CheckCircle className="h-6 w-6" />
                <CardTitle>Booking Confirmed!</CardTitle>
              </div>
              <CardDescription>Your ticket has been booked successfully</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="text-center mb-6">
                <div className="inline-block bg-gray-100 p-8 rounded-lg">
                  <div className="text-sm text-gray-600 mb-2">TICKET CODE</div>
                  <div className="text-4xl font-mono font-bold tracking-wider text-gray-900">
                    {reservation.ticket_code}
                  </div>
                  <div className="text-sm text-gray-600 mt-2">Show this code to the driver</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">Passenger</div>
                  <div className="font-semibold">{reservation.passenger_name}</div>
                </div>
                <div>
                  <div className="text-gray-600">Seat Number</div>
                  <div className="font-semibold">Seat {reservation.seat_number}</div>
                </div>
                <div>
                  <div className="text-gray-600">From</div>
                  <div className="font-semibold">{reservation.origin}</div>
                </div>
                <div>
                  <div className="text-gray-600">To</div>
                  <div className="font-semibold">{reservation.destination}</div>
                </div>
                <div>
                  <div className="text-gray-600">Departure</div>
                  <div className="font-semibold">
                    {formatDate(reservation.departure_time)} at {formatTime(reservation.departure_time)}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Price</div>
                  <div className="font-semibold">{reservation.price} TND</div>
                </div>
              </div>

              <Button onClick={() => setReservation(null)} className="w-full mt-6">
                Book Another Ticket
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Booking Dialog */}
        {selectedTrip && !reservation && (
          <Card className="max-w-2xl mx-auto mb-8">
            <CardHeader>
              <CardTitle>Complete Your Booking</CardTitle>
              <CardDescription>
                {selectedTrip.route.origin} → {selectedTrip.route.destination}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="passenger-name">Full Name *</Label>
                  <Input
                    id="passenger-name"
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <Label htmlFor="passenger-email">Email *</Label>
                  <Input
                    id="passenger-email"
                    type="email"
                    value={passengerEmail}
                    onChange={(e) => setPassengerEmail(e.target.value)}
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <Label>Select Seats * ({selectedTrip.available_seats} available)</Label>
                  <div className="grid grid-cols-5 gap-2 mt-2">
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((seatNum) => {
                      const isSelected = selectedSeats.includes(seatNum)
                      const isUnavailable = seatNum > selectedTrip.available_seats
                      return (
                        <Button
                          key={seatNum}
                          type="button"
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          disabled={isUnavailable}
                          onClick={() => toggleSeat(seatNum)}
                          className={isUnavailable ? "opacity-50 cursor-not-allowed" : ""}
                        >
                          {seatNum}
                        </Button>
                      )
                    })}
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {selectedSeats.length > 0
                      ? `Selected: ${selectedSeats.sort((a, b) => a - b).join(", ")}`
                      : "Click to select seats"}
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total Price:</span>
                    <span className="text-blue-600">
                      {calculateTotalPrice()} TND
                      {selectedSeats.length > 1 && (
                        <span className="text-sm font-normal text-gray-600 ml-2">
                          ({selectedSeats.length} × {selectedTrip.price} TND)
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => setSelectedTrip(null)} variant="outline" className="flex-1">
                    Cancel
                  </Button>
                  <Button
                    onClick={bookTrip}
                    disabled={!passengerName || !passengerEmail || selectedSeats.length === 0 || bookingLoading}
                    className="flex-1"
                  >
                    {bookingLoading ? "Booking..." : "Confirm Booking"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search Form */}
        {!selectedTrip && !reservation && (
          <Card className="max-w-4xl mx-auto mb-8">
            <CardHeader>
              <CardTitle>Search Bus Tickets</CardTitle>
              <CardDescription>Find your perfect journey</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div>
                  <Label htmlFor="origin">From</Label>
                  <Input id="origin" value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="Tunis" />
                </div>
                <div>
                  <Label htmlFor="destination">To</Label>
                  <Input
                    id="destination"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Bizerte"
                  />
                </div>
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
                </div>
              </div>
              <Button onClick={searchTrips} disabled={loading} className="w-full">
                {loading ? "Searching..." : "Search Trips"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Trip Results */}
        {!selectedTrip && !reservation && trips.length > 0 && (
          <div className="max-w-4xl mx-auto space-y-4">
            <h3 className="text-2xl font-bold">Available Trips</h3>
            {trips.map((trip) => (
              <Card key={trip.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{formatTime(trip.departure_time)}</div>
                          <div className="text-sm text-gray-600">{trip.route.origin}</div>
                        </div>
                        <div className="flex-1">
                          <div className="border-t-2 border-dashed border-gray-300 relative">
                            <Bus className="absolute -top-3 left-1/2 -translate-x-1/2 h-6 w-6 text-blue-600 bg-white" />
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">{formatTime(trip.arrival_time)}</div>
                          <div className="text-sm text-gray-600">{trip.route.destination}</div>
                        </div>
                      </div>
                      <div className="flex gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>
                            {trip.available_seats > 0
                              ? `${trip.available_seats} seat${trip.available_seats !== 1 ? "s" : ""} available`
                              : "Sold out"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Ticket className="h-4 w-4" />
                          <span>{trip.bus.license_plate}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-6">
                      <div className="text-3xl font-bold text-blue-600 mb-2">{trip.price} TND</div>
                      <Button
                        onClick={handleBookClick}
                        disabled={trip.available_seats === 0}
                        variant={trip.available_seats === 0 ? "secondary" : "default"}
                      >
                        {trip.available_seats === 0 ? "Sold Out" : "Login to Book"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!selectedTrip && !reservation && trips.length === 0 && travelDate && (
          <div className="text-center text-gray-600 py-12">
            <Bus className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <p>No trips found. Try different search criteria.</p>
          </div>
        )}
      </main>
    </div>
  )
}
