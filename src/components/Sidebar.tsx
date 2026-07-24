import Link from 'next/link'

const navItems = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/accounts', label: 'Accounts', icon: '🏢' },
  { href: '/people', label: 'People', icon: '👤' },
  { href: '/digest', label: 'Daily Digest', icon: '📰' },
]

export default function Sidebar() {
  return (
    <aside className="w-56 border-r bg-muted/30 p-4 flex flex-col gap-2">
      <div className="font-bold text-lg mb-4">SalesDay</div>
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href} className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted text-sm">
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
