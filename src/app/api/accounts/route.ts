import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { enrichAccount } from '@/lib/company-intel'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const accounts = await prisma.account.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(accounts)
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await req.json()
  const account = await prisma.account.create({
    data: { ...body, userId: user.id },
  })

  // Enrich account in background — fire and forget
  if (body.domain) {
    enrichAccount(body.name, body.domain).then(async (intel) => {
      await prisma.account.update({
        where: { id: account.id },
        data: {
          description: intel.description,
          isPublic: intel.isPublic,
          ticker: intel.ticker || account.ticker,
        },
      })
      // Create competitor records
      for (const compName of intel.competitors) {
        await prisma.competitor.create({
          data: { name: compName, accountId: account.id, userId: user.id },
        }).catch(() => {}) // ignore duplicates
      }
    }).catch(console.error)
  }

  return NextResponse.json(account)
}
