import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Users, CheckSquare, AlertTriangle, CheckCircle2, Clock, ChevronRight } from 'lucide-react'
import { format, differenceInYears } from 'date-fns'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ children: 0, tasksToday: 0, openConcerns: 0, completed: 0 })
  const [notifCount, setNotifCount] = useState(0)
  const [tasks, setTasks] = useState([])
  const [children, setChildren] = useState([])

  const today = format(new Date(), 'yyyy-MM-dd')

  useEffect(() => {
    if (!user) return
    fetchData()
  }, [user])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [
        { count: childrenCount },
        { count: tasksTodayCount },
        { count: openConcernsCount },
        { count: completedCount },
        { count: unreadNotifs },
        { data: priorityTasks },
        { data: myChildren },
      ] = await Promise.all([
        supabase.from('children').select('*', { count: 'exact', head: true }).eq('key_worker_id', user.id),
        supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('task_date', today).eq('assigned_to', user.id),
        supabase.from('concerns').select('*', { count: 'exact', head: true }).eq('status', 'open'),
        supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('task_date', today).eq('assigned_to', user.id).eq('is_completed', true),
        supabase.from('notifications').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('read', false),
        supabase
          .from('tasks')
          .select('*, children(id, full_name)')
          .eq('task_date', today)
          .eq('assigned_to', user.id)
          .eq('is_completed', false)
          .order('task_time', { ascending: true })
          .limit(5),
        supabase.from('children').select('*').eq('key_worker_id', user.id),
      ])

      setStats({
        children: childrenCount || 0,
        tasksToday: tasksTodayCount || 0,
        openConcerns: openConcernsCount || 0,
        completed: completedCount || 0,
      })
      setNotifCount(unreadNotifs || 0)
      setTasks(priorityTasks || [])
      setChildren(myChildren || [])
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleTask = async (taskId, currentStatus) => {
    const newStatus = !currentStatus
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    setStats((prev) => ({
      ...prev,
      completed: newStatus ? prev.completed + 1 : prev.completed - 1,
    }))
    await supabase.from('tasks').update({ is_completed: newStatus }).eq('id', taskId)
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const firstName = profile?.full_name?.split(' ')[0] || 'there'

  const statCards = [
    { label: 'Children', value: stats.children, bg: 'bg-primary', icon: Users },
    { label: 'Tasks Today', value: stats.tasksToday, bg: 'bg-orange', icon: CheckSquare },
    { label: 'Open Concerns', value: stats.openConcerns, bg: 'bg-purple', icon: AlertTriangle },
    { label: 'Completed', value: stats.completed, bg: 'bg-success', icon: CheckCircle2 },
  ]

  const typeBadgeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'medication': return 'bg-danger/10 text-danger'
      case 'appointment': return 'bg-primary/10 text-primary'
      case 'routine': return 'bg-success/10 text-success'
      default: return 'bg-section text-text-secondary'
    }
  }

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-heading font-extrabold text-2xl text-text-primary">
              {getGreeting()}, {firstName}
            </h1>
            <p className="text-sm text-text-secondary mt-0.5">{format(new Date(), 'EEEE, MMMM d')}</p>
          </div>
          <button
            onClick={() => navigate('/staff/notifications')}
            className="relative w-11 h-11 rounded-2xl bg-card flex items-center justify-center"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <Bell size={20} className="text-text-primary" />
            {notifCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center">
                {notifCount > 9 ? '9+' : notifCount}
              </span>
            )}
          </button>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading dashboard..." />
        ) : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {statCards.map((s) => (
                <div
                  key={s.label}
                  className={`${s.bg} rounded-[1.5rem] p-4 text-white`}
                  style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                >
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                    <s.icon size={18} />
                  </div>
                  <p className="text-2xl font-heading font-extrabold">{s.value}</p>
                  <p className="text-sm opacity-85 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Priority Tasks */}
            <div className="mb-8">
              <h2 className="font-heading font-bold text-lg text-text-primary mb-3">Priority Tasks</h2>
              {tasks.length === 0 ? (
                <EmptyState icon={CheckCircle2} title="All caught up!" message="No pending tasks for today." />
              ) : (
                <div className="flex flex-col gap-3">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-card rounded-[1.5rem] p-4 flex items-start gap-3"
                      style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                    >
                      <button
                        onClick={() => toggleTask(task.id, task.is_completed)}
                        className="mt-0.5 w-6 h-6 rounded-lg bg-section flex items-center justify-center shrink-0"
                      >
                        {task.is_completed && <CheckCircle2 size={18} className="text-success" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="font-heading font-semibold text-sm text-text-primary">{task.title}</p>
                        <p className="text-xs text-text-secondary mt-0.5">{task.children?.full_name}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {task.task_time && (
                            <span className="flex items-center gap-1 text-xs text-text-muted">
                              <Clock size={12} /> {task.task_time?.slice(0, 5)}
                            </span>
                          )}
                          {task.type && (
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${typeBadgeColor(task.type)}`}>
                              {task.type}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Children in Your Care */}
            <div className="mb-6">
              <h2 className="font-heading font-bold text-lg text-text-primary mb-3">Children in Your Care</h2>
              {children.length === 0 ? (
                <EmptyState icon={Users} title="No children assigned" message="Children assigned to you will appear here." />
              ) : (
                <div className="flex flex-col gap-3">
                  {children.map((child) => {
                    const age = child.dob ? differenceInYears(new Date(), new Date(child.dob)) : null
                    return (
                      <button
                        key={child.id}
                        onClick={() => navigate(`/staff/children/${child.id}`)}
                        className="bg-card rounded-[1.5rem] p-4 flex items-center gap-3 w-full text-left"
                        style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                      >
                        <Avatar name={child.full_name} size={44} />
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-semibold text-sm text-text-primary">{child.full_name}</p>
                          {age !== null && <p className="text-xs text-text-secondary">{age} years old</p>}
                        </div>
                        <ChevronRight size={18} className="text-text-muted" />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
