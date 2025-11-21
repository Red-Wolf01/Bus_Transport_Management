import { TicketScanner } from "@/components/driver/ticket-scanner"
import { ScanLine } from "lucide-react"

export default function DriverPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ScanLine className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Driver Portal</h1>
            </div>
            <a href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Back to Home
            </a>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <TicketScanner />
      </main>
    </div>
  )
}
