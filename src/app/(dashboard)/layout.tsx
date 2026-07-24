import { UserButton } from '@clerk/nextjs'
import Sidebar from '@/components/Sidebar'
import { syncUser } from '@/lib/sync-user'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await syncUser()

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <header className="h-14 border-b flex items-center justify-end px-6">
          <UserButton />
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}
