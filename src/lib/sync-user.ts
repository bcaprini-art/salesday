import { prisma } from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

export async function syncUser() {
  const { userId } = await auth()
  if (!userId) return null

  const existing = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (existing) return existing

  // User doesn't exist yet — create them
  return prisma.user.create({
    data: { clerkId: userId, email: '' },
  })
}
