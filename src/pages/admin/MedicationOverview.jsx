import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Pill, CheckCircle, XCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { format } from 'date-fns'

export default function MedicationOverview() {
  const navigate = useNavigate()
  const [children, setChildren] = useState([])
  const [medications, setMedications] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [{ data: c }, { data: m }, { data: l }] = await Promise.all([
      supabase.from('children').select('*').order('full_name'),
      supabase.from('medications').select('*'),
      supabase.from('medication_logs').select('*').gte('administered_at', new Date().toISOString().split('T')[0]).order('administered_at', { ascending: false }),
    ])
    setChildren(c || [])
    setMedications(m || [])
    setLogs(l || [])
    setLoading(false)
  }

  const getChildMeds = (childId) => medications.filter((m) => m.child_id === childId)
  const isGivenToday = (medId) => logs.some((l) => l.medication_id === medId)

  if (loading) return <div className="min-h-dvh bg-base max-w-md mx-auto"><LoadingSpinner /></div>

  const childrenWithMeds = children.filter((c) => getChildMeds(c.id).length > 0)

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">Medication Overview</h1>
        </div>

        {childrenWithMeds.length === 0 ? (
          <div className="text-center py-12">
            <Pill size={40} className="text-text-muted mx-auto mb-3" />
            <p className="text-sm text-text-muted">No medications recorded</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {childrenWithMeds.map((child) => {
              const meds = getChildMeds(child.id)
              const allGiven = meds.every((m) => isGivenToday(m.id))
              return (
                <div key={child.id} className="bg-card rounded-2xl p-4" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar name={child.full_name} size={40} />
                    <div className="flex-1">
                      <p className="font-heading font-bold text-sm">{child.full_name}</p>
                      <p className="text-[10px] text-text-muted">{meds.length} medication{meds.length > 1 ? 's' : ''}</p>
                    </div>
                    {allGiven ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-success"><CheckCircle size={14} /> All given</span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-danger"><XCircle size={14} /> Pending</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {meds.map((m) => (
                      <div key={m.id} className="flex items-center justify-between bg-section rounded-xl px-3 py-2">
                        <div>
                          <p className="text-xs font-semibold">{m.name}</p>
                          <p className="text-[10px] text-text-muted">{m.dosage} · {m.frequency}</p>
                        </div>
                        {isGivenToday(m.id) ? (
                          <CheckCircle size={16} className="text-success" />
                        ) : (
                          <XCircle size={16} className="text-text-muted" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {logs.length > 0 && (
          <div className="mt-6">
            <h2 className="font-heading font-bold text-base mb-3">Recent Logs</h2>
            <div className="flex flex-col gap-1.5">
              {logs.slice(0, 10).map((l) => (
                <div key={l.id} className="bg-card rounded-xl px-3 py-2 flex items-center justify-between" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                  <p className="text-xs font-semibold">Medication #{l.medication_id?.slice(0, 8)}</p>
                  <p className="text-[10px] text-text-muted">{l.administered_at ? format(new Date(l.administered_at), 'HH:mm') : ''}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
