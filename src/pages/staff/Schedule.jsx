import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, Sun, Moon, Sunset } from 'lucide-react'
import { format, startOfWeek, addDays, isToday, isSameDay, isWithinInterval, parse } from 'date-fns'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

const shiftConfig = {
  Morning: { icon: Sun, time: '07:00 - 14:00', color: 'bg-orange/10 text-orange' },
  Late: { icon: Sunset, time: '14:00 - 21:00', color: 'bg-primary/10 text-primary' },
  Night: { icon: Moon, time: '21:00 - 07:00', color: 'bg-purple/10 text-purple' },
}

export default function Schedule() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [shifts, setShifts] = useState([])
  const [weeklyStats, setWeeklyStats] = useState({ hours: 0, openTasks: 0, coverage: 0 })

  const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(monday, i))

  useEffect(() => {
    if (!user) return
    fetchShifts()
  }, [user, selectedDate])

  useEffect(() => {
    if (!user) return
    fetchWeeklyStats()
  }, [user])

  const fetchShifts = async () => {
    setLoading(true)
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      const { data, error } = await supabase
        .from('shifts')
        .select('*, profiles:shift_staff(profile_id, profiles(id, full_name)), shift_children(child_id, children(id, full_name))')
        .eq('shift_date', dateStr)
        .order('shift_type', { ascending: true })
      if (error) throw error
      setShifts(data || [])
    } catch (err) {
      console.error('Error fetching shifts:', err)
      setShifts([])
    } finally {
      setLoading(false)
    }
  }

  const fetchWeeklyStats = async () => {
    try {
      const weekStart = format(monday, 'yyyy-MM-dd')
      const weekEnd = format(addDays(monday, 6), 'yyyy-MM-dd')
      const { count: shiftCount } = await supabase
        .from('shifts')
        .select('*', { count: 'exact', head: true })
        .gte('shift_date', weekStart)
        .lte('shift_date', weekEnd)

      const { count: taskCount } = await supabase
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('assigned_to', user.id)
        .eq('is_completed', false)
        .gte('task_date', weekStart)
        .lte('task_date', weekEnd)

      setWeeklyStats({
        hours: (shiftCount || 0) * 7,
        openTasks: taskCount || 0,
        coverage: Math.min(100, Math.round(((shiftCount || 0) / 21) * 100)),
      })
    } catch (err) {
      console.error('Error fetching weekly stats:', err)
    }
  }

  const isShiftActive = (shiftType) => {
    if (!isToday(selectedDate)) return false
    const now = new Date()
    const hour = now.getHours()
    switch (shiftType) {
      case 'Morning': return hour >= 7 && hour < 14
      case 'Late': return hour >= 14 && hour < 21
      case 'Night': return hour >= 21 || hour < 7
      default: return false
    }
  }

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <ArrowLeft size={20} className="text-text-primary" />
          </button>
          <h1 className="font-heading font-extrabold text-2xl text-text-primary">Shift Schedule</h1>
        </div>

        {/* Week Calendar */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 -mx-5 px-5 scrollbar-hide">
          {weekDays.map((day) => {
            const selected = isSameDay(day, selectedDate)
            const today = isToday(day)
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={`flex flex-col items-center py-3 px-4 rounded-[1.5rem] shrink-0 transition-colors ${
                  selected
                    ? 'bg-primary text-white'
                    : today
                    ? 'bg-primary/10 text-primary'
                    : 'bg-card text-text-secondary'
                }`}
                style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)', minWidth: '4rem' }}
              >
                <span className="text-[10px] font-semibold uppercase">{format(day, 'EEE')}</span>
                <span className="text-lg font-heading font-bold mt-1">{format(day, 'd')}</span>
              </button>
            )
          })}
        </div>

        <p className="text-sm text-text-secondary mb-4 font-semibold">
          {format(selectedDate, 'EEEE, MMMM d')}
        </p>

        {/* Shifts */}
        {loading ? (
          <LoadingSpinner text="Loading shifts..." />
        ) : shifts.length === 0 ? (
          <EmptyState icon={Clock} title="No shifts scheduled" message="No shifts found for this date." />
        ) : (
          <div className="flex flex-col gap-3 mb-8">
            {shifts.map((shift) => {
              const config = shiftConfig[shift.shift_type] || shiftConfig.Morning
              const ShiftIcon = config.icon
              const active = isShiftActive(shift.shift_type)
              const staffMembers = shift.profiles?.map((s) => s.profiles).filter(Boolean) || []
              const childrenList = shift.shift_children?.map((c) => c.children).filter(Boolean) || []

              return (
                <div
                  key={shift.id}
                  className="bg-card rounded-[1.5rem] p-4"
                  style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${config.color}`}>
                        <ShiftIcon size={20} />
                      </div>
                      <div>
                        <p className="font-heading font-semibold text-sm text-text-primary">
                          {shift.shift_type} Shift
                        </p>
                        <p className="text-xs text-text-muted">{config.time}</p>
                      </div>
                    </div>
                    {active && (
                      <span className="bg-success/10 text-success text-[10px] font-bold px-3 py-1 rounded-full">
                        Active
                      </span>
                    )}
                  </div>

                  {staffMembers.length > 0 && (
                    <div className="mb-3">
                      <p className="text-[10px] text-text-muted uppercase font-semibold mb-2">Staff</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {staffMembers.map((s) => (
                          <div key={s.id} className="flex items-center gap-1.5">
                            <Avatar name={s.full_name} size={24} />
                            <span className="text-xs text-text-secondary">{s.full_name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {childrenList.length > 0 && (
                    <div>
                      <p className="text-[10px] text-text-muted uppercase font-semibold mb-2">Children</p>
                      <div className="flex flex-wrap gap-1.5">
                        {childrenList.map((c) => (
                          <span
                            key={c.id}
                            className="bg-section text-text-secondary text-[10px] font-semibold px-3 py-1 rounded-full"
                          >
                            {c.full_name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Weekly Overview */}
        <div className="mb-6">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">
            Weekly Overview
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Hours', value: `${weeklyStats.hours}h`, bg: 'bg-primary' },
              { label: 'Open Tasks', value: weeklyStats.openTasks, bg: 'bg-orange' },
              { label: 'Coverage', value: `${weeklyStats.coverage}%`, bg: 'bg-success' },
            ].map((stat) => (
              <div
                key={stat.label}
                className={`${stat.bg} rounded-[1.5rem] p-4 text-white text-center`}
                style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
              >
                <p className="text-xl font-heading font-extrabold">{stat.value}</p>
                <p className="text-[10px] opacity-85 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
