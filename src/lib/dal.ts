import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/db'

export const verifySession = cache(async () => {
  const session = await auth()
  if (!session?.user?.id) redirect('/auth/login')
  return { isAuth: true, userId: session.user.id }
})

export const getUser = cache(async () => {
  const { userId } = await verifySession()
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true },
  })
})
