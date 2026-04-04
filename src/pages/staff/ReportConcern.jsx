import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, AlertTriangle, Phone } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../../components/LoadingSpinner'

const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

export default function ReportConcern() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [children, setChildren] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [childId, setChildId] = useState('')
  const [severity, setSeverity] = useState('MEDIUM')
  const [location, setLocation] = useState('')
  const [concernDate, setConcernDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [concernTime, setConcernTime] = useState(format(new Date(), 'HH:mm'))
  const [details, setDetails] = useState('')
  const [actionTaken, setActionTaken] = useState('')

  useEffect(() => {
    fetchChildren()
  }, [])

  const fetchChildren = async () => {
    try {
      const { data, error } = await supabase.from('children').select('id, full_name').order('full_name')
      if (error) throw error
      setChildren(data || [])
    } catch (err) {
      console.error('Failed to fetch children:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!childId) {
      toast.error('Please select a child')
      return
    }
    if (!details.trim()) {
      toast.error('Please describe the concern')
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase.from('concerns').insert({
        child_id: childId,
        severity: severity.toLowerCase(),
        location,
        concern_date: concernDate,
        concern_time: concernTime,
        details: details.trim(),
        action_taken: actionTaken.trim(),
        reported_by: user.id,
        status: 'open',
      })
      if (error) throw error

      // Notify admin users
      const { data: admins } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'admin')

      if (admins?.length) {
        const notifications = admins.map((admin) => ({
          user_id: admin.id,
          title: 'New Safeguarding Concern',
          message: `A new ${severity.toLowerCase()} severity concern has been reported.`,
          type: 'concern',
          read: false,
        }))
        await supabase.from('notifications').insert(notifications)
      }

      toast.success('Concern reported successfully')
      navigate(-1)
    } catch (err) {
      console.error('Failed to report concern:', err)
      toast.error('Failed to report concern')
    } finally {
      setSubmitting(false)
    }
  }

  const severityColor = (s) => {
    switch (s) {
      case 'LOW': return severity === s ? 'bg-orange text-white' : 'bg-section text-text-secondary'
      case 'MEDIUM': return severity === s ? 'bg-amber-500 text-white' : 'bg-section text-text-secondary'
      case 'HIGH': return severity === s ? 'bg-danger text-white' : 'bg-section text-text-secondary'
      case 'CRITICAL': return severity === s ? 'bg-red-900 text-white' : 'bg-section text-text-secondary'
      default: return 'bg-section text-text-secondary'
    }
  }

  if (loading) {
    return (
      <div className="min-h-dvh bg-base max-w-md mx-auto">
        <LoadingSpinner text="Loading..." />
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
            className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <ArrowLeft size={20} className="text-text-primary" />
          </button>
          <h1 className="font-heading font-extrabold text-xl text-text-primary">Report Concern</h1>
        </div>

        {/* Emergency Banner */}
        <div
          className="bg-danger/10 rounded-[1.5rem] p-4 mb-5"
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={18} className="text-danger" />
            <p className="font-heading font-bold text-sm text-danger">Immediate Danger?</p>
          </div>
          <p className="text-xs text-text-secondary mb-3">
            If a child is in immediate danger, call emergency services right away.
          </p>
          <a
            href="tel:999"
            className="flex items-center justify-center gap-2 w-full bg-danger text-white font-heading font-bold text-sm py-3 rounded-[1.5rem]"
          >
            <Phone size={16} />
            EMERGENCY — Call Police
          </a>
        </div>

        {/* Child Select */}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Child</span>
          <select
            value={childId}
            onChange={(e) => setChildId(e.target.value)}
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body appearance-none"
          >
            <option value="">Select a child...</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>{c.full_name}</option>
            ))}
          </select>
        </label>

        {/* Severity */}
        <div className="mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-2 block">Severity</span>
          <div className="flex gap-2">
            {SEVERITIES.map((s) => (
              <button
                key={s}
                onClick={() => setSeverity(s)}
                className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all ${severityColor(s)}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Location</span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Where did this occur?"
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body placeholder:text-text-muted"
          />
        </label>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <label className="block">
            <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Date</span>
            <input
              type="date"
              value={concernDate}
              onChange={(e) => setConcernDate(e.target.value)}
              className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Time</span>
            <input
              type="time"
              value={concernTime}
              onChange={(e) => setConcernTime(e.target.value)}
              className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body"
            />
          </label>
        </div>

        {/* Details */}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Details</span>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe the concern in detail..."
            rows={5}
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body resize-none placeholder:text-text-muted"
          />
        </label>

        {/* Action Taken */}
        <label className="block mb-6">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Action Taken</span>
          <textarea
            value={actionTaken}
            onChange={(e) => setActionTaken(e.target.value)}
            placeholder="What action has been taken so far?"
            rows={3}
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body resize-none placeholder:text-text-muted"
          />
        </label>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-purple text-white font-heading font-bold text-sm py-4 rounded-[1.5rem] disabled:opacity-50 transition-all"
          style={{ boxShadow: '0 6px 20px rgba(97,0,97,0.3)' }}
        >
          {submitting ? 'Submitting...' : 'Submit Concern'}
        </button>
      </div>
    </div>
  )
}
