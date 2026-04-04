import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, User, Clock, AlertTriangle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function AdminConcernDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [concern, setConcern] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchConcern() }, [id])

  const fetchConcern = async () => {
    const { data } = await supabase.from('concerns')
      .select('*, children(full_name), profiles:reported_by(full_name)')
      .eq('id', id).single()
    setConcern(data)
    setLoading(false)
  }

  const updateStatus = async (status) => {
    try {
      await supabase.from('concerns').update({ status }).eq('id', id)
      setConcern((prev) => ({ ...prev, status }))
      toast.success(`Status updated to ${status}`)
    } catch (err) { toast.error(err.message) }
  }

  const severityColor = (s) => {
    const map = { low: 'bg-orange/10 text-orange', medium: 'bg-amber-100 text-amber-700', high: 'bg-danger/10 text-danger', critical: 'bg-danger text-white' }
    return map[s] || 'bg-section text-text-secondary'
  }

  const statusSteps = ['reported', 'investigating', 'escalated', 'resolved']

  if (loading) return <div className="min-h-dvh bg-base max-w-md mx-auto"><LoadingSpinner /></div>
  if (!concern) return <div className="min-h-dvh bg-base max-w-md mx-auto p-8 text-center text-text-muted">Concern not found</div>

  const currentStep = statusSteps.indexOf(concern.status) >= 0 ? statusSteps.indexOf(concern.status) : 0

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <div className="flex-1">
            <h1 className="font-heading font-extrabold text-xl">Concern Details</h1>
          </div>
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase ${severityColor(concern.severity)}`}>
            {concern.severity}
          </span>
        </div>

        <div className="bg-card rounded-2xl p-4 mb-4 flex items-center gap-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <Avatar name={concern.children?.full_name || 'Unknown'} size={48} />
          <div>
            <p className="font-heading font-bold">{concern.children?.full_name || 'Unknown'}</p>
            {concern.location && (
              <p className="text-xs text-text-muted flex items-center gap-1 mt-0.5"><MapPin size={12} /> {concern.location}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-card rounded-2xl p-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
            <div className="flex items-center gap-2 mb-1">
              <User size={14} className="text-text-muted" />
              <p className="text-[10px] text-text-muted">Reported By</p>
            </div>
            <p className="text-sm font-semibold">{concern.profiles?.full_name || 'Unknown'}</p>
          </div>
          <div className="bg-card rounded-2xl p-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
            <div className="flex items-center gap-2 mb-1">
              <Clock size={14} className="text-text-muted" />
              <p className="text-[10px] text-text-muted">Reported</p>
            </div>
            <p className="text-sm font-semibold">{concern.created_at ? format(new Date(concern.created_at), 'dd MMM, HH:mm') : 'N/A'}</p>
          </div>
        </div>

        <div className="bg-card rounded-2xl p-4 mb-4" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <h3 className="font-heading font-bold text-sm mb-2">Incident Description</h3>
          <p className="text-sm text-text-secondary leading-relaxed">{concern.details || 'No details provided'}</p>
          {concern.action_taken && (
            <>
              <h3 className="font-heading font-bold text-sm mt-4 mb-2">Action Taken</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{concern.action_taken}</p>
            </>
          )}
        </div>

        <div className="bg-card rounded-2xl p-4 mb-6" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <h3 className="font-heading font-bold text-sm mb-4">Progress Timeline</h3>
          <div className="relative pl-6">
            <div className="absolute left-[9px] top-1 bottom-1 w-0.5 bg-primary/20"></div>
            {statusSteps.map((step, i) => (
              <div key={step} className="flex items-start gap-3 mb-4 last:mb-0 relative">
                <div className={`absolute left-[-15px] w-5 h-5 rounded-full flex items-center justify-center ${i <= currentStep ? 'bg-primary' : 'bg-section'}`}>
                  <div className={`w-2 h-2 rounded-full ${i <= currentStep ? 'bg-white' : 'bg-text-muted'}`}></div>
                </div>
                <div>
                  <p className={`text-sm font-semibold capitalize ${i <= currentStep ? 'text-text-primary' : 'text-text-muted'}`}>{step}</p>
                  {i <= currentStep && <p className="text-[10px] text-text-muted">Completed</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => updateStatus('investigating')}
            className={`flex-1 py-3 rounded-2xl text-sm font-semibold ${concern.status === 'investigating' ? 'bg-orange text-white' : 'bg-orange/10 text-orange'}`}>
            Investigating
          </button>
          <button onClick={() => updateStatus('escalated')}
            className={`flex-1 py-3 rounded-2xl text-sm font-semibold ${concern.status === 'escalated' ? 'bg-danger text-white' : 'bg-danger/10 text-danger'}`}>
            Escalated
          </button>
          <button onClick={() => updateStatus('resolved')}
            className={`flex-1 py-3 rounded-2xl text-sm font-semibold ${concern.status === 'resolved' ? 'bg-success text-white' : 'bg-success/10 text-success'}`}>
            Resolved
          </button>
        </div>
      </div>
    </div>
  )
}
