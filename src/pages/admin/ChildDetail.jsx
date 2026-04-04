import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Edit3, Save, Pill, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { differenceInYears, format } from 'date-fns'

export default function ChildDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [child, setChild] = useState(null)
  const [keyWorker, setKeyWorker] = useState(null)
  const [tab, setTab] = useState('Details')
  const [tasks, setTasks] = useState([])
  const [medications, setMedications] = useState([])
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchChild() }, [id])

  const fetchChild = async () => {
    const { data } = await supabase.from('children').select('*').eq('id', id).single()
    if (data) {
      setChild(data)
      setForm(data)
      if (data.key_worker_id) {
        const { data: kw } = await supabase.from('profiles').select('*').eq('id', data.key_worker_id).single()
        setKeyWorker(kw)
      }
    }
    const { data: t } = await supabase.from('tasks').select('*').eq('child_id', id).order('task_date', { ascending: false }).limit(10)
    setTasks(t || [])
    const { data: m } = await supabase.from('medications').select('*').eq('child_id', id)
    setMedications(m || [])
    setLoading(false)
  }

  const handleSave = async () => {
    try {
      const { error } = await supabase.from('children').update({
        full_name: form.full_name, date_of_birth: form.date_of_birth, gender: form.gender,
        address: form.address, phone: form.phone, email: form.email,
        emergency_contact_name: form.emergency_contact_name, emergency_contact_phone: form.emergency_contact_phone,
        medical_notes: form.medical_notes,
      }).eq('id', id)
      if (error) throw error
      setChild(form)
      setEditing(false)
      toast.success('Child updated')
    } catch (err) { toast.error(err.message) }
  }

  const markMedGiven = async (medId) => {
    try {
      await supabase.from('medication_logs').insert({ medication_id: medId, child_id: id, administered_at: new Date().toISOString() })
      toast.success('Marked as given')
    } catch (err) { toast.error(err.message) }
  }

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  const inputCls = 'w-full px-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors'
  const tabs = ['Details', 'Tasks', 'Medications']

  if (loading) return <div className="min-h-dvh bg-base max-w-md mx-auto"><LoadingSpinner /></div>
  if (!child) return <div className="min-h-dvh bg-base max-w-md mx-auto p-8 text-center text-text-muted">Child not found</div>

  const age = child.date_of_birth ? differenceInYears(new Date(), new Date(child.date_of_birth)) : null

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <button onClick={editing ? handleSave : () => setEditing(true)} className="p-2 rounded-xl bg-primary/10 text-primary">
            {editing ? <Save size={18} /> : <Edit3 size={18} />}
          </button>
        </div>

        <div className="flex flex-col items-center mb-6">
          <Avatar name={child.full_name} size={80} />
          <h1 className="font-heading font-extrabold text-xl mt-3">{child.full_name}</h1>
          <div className="flex gap-2 mt-2">
            {age !== null && <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary">{age} years</span>}
            {child.room_number && <span className="text-xs font-semibold px-3 py-1 rounded-full bg-purple/10 text-purple">Room {child.room_number}</span>}
          </div>
        </div>

        {keyWorker && (
          <div className="bg-card rounded-2xl p-3 flex items-center gap-3 mb-4" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
            <Avatar name={keyWorker.full_name} size={36} />
            <div>
              <p className="text-xs text-text-muted">Key Worker</p>
              <p className="text-sm font-semibold">{keyWorker.full_name}</p>
            </div>
          </div>
        )}

        <div className="flex gap-2 mb-4">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${tab === t ? 'bg-primary text-white' : 'bg-section text-text-secondary'}`}
            >{t}</button>
          ))}
        </div>

        {tab === 'Details' && (
          <div className="flex flex-col gap-3">
            {editing ? (
              <>
                <input placeholder="Full Name" value={form.full_name || ''} onChange={(e) => set('full_name', e.target.value)} className={inputCls} />
                <input type="date" value={form.date_of_birth || ''} onChange={(e) => set('date_of_birth', e.target.value)} className={inputCls} />
                <input placeholder="Gender" value={form.gender || ''} onChange={(e) => set('gender', e.target.value)} className={inputCls} />
                <input placeholder="Address" value={form.address || ''} onChange={(e) => set('address', e.target.value)} className={inputCls} />
                <input placeholder="Phone" value={form.phone || ''} onChange={(e) => set('phone', e.target.value)} className={inputCls} />
                <textarea placeholder="Medical Notes" value={form.medical_notes || ''} onChange={(e) => set('medical_notes', e.target.value)} rows={3} className={inputCls + ' resize-none'} />
              </>
            ) : (
              <>
                <InfoRow label="Date of Birth" value={child.date_of_birth ? format(new Date(child.date_of_birth), 'dd MMMM yyyy') : 'N/A'} />
                <InfoRow label="Gender" value={child.gender || 'N/A'} />
                <InfoRow label="Address" value={child.address || 'N/A'} />
                <InfoRow label="Phone" value={child.phone || 'N/A'} />
                <InfoRow label="Email" value={child.email || 'N/A'} />
                {child.medical_notes && <InfoRow label="Medical Notes" value={child.medical_notes} />}
              </>
            )}

            <div className="bg-orange/10 rounded-2xl p-4 mt-2">
              <h3 className="font-heading font-bold text-sm text-orange mb-2">Emergency Contact</h3>
              {editing ? (
                <div className="flex flex-col gap-2">
                  <input placeholder="Name" value={form.emergency_contact_name || ''} onChange={(e) => set('emergency_contact_name', e.target.value)} className={inputCls} />
                  <input placeholder="Phone" value={form.emergency_contact_phone || ''} onChange={(e) => set('emergency_contact_phone', e.target.value)} className={inputCls} />
                </div>
              ) : (
                <>
                  <p className="text-sm font-semibold">{child.emergency_contact_name || 'Not set'}</p>
                  <p className="text-sm text-text-secondary">{child.emergency_contact_phone || ''}</p>
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'Tasks' && (
          <div className="flex flex-col gap-2">
            {tasks.length === 0 && <p className="text-sm text-text-muted text-center py-8">No tasks</p>}
            {tasks.map((t) => (
              <div key={t.id} className="bg-card rounded-2xl p-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm">{t.title}</p>
                  {t.is_completed && <CheckCircle size={16} className="text-success" />}
                </div>
                <p className="text-xs text-text-muted mt-0.5">{t.task_date} · {t.task_type || 'General'}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'Medications' && (
          <div className="flex flex-col gap-2">
            {medications.length === 0 && <p className="text-sm text-text-muted text-center py-8">No medications</p>}
            {medications.map((m) => (
              <div key={m.id} className="bg-card rounded-2xl p-4 flex items-center justify-between" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <div>
                  <div className="flex items-center gap-2">
                    <Pill size={14} className="text-primary" />
                    <p className="font-semibold text-sm">{m.name}</p>
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5">{m.dosage} · {m.frequency}</p>
                </div>
                <button onClick={() => markMedGiven(m.id)} className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-semibold">
                  Mark Given
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="bg-card rounded-2xl p-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
      <p className="text-[10px] text-text-muted uppercase tracking-wide">{label}</p>
      <p className="text-sm font-medium mt-0.5">{value}</p>
    </div>
  )
}
