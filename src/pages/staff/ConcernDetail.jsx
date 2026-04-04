import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Clock, User, ShieldAlert, CheckCircle2, Search, AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { supabase } from '../../lib/supabase'

const severityBadgeColor = (severity) => {
  switch (severity?.toLowerCase()) {
    case 'low': return 'bg-orange/10 text-orange'
    case 'medium': return 'bg-amber-500/10 text-amber-600'
    case 'high': return 'bg-danger/10 text-danger'
    case 'critical': return 'bg-red-900/10 text-red-900'
    default: return 'bg-section text-text-secondary'
  }
}

const TIMELINE_STEPS = [
  { key: 'reported', label: 'Reported', icon: AlertTriangle },
  { key: 'manager_notified', label: 'Manager Notified', icon: User },
  { key: 'investigating', label: 'Investigating', icon: Search },
  { key: 'resolved', label: 'Resolved', icon: CheckCircle2 },
]

const statusOrder = { open: 0, manager_notified: 1, investigating: 2, escalated: 2, resolved: 3 }

export default function ConcernDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [concern, setConcern] = useState(null)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchConcern()
  }, [id])

  const fetchConcern = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('concerns')
        .select('*, children(id, full_name, room, dob), reporter:profiles!reported_by(id, full_name, role)')
        .eq('id', id)
        .single()

      if (error) throw error
      setConcern(data)
    } catch (err) {
      console.error('Failed to fetch concern:', err)
      toast.error('Failed to load concern')
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (newStatus) => {
    setUpdating(true)
    try {
      const { error } = await supabase
        .from('concerns')
        .update({ status: newStatus })
        .eq('id', id)

      if (error) throw error
      setConcern((prev) => ({ ...prev, status: newStatus }))
      toast.success(`Status updated to ${newStatus}`)
    } catch (err) {
      console.error('Failed to update status:', err)
      toast.error('Failed to update status')
    } finally {
      setUpdating(false)
    }
  }

  const currentStep = statusOrder[concern?.status] ?? 0

  if (loading) {
    return (
      <div className="min-h-dvh bg-base max-w-md mx-auto">
        <LoadingSpinner text="Loading concern..." />
      </div>
    )
  }

  if (!concern) {
    return (
      <div className="min-h-dvh bg-base max-w-md mx-auto px-5 pt-6">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <ArrowLeft size={20} className="text-text-primary" />
        </button>
        <p className="text-center text-text-secondary mt-10">Concern not found.</p>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto">
      <div className="px-5 pt-6 pb-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center shrink-0"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <ArrowLeft size={20} className="text-text-primary" />
          </button>
          <div className="flex-1">
            <h1 className="font-heading font-extrabold text-xl text-text-primary">Concern Detail</h1>
          </div>
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${severityBadgeColor(concern.severity)}`}>
            {concern.severity?.toUpperCase()}
          </span>
        </div>

        {/* Child Info */}
        <div
          className="bg-card rounded-[1.5rem] p-5 mb-4"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <div className="flex items-center gap-3">
            <Avatar name={concern.children?.full_name} size={48} />
            <div className="flex-1">
              <p className="font-heading font-bold text-base text-text-primary">{concern.children?.full_name}</p>
              <div className="flex items-center gap-3 mt-1">
                {concern.children?.room && (
                  <span className="text-xs text-text-secondary">Room {concern.children.room}</span>
                )}
                {concern.location && (
                  <span className="flex items-center gap-1 text-xs text-text-muted">
                    <MapPin size={12} /> {concern.location}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Staff Member */}
        <div
          className="bg-card rounded-[1.5rem] p-4 mb-4"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <p className="text-xs font-semibold text-text-muted mb-3">Reported By</p>
          <div className="flex items-center gap-3">
            <Avatar name={concern.reporter?.full_name} size={40} />
            <div className="flex-1">
              <p className="font-heading font-semibold text-sm text-text-primary">{concern.reporter?.full_name || 'Unknown'}</p>
              <p className="text-xs text-text-secondary capitalize">{concern.reporter?.role}</p>
            </div>
            <div className="flex items-center gap-1 text-xs text-text-muted">
              <Clock size={12} />
              {concern.created_at && format(new Date(concern.created_at), 'MMM d, yyyy · h:mm a')}
            </div>
          </div>
        </div>

        {/* Incident Description */}
        <div
          className="bg-card rounded-[1.5rem] p-5 mb-4"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <p className="text-xs font-semibold text-text-muted mb-2">Incident Description</p>
          <p className="text-sm text-text-primary leading-relaxed">{concern.details}</p>
          {concern.action_taken && (
            <>
              <p className="text-xs font-semibold text-text-muted mb-2 mt-4">Action Taken</p>
              <p className="text-sm text-text-primary leading-relaxed">{concern.action_taken}</p>
            </>
          )}
          {(concern.concern_date || concern.concern_time) && (
            <div className="flex items-center gap-3 mt-4">
              {concern.concern_date && (
                <span className="text-xs text-text-muted">
                  {format(new Date(concern.concern_date), 'MMM d, yyyy')}
                </span>
              )}
              {concern.concern_time && (
                <span className="flex items-center gap-1 text-xs text-text-muted">
                  <Clock size={12} /> {concern.concern_time.slice(0, 5)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Progress Timeline */}
        <div
          className="bg-card rounded-[1.5rem] p-5 mb-6"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <p className="text-xs font-semibold text-text-muted mb-4">Progress Timeline</p>
          <div className="relative pl-8">
            {/* Vertical line */}
            <div className="absolute left-3 top-1 bottom-1 w-0.5 bg-primary/20 rounded-full" />

            {TIMELINE_STEPS.map((step, idx) => {
              const isActive = idx <= currentStep
              const StepIcon = step.icon
              return (
                <div key={step.key} className={`relative flex items-start gap-3 ${idx < TIMELINE_STEPS.length - 1 ? 'pb-6' : ''}`}>
                  {/* Dot */}
                  <div
                    className={`absolute -left-5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-primary' : 'bg-section'
                    }`}
                  >
                    <StepIcon size={12} className={isActive ? 'text-white' : 'text-text-muted'} />
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${isActive ? 'text-text-primary' : 'text-text-muted'}`}>
                      {step.label}
                    </p>
                    {isActive && idx === currentStep && (
                      <p className="text-xs text-primary mt-0.5">Current</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Action Buttons */}
        {concern.status !== 'resolved' && (
          <div className="flex gap-3">
            <button
              onClick={() => updateStatus('investigating')}
              disabled={updating || concern.status === 'investigating'}
              className={`flex-1 py-3.5 rounded-[1.5rem] text-sm font-heading font-bold transition-all ${
                concern.status === 'investigating'
                  ? 'bg-primary/10 text-primary'
                  : 'bg-section text-text-primary'
              } disabled:opacity-50`}
            >
              Investigating
            </button>
            <button
              onClick={() => updateStatus('escalated')}
              disabled={updating || concern.status === 'escalated'}
              className={`flex-1 py-3.5 rounded-[1.5rem] text-sm font-heading font-bold transition-all ${
                concern.status === 'escalated'
                  ? 'bg-orange/10 text-orange'
                  : 'bg-section text-text-primary'
              } disabled:opacity-50`}
            >
              Escalated
            </button>
            <button
              onClick={() => updateStatus('resolved')}
              disabled={updating}
              className="flex-1 py-3.5 rounded-[1.5rem] text-sm font-heading font-bold bg-success text-white disabled:opacity-50 transition-all"
              style={{ boxShadow: '0 6px 20px rgba(27,158,94,0.3)' }}
            >
              Resolved
            </button>
          </div>
        )}

        {concern.status === 'resolved' && (
          <div className="bg-success/10 rounded-[1.5rem] p-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 size={18} className="text-success" />
              <p className="font-heading font-bold text-sm text-success">This concern has been resolved</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
