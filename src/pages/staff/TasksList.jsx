import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, CheckCircle2, Circle, Clock, MapPin, ListChecks } from 'lucide-react'
import { format } from 'date-fns'
import Layout from '../../components/Layout'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

const STATUS_FILTERS = ['All', 'Pending', 'Completed']
const TYPE_FILTERS = ['All Types', 'Medication', 'Appointment', 'Routine']

export default function TasksList() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All Types')

  useEffect(() => {
    if (!user) return
    fetchTasks()
  }, [user])

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*, children(id, full_name)')
        .eq('assigned_to', user.id)
        .order('task_date', { ascending: false })
        .order('task_time', { ascending: true })

      if (error) throw error
      setTasks(data || [])
    } catch (err) {
      console.error('Tasks fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredTasks = useMemo(() => {
    let result = tasks

    if (statusFilter === 'Pending') {
      result = result.filter((t) => !t.is_completed)
    } else if (statusFilter === 'Completed') {
      result = result.filter((t) => t.is_completed)
    }

    if (typeFilter !== 'All Types') {
      result = result.filter((t) => t.type?.toLowerCase() === typeFilter.toLowerCase())
    }

    return result
  }, [tasks, statusFilter, typeFilter])

  const toggleTask = async (taskId, currentStatus) => {
    const newStatus = !currentStatus
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, is_completed: newStatus } : t))
    )
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ is_completed: newStatus })
        .eq('id', taskId)
      if (error) throw error
    } catch (err) {
      console.error('Failed to toggle task:', err)
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, is_completed: currentStatus } : t))
      )
    }
  }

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
        <h1 className="font-heading font-extrabold text-2xl text-text-primary mb-5">Tasks</h1>

        {/* Status Filter Pills */}
        <div className="flex gap-2 mb-3">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                statusFilter === f ? 'bg-primary text-white' : 'bg-section text-text-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Type Filter Pills */}
        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setTypeFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                typeFilter === f ? 'bg-primary text-white' : 'bg-section text-text-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Tasks List */}
        {loading ? (
          <LoadingSpinner text="Loading tasks..." />
        ) : filteredTasks.length === 0 ? (
          <EmptyState icon={ListChecks} title="No tasks found" message="Tasks will appear here once created." />
        ) : (
          <div className="flex flex-col gap-3 mb-6">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="bg-card rounded-[1.5rem] p-4 flex items-start gap-3"
                style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
              >
                <button
                  onClick={() => toggleTask(task.id, task.is_completed)}
                  className="mt-0.5 shrink-0"
                >
                  {task.is_completed ? (
                    <CheckCircle2 size={22} className="text-success" />
                  ) : (
                    <Circle size={22} className="text-text-muted" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`font-heading font-semibold text-sm truncate ${
                      task.is_completed ? 'text-text-muted line-through' : 'text-text-primary'
                    }`}>
                      {task.title}
                    </p>
                    {task.type && (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${typeBadgeColor(task.type)}`}>
                        {task.type}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5">{task.children?.full_name}</p>
                  <div className="flex items-center gap-3 mt-2">
                    {task.task_time && (
                      <span className="flex items-center gap-1 text-xs text-text-muted">
                        <Clock size={12} /> {task.task_time.slice(0, 5)}
                      </span>
                    )}
                    {task.task_date && (
                      <span className="text-xs text-text-muted">
                        {format(new Date(task.task_date), 'MMM d')}
                      </span>
                    )}
                    {task.location && (
                      <span className="flex items-center gap-1 text-xs text-text-muted">
                        <MapPin size={12} /> {task.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate('/staff/tasks/add')}
        className="fixed bottom-28 right-6 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center z-40"
        style={{ boxShadow: '0 6px 20px rgba(69,132,255,0.4)' }}
      >
        <Plus size={26} />
      </button>
    </Layout>
  )
}
