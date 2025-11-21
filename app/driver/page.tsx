"use client"

import { TicketScanner } from "@/components/driver/ticket-scanner"
import { ScanLine, LogOut } from "lucide-react"

export default function DriverPage() {
  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    window.location.href = "/"
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ScanLine className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Driver Portal</h1>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <TicketScanner />
      </main>
    </div>
  )
}
