"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Search } from "lucide-react"
import { TripResults } from "@/components/trip-results"

export function TripSearch() {
  const [origin, setOrigin] = useState("")
  const [destination, setDestination] = useState("")
  const [date, setDate] = useState("")
  const [showResults, setShowResults] = useState(false)

  const handleSearch = (e: any) => {
    e.preventDefault()
    if (origin && destination && date) {
      setShowResults(true)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="p-6 bg-card shadow-lg">
        <form onSubmit={handleSearch} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="origin">From</Label>
              <Input
                id="origin"
                placeholder="Departure city"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">To</Label>
              <Input
                id="destination"
                placeholder="Arrival city"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Travel Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              required
            />
          </div>

          <Button type="submit" className="w-full" size="lg">
            <Search className="mr-2 h-4 w-4" />
            Search Trips
          </Button>
        </form>
      </Card>

      {showResults && <TripResults origin={origin} destination={destination} date={date} />}
    </div>
  )
}
