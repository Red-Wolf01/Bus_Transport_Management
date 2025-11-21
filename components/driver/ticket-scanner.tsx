"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, XCircle, AlertCircle, ScanLine, Loader2 } from "lucide-react"

interface VerificationResult {
  valid: boolean
  error?: string
  reservation?: {
    ticket_code: string
    seat_number: number
    status: string
    passenger_name: string
    passenger_email: string
    departure_time: string
    arrival_time: string
    origin: string
    destination: string
    bus_number: string
    scanned_at?: string
  }
}

export function TicketScanner() {
  const [ticketCode, setTicketCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<VerificationResult | null>(null)
  const [scanHistory, setScanHistory] = useState<VerificationResult[]>([])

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

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!ticketCode.trim()) return

    setLoading(true)
    setResult(null)

    try {
      const response = await fetch("/api/reservations/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticket_code: ticketCode.trim(),
          driver_id: 1, // In production, get from auth session
        }),
      })

      const data = await response.json()

      setResult(data)
      setScanHistory((prev) => [data, ...prev].slice(0, 10))
      setTicketCode("")
    } catch (error) {
      console.error("[v0] Error verifying ticket:", error)
      setResult({
        valid: false,
        error: "Failed to verify ticket. Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <ScanLine className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">Scan Ticket</h2>
        </div>

        <form onSubmit={handleScan} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ticketCode">Enter Ticket Code</Label>
            <div className="flex gap-3">
              <Input
                id="ticketCode"
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value)}
                placeholder="BUS-XXXXXXXX-XXXX"
                className="font-mono text-lg"
                autoFocus
                disabled={loading}
              />
              <Button type="submit" disabled={loading} size="lg" className="px-8">
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Scan the QR code or enter the ticket code manually</p>
          </div>
        </form>

        {result && (
          <div className="mt-6">
            {result.valid && result.reservation ? (
              <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                <AlertDescription className="ml-2">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-green-900 dark:text-green-100">Ticket Valid</span>
                      <Badge className="bg-green-600 dark:bg-green-700 text-white">
                        {result.reservation.status === "used" ? "Just Scanned" : "Confirmed"}
                      </Badge>
                    </div>

                    <div className="grid md:grid-cols-2 gap-3 pt-3 border-t border-green-200 dark:border-green-800">
                      <div>
                        <p className="text-xs text-green-700 dark:text-green-400">Passenger</p>
                        <p className="font-semibold text-green-900 dark:text-green-100">
                          {result.reservation.passenger_name}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-green-700 dark:text-green-400">Seat Number</p>
                        <p className="font-semibold text-green-900 dark:text-green-100">
                          #{result.reservation.seat_number}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-green-700 dark:text-green-400">Route</p>
                        <p className="font-semibold text-green-900 dark:text-green-100">
                          {result.reservation.origin} → {result.reservation.destination}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-green-700 dark:text-green-400">Departure</p>
                        <p className="font-semibold text-green-900 dark:text-green-100">
                          {formatDateTime(result.reservation.departure_time)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-green-700 dark:text-green-400">Bus Number</p>
                        <p className="font-semibold text-green-900 dark:text-green-100">
                          {result.reservation.bus_number}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-green-700 dark:text-green-400">Ticket Code</p>
                        <p className="font-mono text-xs font-semibold text-green-900 dark:text-green-100">
                          {result.reservation.ticket_code}
                        </p>
                      </div>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            ) : result.error?.includes("already used") ? (
              <Alert className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <AlertDescription className="ml-2">
                  <div className="space-y-2">
                    <span className="text-lg font-semibold text-yellow-900 dark:text-yellow-100">
                      Ticket Already Used
                    </span>
                    {result.reservation && (
                      <div className="pt-2 border-t border-yellow-200 dark:border-yellow-800">
                        <p className="text-sm text-yellow-800 dark:text-yellow-200">
                          This ticket was already scanned for{" "}
                          <span className="font-semibold">{result.reservation.passenger_name}</span>
                          {result.reservation.scanned_at && (
                            <span> at {formatDateTime(result.reservation.scanned_at)}</span>
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                <AlertDescription className="ml-2">
                  <div className="space-y-1">
                    <span className="text-lg font-semibold text-red-900 dark:text-red-100">Invalid Ticket</span>
                    <p className="text-sm text-red-800 dark:text-red-200">
                      {result.error || "This ticket is not valid."}
                    </p>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </Card>

      {scanHistory.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Scans</h3>
          <div className="space-y-3">
            {scanHistory.map((scan, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div className="flex items-center gap-3">
                  {scan.valid ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  )}
                  <div>
                    {scan.reservation && (
                      <>
                        <p className="font-medium text-foreground">{scan.reservation.passenger_name}</p>
                        <p className="text-xs text-muted-foreground">
                          Seat #{scan.reservation.seat_number} • {scan.reservation.ticket_code}
                        </p>
                      </>
                    )}
                    {!scan.valid && <p className="text-sm text-muted-foreground">{scan.error}</p>}
                  </div>
                </div>
                <Badge variant={scan.valid ? "default" : "destructive"}>{scan.valid ? "Valid" : "Invalid"}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
