import { useLocation, useNavigate } from 'react-router-dom'
import { Home, CheckSquare, Plus, Inbox, User, LayoutDashboard, Users, ShieldAlert, MessageSquare, Settings } from 'lucide-react'

const staffTabs = [
  { path: '/staff', icon: Home, label: 'Home' },
  { path: '/staff/tasks', icon: CheckSquare, label: 'Tasks' },
  { path: '/staff/notes/add', icon: Plus, label: 'Add', fab: true },
  { path: '/staff/messages', icon: Inbox, label: 'Inbox' },
  { path: '/staff/account', icon: User, label: 'Account' },
]

const adminTabs = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/admin/children', icon: Users, label: 'Children' },
  { path: '/admin/concerns', icon: ShieldAlert, label: 'Concerns' },
  { path: '/admin/messages', icon: MessageSquare, label: 'Messages' },
  { path: '/admin/settings', icon: Settings, label: 'Settings' },
]

export default function BottomNav({ role }) {
  const location = useLocation()
  const navigate = useNavigate()
  const tabs = role === 'admin' ? adminTabs : staffTabs

  const isActive = (path) => {
    if (path === '/staff' || path === '/admin') return location.pathname === path
    return location.pathname.startsWith(path)
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-50">
      <nav
        className="flex items-center justify-around rounded-[1.5rem] px-2 py-2"
        style={{
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0px 12px 32px rgba(25,28,30,0.1)',
        }}
      >
        {tabs.map((tab) => {
          const active = isActive(tab.path)
          const Icon = tab.icon

          if (tab.fab) {
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className="flex items-center justify-center w-12 h-12 rounded-full bg-orange text-white -mt-6"
                style={{ boxShadow: '0 4px 16px rgba(255,165,0,0.4)' }}
              >
                <Icon size={24} />
              </button>
            )
          }

          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl transition-all ${
                active ? 'text-primary' : 'text-text-muted'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
              <span className="text-[10px] font-semibold">{tab.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
