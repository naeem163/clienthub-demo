import { getUser } from '@/lib/dal'
import { logout } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'

export const metadata = { title: 'Dashboard — ClientHub' }

export default async function DashboardPage() {
  const user = await getUser()

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Welcome, {user?.name}</h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <form action={logout}>
            <Button variant="outline" type="submit">
              Log out
            </Button>
          </form>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-border p-6">
            <h2 className="mb-1 font-medium">Leads</h2>
            <p className="text-sm text-muted-foreground">No leads yet.</p>
          </div>
          <div className="rounded-xl border border-border p-6">
            <h2 className="mb-1 font-medium">Bookings</h2>
            <p className="text-sm text-muted-foreground">No bookings yet.</p>
          </div>
        </div>
      </div>
    </main>
  )
}
