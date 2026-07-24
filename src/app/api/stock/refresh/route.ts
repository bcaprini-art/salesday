import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { fetchAndStoreStockData } from '@/lib/stock/stock-fetcher'

export async function POST() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const accounts = await prisma.account.findMany({ where: { userId: user.id, isPublic: true, ticker: { not: null } } })
  let total = 0
  for (const account of accounts) {
    if (account.ticker) {
      const count = await fetchAndStoreStockData(account.ticker, account.id)
      if (count) total += count
    }
  }
  return NextResponse.json({ success: true, stockDaysAdded: total })
}
