import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, ClipboardCheck, ShieldAlert, Pill } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { subDays, subWeeks, subMonths, format } from 'date-fns'

export default function Reports() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState('daily')
  const [stats, setStats] = useState({ notes: 0, concerns: 0, tasksCompleted: 0, medCompliance: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchStats() }, [period])

  const fetchStats = async () => {
    setLoading(true)
    const now = new Date()
    let since
    if (period === 'daily') since = subDays(now, 1)
    else if (period === 'weekly') since = subWeeks(now, 1)
    else since = subMonths(now, 1)

    const sinceStr = since.toISOString()

    const [notesRes, concernsRes, tasksRes, completedRes] = await Promise.all([
      supabase.from('notes').select('id', { count: 'exact', head: true }).gte('created_at', sinceStr),
      supabase.from('concerns').select('id', { count: 'exact', head: true }).gte('created_at', sinceStr),
      supabase.from('tasks').select('id', { count: 'exact', head: true }).gte('created_at', sinceStr),
      supabase.from('tasks').select('id', { count: 'exact', head: true }).gte('created_at', sinceStr).eq('is_completed', true),
    ])

    const total = tasksRes.count || 0
    const completed = completedRes.count || 0

    setStats({
      notes: notesRes.count || 0,
      concerns: concernsRes.count || 0,
      tasksCompleted: completed,
      medCompliance: total > 0 ? Math.round((completed / total) * 100) : 100,
    })
    setLoading(false)
  }

  const periods = ['daily', 'weekly', 'monthly']
  const cards = [
    { label: 'Total Notes', value: stats.notes, icon: FileText, bg: 'bg-primary/10', color: 'text-primary' },
    { label: 'Total Concerns', value: stats.concerns, icon: ShieldAlert, bg: 'bg-danger/10', color: 'text-danger' },
    { label: 'Tasks Completed', value: stats.tasksCompleted, icon: ClipboardCheck, bg: 'bg-success/10', color: 'text-success' },
    { label: 'Compliance', value: `${stats.medCompliance}%`, icon: Pill, bg: 'bg-purple/10', color: 'text-purple' },
  ]

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">Reports</h1>
        </div>

        <div className="flex gap-2 mb-6">
          {periods.map((p) => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-5 py-2 rounded-full text-xs font-semibold capitalize transition-colors ${period === p ? 'bg-primary text-white' : 'bg-section text-text-secondary'}`}>
              {p}
            </button>
          ))}
        </div>

        {loading ? <LoadingSpinner /> : (
          <>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {cards.map((c) => (
                <div key={c.label} className="bg-card rounded-2xl p-4" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                  <div className={`w-10 h-10 rounded-2xl ${c.bg} flex items-center justify-center mb-3`}>
                    <c.icon size={20} className={c.color} />
                  </div>
                  <p className="font-heading font-extrabold text-2xl">{c.value}</p>
                  <p className="text-xs text-text-secondary mt-0.5">{c.label}</p>
                </div>
              ))}
            </div>

            <button onClick={() => toast('Report generation coming soon', { icon: '📊' })}
              className="w-full py-3.5 rounded-2xl text-white font-heading font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #ffa500, #e09000)' }}>
              Generate Report
            </button>
          </>
        )}
      </div>
    </div>
  )
}
