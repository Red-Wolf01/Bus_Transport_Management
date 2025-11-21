import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { MyTicketsList } from "@/components/tickets/my-tickets-list"
import { Bus, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function MyTicketsPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bus className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground">My Tickets</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">{user.full_name}</span>
              <form action="/api/auth/logout" method="POST">
                <Button variant="ghost" size="sm" type="submit">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <MyTicketsList userId={user.id} />
      </main>
    </div>
  )
}
