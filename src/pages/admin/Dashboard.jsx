import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Users, UserCheck, ShieldAlert, CheckCircle, Clock, Activity } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { format } from 'date-fns'

export default function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ children: 0, staff: 0, concerns: 0, completionRate: 0 })
  const [concerns, setConcerns] = useState([])
  const [staffList, setStaffList] = useState([])
  const [activities, setActivities] = useState([])
  const [notifCount, setNotifCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0]

      const [childrenRes, staffRes, concernsRes, tasksRes, completedRes, recentConcernsRes, staffListRes, activityRes, notifRes] = await Promise.all([
        supabase.from('children').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'staff'),
        supabase.from('concerns').select('id', { count: 'exact', head: true }).eq('status', 'open'),
        supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('task_date', today),
        supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('task_date', today).eq('is_completed', true),
        supabase.from('concerns').select('*, children(full_name)').order('created_at', { ascending: false }).limit(3),
        supabase.from('profiles').select('*').eq('role', 'staff').limit(6),
        supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('read', false),
      ])

      const totalTasks = tasksRes.count || 0
      const completedTasks = completedRes.count || 0
      const rate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

      setStats({
        children: childrenRes.count || 0,
        staff: staffRes.count || 0,
        concerns: concernsRes.count || 0,
        completionRate: rate,
      })
      setConcerns(recentConcernsRes.data || [])
      setStaffList(staffListRes.data || [])
      setActivities(activityRes.data || [])
      setNotifCount(notifRes.count || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: 'Total Children', value: stats.children, icon: Users, bg: 'bg-primary', color: 'text-primary' },
    { label: 'Staff on Duty', value: stats.staff, icon: UserCheck, bg: 'bg-purple', color: 'text-purple' },
    { label: 'Open Concerns', value: stats.concerns, icon: ShieldAlert, bg: 'bg-orange', color: 'text-orange' },
    { label: 'Completion Rate', value: `${stats.completionRate}%`, icon: CheckCircle, bg: 'bg-success', color: 'text-success' },
  ]

  const severityColor = (s) => {
    const map = { low: 'bg-orange/10 text-orange', medium: 'bg-amber-100 text-amber-700', high: 'bg-danger/10 text-danger', critical: 'bg-danger text-white' }
    return map[s] || 'bg-section text-text-secondary'
  }

  if (loading) return <Layout role="admin"><LoadingSpinner /></Layout>

  return (
    <Layout role="admin">
      <div className="px-5 pt-14 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-heading font-extrabold text-2xl">Admin Dashboard</h1>
          <button onClick={() => navigate('/admin/notifications')} className="relative p-2">
            <Bell size={22} className="text-text-secondary" />
            {notifCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center">{notifCount}</span>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {statCards.map((s) => (
            <div key={s.label} className="bg-card rounded-[1.5rem] p-4" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
              <div className={`w-10 h-10 rounded-2xl ${s.bg}/10 flex items-center justify-center mb-3`}>
                <s.icon size={20} className={s.color} />
              </div>
              <p className="font-heading font-extrabold text-2xl">{s.value}</p>
              <p className="text-xs text-text-secondary mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <h2 className="font-heading font-bold text-lg mb-3">Recent Concerns</h2>
        <div className="flex flex-col gap-2 mb-6">
          {concerns.length === 0 && <p className="text-sm text-text-muted py-4 text-center">No recent concerns</p>}
          {concerns.map((c) => (
            <button key={c.id} onClick={() => navigate(`/admin/concerns/${c.id}`)} className="bg-card rounded-2xl p-4 text-left w-full" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
              <div className="flex items-center justify-between mb-1">
                <p className="font-heading font-bold text-sm">{c.children?.full_name || 'Unknown'}</p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${severityColor(c.severity)}`}>{c.severity}</span>
              </div>
              <p className="text-xs text-text-secondary line-clamp-1">{c.details}</p>
              <p className="text-[10px] text-text-muted mt-1">{c.created_at ? format(new Date(c.created_at), 'dd MMM yyyy') : ''}</p>
            </button>
          ))}
        </div>

        <h2 className="font-heading font-bold text-lg mb-3">Staff on Duty</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 mb-6">
          {staffList.map((s) => (
            <div key={s.id} className="flex flex-col items-center gap-1 min-w-[60px]">
              <Avatar name={s.full_name || s.email} size={44} />
              <p className="text-[10px] text-text-secondary text-center truncate w-16">{s.full_name || 'Staff'}</p>
            </div>
          ))}
        </div>

        <h2 className="font-heading font-bold text-lg mb-3">Today's Activity</h2>
        <div className="flex flex-col gap-2">
          {activities.length === 0 && <p className="text-sm text-text-muted py-4 text-center">No activity today</p>}
          {activities.map((a) => (
            <div key={a.id} className="bg-card rounded-2xl p-3 flex items-center gap-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Activity size={16} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{a.action || 'Activity'}</p>
                <p className="text-[10px] text-text-muted">{a.created_at ? format(new Date(a.created_at), 'HH:mm') : ''}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
