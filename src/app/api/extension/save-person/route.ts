import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  // Support both API key auth (from extension) and session auth (from web)
  const apiKey = req.headers.get('x-api-key')
  let userId: string | null = null

  if (apiKey) {
    const user = await prisma.user.findFirst({ where: { id: apiKey } })
    if (!user) return NextResponse.json({ error: 'Invalid API key' }, { status: 401 })
    userId = user.id
  } else {
    const session = await auth()
    if (!session.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const user = await prisma.user.findUnique({ where: { clerkId: session.userId } })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    userId = user.id
  }

  const body = await req.json()
  const { name, title, company, linkedinUrl } = body

  if (!name) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  }

  // Find or create the account by company name
  let accountId: string | null = null
  if (company) {
    const existing = await prisma.account.findFirst({
      where: { userId, name: { equals: company, mode: 'insensitive' } },
    })
    if (existing) {
      accountId = existing.id
    } else {
      const newAccount = await prisma.account.create({
        data: { userId, name: company },
      })
      accountId = newAccount.id
    }
  }

  // Create the person
  const person = await prisma.person.create({
    data: {
      userId,
      accountId: accountId ?? undefined,
      name,
      title: title || null,
      linkedinUrl: linkedinUrl || null,
    },
  })

  return NextResponse.json(person)
}
