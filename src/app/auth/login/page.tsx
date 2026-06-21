import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import LoginForm from '@/components/LoginForm'

export const metadata = { title: 'Log in — ClientHub' }

const AUTH_ERRORS: Record<string, string> = {
  OAuthAccountNotLinked:
    'This email is already registered with a password. Sign in with your email and password instead.',
  OAuthSignInError: 'Google sign-in failed. Please try again.',
  Configuration: 'A server configuration error occurred.',
  AccessDenied: 'Access was denied.',
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Log in to your ClientHub account</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <AuthError searchParams={searchParams} />
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  )
}

async function AuthError({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  if (!error) return null
  const message = AUTH_ERRORS[error] ?? `Sign-in error: ${error}`
  return (
    <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{message}</p>
  )
}
