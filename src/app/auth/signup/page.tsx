import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import SignupForm from '@/components/SignupForm'

export const metadata = { title: 'Sign up — ClientHub' }

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
          <CardDescription>Start managing your leads and bookings</CardDescription>
        </CardHeader>
        <CardContent>
          <SignupForm />
        </CardContent>
      </Card>
    </main>
  )
}
