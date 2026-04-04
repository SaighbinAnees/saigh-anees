import { useNavigate } from 'react-router-dom'
import { User, Lock, Activity, CalendarOff, HelpCircle, ChevronRight, LogOut } from 'lucide-react'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import { useAuth } from '../../hooks/useAuth'

const menuItems = [
  { icon: User, label: 'Personal Information', path: '/staff/account/personal' },
  { icon: Lock, label: 'Update Password', path: '/staff/account/password' },
  { icon: Activity, label: 'My Activity', path: '/staff/account/activity' },
  { icon: CalendarOff, label: 'Time Off Requests', path: '/staff/account/time-off' },
  { icon: HelpCircle, label: 'Help Centre', path: '/staff/account/help' },
]

export default function Account() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Profile Card */}
        <div
          className="bg-card rounded-[1.5rem] p-6 flex flex-col items-center mb-8"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <Avatar name={profile?.full_name || 'User'} size={64} className="mb-3" />
          <h1 className="font-heading font-extrabold text-xl text-text-primary">
            {profile?.full_name || 'User'}
          </h1>
          <span className="bg-primary/10 text-primary text-xs font-semibold px-4 py-1 rounded-full mt-2 capitalize">
            {profile?.role || 'staff'}
          </span>
          <p className="text-sm text-text-secondary mt-2">{user?.email}</p>
        </div>

        {/* Account Settings */}
        <p className="text-[10px] font-semibold text-text-muted uppercase tracking-widest mb-3 px-1">
          Account Settings
        </p>
        <div className="flex flex-col gap-2 mb-8">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="bg-card rounded-[1.5rem] p-4 flex items-center gap-3 w-full text-left"
              style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
            >
              <div className="w-10 h-10 rounded-2xl bg-section flex items-center justify-center shrink-0">
                <item.icon size={20} className="text-text-secondary" />
              </div>
              <span className="flex-1 font-heading font-semibold text-sm text-text-primary">
                {item.label}
              </span>
              <ChevronRight size={18} className="text-text-muted" />
            </button>
          ))}
        </div>

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className="w-full bg-danger/10 text-danger font-heading font-bold text-sm rounded-[1.5rem] p-4 flex items-center justify-center gap-2 mb-6"
        >
          <LogOut size={18} />
          Sign Out
        </button>

        {/* Footer */}
        <p className="text-center text-xs text-text-muted pb-4">Village Home Care v1.0</p>
      </div>
    </Layout>
  )
}
