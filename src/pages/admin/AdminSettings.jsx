import { useNavigate } from 'react-router-dom'
import { Users, UserPlus, Calendar, FileBarChart, Pill, Activity, FileText, ChevronRight, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import toast from 'react-hot-toast'

export default function AdminSettings() {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  const menuItems = [
    { icon: Users, label: 'Staff Management', path: '/admin/staff' },
    { icon: UserPlus, label: 'Assign Children', path: '/admin/assign' },
    { icon: Calendar, label: 'Shift Scheduling', path: '/admin/shifts' },
    { icon: FileBarChart, label: 'Reports', path: '/admin/reports' },
    { icon: Pill, label: 'Medication Overview', path: '/admin/medications' },
    { icon: Activity, label: 'Activity Log', path: '/admin/activity-log' },
    { icon: FileText, label: 'All Notes', path: '/admin/notes' },
  ]

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out')
    navigate('/login')
  }

  return (
    <Layout role="admin">
      <div className="px-5 pt-14 pb-4">
        <h1 className="font-heading font-extrabold text-2xl mb-6">Settings</h1>

        <div className="bg-card rounded-2xl p-5 mb-6" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <h2 className="font-heading font-bold text-lg">Village Home Care</h2>
          <p className="text-sm text-text-secondary mt-1">Children's Residential Care Management</p>
        </div>

        <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted ml-2 mb-2">Management</p>
        <div className="bg-card rounded-2xl overflow-hidden mb-6" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          {menuItems.map((item, i) => (
            <button key={item.path} onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left ${i > 0 ? 'bg-card' : ''}`}>
              <div className="w-8 h-8 rounded-xl bg-section flex items-center justify-center">
                <item.icon size={16} className="text-text-secondary" />
              </div>
              <span className="flex-1 text-sm font-medium">{item.label}</span>
              <ChevronRight size={16} className="text-text-muted" />
            </button>
          ))}
        </div>

        <button onClick={handleSignOut}
          className="w-full py-3.5 rounded-2xl bg-danger/10 text-danger font-heading font-bold text-sm">
          Sign Out
        </button>

        <p className="text-center text-xs text-text-muted mt-6">Village Home Care v1.0</p>
      </div>
    </Layout>
  )
}
