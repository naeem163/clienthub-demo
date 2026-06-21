'use server'
import { AuthError } from 'next-auth'
import { hashSync } from 'bcryptjs'
import { signIn, signOut } from '@/auth'
import { prisma } from '@/lib/db'
import { SignupFormSchema, LoginFormSchema } from '@/lib/definitions'
import type { SignupFormState, LoginFormState } from '@/lib/definitions'

export async function signup(state: SignupFormState, formData: FormData): Promise<SignupFormState> {
  const validated = SignupFormSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors }
  }

  const { name, email, password } = validated.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { message: 'An account with this email already exists.' }
  }

  await prisma.user.create({
    data: { name, email, password: hashSync(password, 10) },
  })

  try {
    await signIn('credentials', { email, password, redirectTo: '/dashboard' })
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: 'Account created but sign-in failed. Please log in.' }
    }
    throw error
  }
}

export async function login(state: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const validated = LoginFormSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors }
  }

  try {
    await signIn('credentials', {
      email: validated.data.email,
      password: validated.data.password,
      redirectTo: '/dashboard',
    })
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: 'Invalid email or password.' }
    }
    throw error
  }
}

export async function signInWithGoogle(): Promise<void> {
  await signIn('google', { redirectTo: '/dashboard' })
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: '/auth/login' })
}
