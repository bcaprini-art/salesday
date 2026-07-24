import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { generateDailyDigest } from '@/lib/digest/generator'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let digest = await prisma.dailyDigest.findUnique({
    where: { userId_date: { userId: user.id, date: today } },
  })

  if (!digest) {
    // Generate on demand
    const data = await generateDailyDigest(user.id)
    return NextResponse.json(data)
  }

  return NextResponse.json(digest.content)
}
