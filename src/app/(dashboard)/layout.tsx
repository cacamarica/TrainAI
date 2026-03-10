import Link from 'next/link'
import { BarChart2, MessageSquare, LayoutDashboard } from 'lucide-react'

const NAV = [
  { href: '/dashboard', icon: MessageSquare, label: 'Chat' },
  { href: '/dashboard/builder', icon: LayoutDashboard, label: 'Builder' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <aside className="flex w-56 flex-col border-r border-gray-200 bg-white">
        <div className="flex items-center gap-2 px-4 py-4 border-b border-gray-100">
          <BarChart2 className="h-5 w-5 text-brand-600" />
          <span className="font-bold text-gray-800 tracking-tight">TrainAI</span>
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          {NAV.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-gray-100 px-4 py-3">
          <p className="text-xs text-gray-400">Powered by n8n + Supabase</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {children}
      </main>
    </div>
  )
}
