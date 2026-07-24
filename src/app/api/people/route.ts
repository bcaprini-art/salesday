import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const url = new URL(req.url)
  const accountId = url.searchParams.get('accountId')

  const where: any = { userId: user.id }
  if (accountId) where.accountId = accountId

  const people = await prisma.person.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { account: { select: { name: true } } },
  })

  return NextResponse.json(people)
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await req.json()
  const person = await prisma.person.create({
    data: { ...body, userId: user.id },
  })

  return NextResponse.json(person)
}
