import cron from 'node-cron'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function generateDigestsForAllUsers() {
  console.log(`[${new Date().toISOString()}] Starting daily digest generation...`)

  const users = await prisma.user.findMany()
  console.log(`Found ${users.length} users`)

  for (const user of users) {
    try {
      // Call the internal API via fetch (localhost)
      const res = await fetch(`http://localhost:3000/api/digest/today`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // In production, this would use an internal service token
        },
      })

      if (res.ok) {
        const data = await res.json()
        console.log(`✓ Digest generated for ${user.email} — ${data.accounts?.length || 0} accounts`)
      } else {
        console.error(`✗ Failed for ${user.email}: ${res.status}`)
      }
    } catch (err) {
      console.error(`✗ Error for ${user.email}:`, err)
    }
  }

  console.log(`[${new Date().toISOString()}] Digest generation complete`)
}

// Schedule: every day at 7:00 AM
cron.schedule('0 7 * * *', () => {
  generateDigestsForAllUsers()
})

console.log('SalesIntel Worker started. Scheduled: daily at 7:00 AM')
console.log('Press Ctrl+C to stop')

// Keep process alive
process.on('SIGINT', () => {
  console.log('Shutting down...')
  prisma.$disconnect()
  process.exit(0)
})
