import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarOff, Plus } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import Layout from '../../components/Layout'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

const statusStyles = {
  pending: 'bg-orange/10 text-orange',
  approved: 'bg-success/10 text-success',
  denied: 'bg-danger/10 text-danger',
}

export default function TimeOffRequests() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [requests, setRequests] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    start_date: '',
    end_date: '',
    reason: '',
  })

  useEffect(() => {
    if (!user) return
    fetchRequests()
  }, [user])

  const fetchRequests = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('time_off')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      setRequests(data || [])
    } catch (err) {
      console.error('Error fetching time off requests:', err)
      setRequests([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!form.start_date) {
      toast.error('Please select a start date')
      return
    }
    if (!form.end_date) {
      toast.error('Please select an end date')
      return
    }
    if (form.end_date < form.start_date) {
      toast.error('End date must be after start date')
      return
    }
    if (!form.reason.trim()) {
      toast.error('Please provide a reason')
      return
    }

    setSubmitting(true)
    try {
      const { data, error } = await supabase
        .from('time_off')
        .insert({
          user_id: user.id,
          start_date: form.start_date,
          end_date: form.end_date,
          reason: form.reason.trim(),
          status: 'pending',
        })
        .select()
        .single()
      if (error) throw error
      toast.success('Time off request submitted')
      setRequests((prev) => [data, ...prev])
      setForm({ start_date: '', end_date: '', reason: '' })
      setShowForm(false)
    } catch (err) {
      console.error('Error submitting request:', err)
      toast.error('Failed to submit request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center"
              style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
            >
              <ArrowLeft size={20} className="text-text-primary" />
            </button>
            <h1 className="font-heading font-extrabold text-2xl text-text-primary">Time Off Requests</h1>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center"
              style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
            >
              <Plus size={20} className="text-white" />
            </button>
          )}
        </div>

        {/* Request Form */}
        {showForm && (
          <div
            className="bg-card rounded-[1.5rem] p-5 mb-6"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <p className="font-heading font-bold text-sm text-text-primary mb-4">New Request</p>

            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">
                  Start Date
                </label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={handleChange('start_date')}
                  className="w-full bg-section rounded-2xl px-4 py-3.5 text-sm text-text-primary font-body focus:outline-none focus:border-b-2 focus:border-primary transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">
                  End Date
                </label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={handleChange('end_date')}
                  className="w-full bg-section rounded-2xl px-4 py-3.5 text-sm text-text-primary font-body focus:outline-none focus:border-b-2 focus:border-primary transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">
                  Reason
                </label>
                <textarea
                  value={form.reason}
                  onChange={handleChange('reason')}
                  rows={3}
                  className="w-full bg-section rounded-2xl px-4 py-3.5 text-sm text-text-primary font-body focus:outline-none focus:border-b-2 focus:border-primary transition-all resize-none"
                  placeholder="Reason for time off..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowForm(false)
                    setForm({ start_date: '', end_date: '', reason: '' })
                  }}
                  className="flex-1 bg-section text-text-secondary font-heading font-bold text-sm rounded-[1.5rem] py-3.5"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 bg-orange text-white font-heading font-bold text-sm rounded-[1.5rem] py-3.5 disabled:opacity-60 transition-opacity"
                  style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Past Requests */}
        <p className="text-[10px] font-semibold text-text-muted uppercase tracking-widest mb-3 px-1">
          Your Requests
        </p>

        {loading ? (
          <LoadingSpinner text="Loading requests..." />
        ) : requests.length === 0 ? (
          <EmptyState
            icon={CalendarOff}
            title="No requests yet"
            message="Your time off requests will appear here."
          />
        ) : (
          <div className="flex flex-col gap-3 mb-6">
            {requests.map((req) => {
              const style = statusStyles[req.status] || statusStyles.pending
              return (
                <div
                  key={req.id}
                  className="bg-card rounded-[1.5rem] p-4"
                  style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-heading font-semibold text-sm text-text-primary">
                      {format(new Date(req.start_date), 'MMM d')} - {format(new Date(req.end_date), 'MMM d, yyyy')}
                    </p>
                    <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase ${style}`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary line-clamp-2">{req.reason}</p>
                  <p className="text-[10px] text-text-muted mt-2">
                    Submitted {format(new Date(req.created_at), 'MMM d, yyyy')}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}
