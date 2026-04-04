import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { format, startOfWeek, addDays } from 'date-fns'

export default function ShiftScheduling() {
  const navigate = useNavigate()
  const [shifts, setShifts] = useState([])
  const [staff, setStaff] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ staff_id: '', shift_type: 'Morning', shift_date: format(new Date(), 'yyyy-MM-dd'), start_time: '07:00', end_time: '15:00' })
  const [saving, setSaving] = useState(false)

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [{ data: s }, { data: st }] = await Promise.all([
      supabase.from('shifts').select('*, profiles:staff_id(full_name)').order('shift_date'),
      supabase.from('profiles').select('id, full_name').eq('role', 'staff'),
    ])
    setShifts(s || [])
    setStaff(st || [])
    setLoading(false)
  }

  const dayShifts = shifts.filter((s) => s.shift_date === format(selectedDate, 'yyyy-MM-dd'))

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.staff_id) { toast.error('Select a staff member'); return }
    setSaving(true)
    try {
      const { error } = await supabase.from('shifts').insert(form)
      if (error) throw error
      toast.success('Shift created')
      setShowForm(false)
      await fetchData()
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const shiftTypeColors = { Morning: 'bg-orange/10 text-orange', Late: 'bg-purple/10 text-purple', Night: 'bg-primary/10 text-primary' }
  const inputCls = 'w-full px-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors'

  if (loading) return <div className="min-h-dvh bg-base max-w-md mx-auto"><LoadingSpinner /></div>

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">Shift Scheduling</h1>
        </div>

        <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1">
          {weekDays.map((d) => {
            const isSelected = format(d, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
            const isToday = format(d, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
            return (
              <button key={d.toISOString()} onClick={() => setSelectedDate(d)}
                className={`flex flex-col items-center px-3 py-2 rounded-2xl min-w-[48px] transition-colors ${isSelected ? 'bg-primary text-white' : isToday ? 'bg-primary/10 text-primary' : 'bg-section text-text-secondary'}`}>
                <span className="text-[10px] font-semibold">{format(d, 'EEE')}</span>
                <span className="text-sm font-bold">{format(d, 'd')}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading font-bold text-base">{format(selectedDate, 'EEEE, dd MMM')}</h2>
          <button onClick={() => setShowForm(!showForm)} className="p-2 rounded-xl bg-primary/10 text-primary"><Plus size={18} /></button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="bg-card rounded-2xl p-4 mb-4 flex flex-col gap-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
            <select value={form.staff_id} onChange={(e) => set('staff_id', e.target.value)} className={inputCls}>
              <option value="">Select Staff</option>
              {staff.map((s) => <option key={s.id} value={s.id}>{s.full_name || 'Unnamed'}</option>)}
            </select>
            <div className="flex gap-2">
              {['Morning', 'Late', 'Night'].map((t) => (
                <button key={t} type="button" onClick={() => { set('shift_type', t); set('start_time', t === 'Morning' ? '07:00' : t === 'Late' ? '14:00' : '21:00'); set('end_time', t === 'Morning' ? '15:00' : t === 'Late' ? '21:00' : '07:00') }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold ${form.shift_type === t ? 'bg-primary text-white' : 'bg-section text-text-secondary'}`}>{t}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="time" value={form.start_time} onChange={(e) => set('start_time', e.target.value)} className={inputCls} />
              <input type="time" value={form.end_time} onChange={(e) => set('end_time', e.target.value)} className={inputCls} />
            </div>
            <button type="submit" disabled={saving} className="py-2.5 rounded-xl bg-primary text-white text-sm font-semibold disabled:opacity-60">
              {saving ? 'Creating...' : 'Create Shift'}
            </button>
          </form>
        )}

        {dayShifts.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-8">No shifts scheduled</p>
        ) : (
          <div className="flex flex-col gap-2">
            {dayShifts.map((s) => (
              <div key={s.id} className="bg-card rounded-2xl p-4" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${shiftTypeColors[s.shift_type] || 'bg-section text-text-secondary'}`}>{s.shift_type}</span>
                  <div className="flex items-center gap-1 text-text-muted">
                    <Clock size={12} />
                    <span className="text-xs">{s.start_time} - {s.end_time}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Avatar name={s.profiles?.full_name || 'Staff'} size={28} />
                  <p className="text-sm font-semibold">{s.profiles?.full_name || 'Unnamed'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
