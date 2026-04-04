import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../../components/LoadingSpinner'

const SHIFT_TYPES = ['Day', 'Night', 'Late']

export default function AddNote() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [children, setChildren] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [childId, setChildId] = useState('')
  const [noteDate, setNoteDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [noteTime, setNoteTime] = useState(format(new Date(), 'HH:mm'))
  const [shiftType, setShiftType] = useState('Day')
  const [details, setDetails] = useState('')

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
      toast.error('Please add note details')
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase.from('notes').insert({
        child_id: childId,
        note_date: noteDate,
        note_time: noteTime,
        shift_type: shiftType,
        details: details.trim(),
        created_by: user.id,
      })
      if (error) throw error
      toast.success('Note added successfully')
      navigate(-1)
    } catch (err) {
      console.error('Failed to add note:', err)
      toast.error('Failed to add note')
    } finally {
      setSubmitting(false)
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
          <h1 className="font-heading font-extrabold text-xl text-text-primary">Add Note</h1>
        </div>

        {/* Child Select */}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Child</span>
          <select
            value={childId}
            onChange={(e) => setChildId(e.target.value)}
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body appearance-none focus:border-b-2 focus:border-primary"
          >
            <option value="">Select a child...</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>{c.full_name}</option>
            ))}
          </select>
        </label>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <label className="block">
            <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Date</span>
            <input
              type="date"
              value={noteDate}
              onChange={(e) => setNoteDate(e.target.value)}
              className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Time</span>
            <input
              type="time"
              value={noteTime}
              onChange={(e) => setNoteTime(e.target.value)}
              className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body"
            />
          </label>
        </div>

        {/* Shift Type */}
        <div className="mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-2 block">Shift Type</span>
          <div className="flex gap-2">
            {SHIFT_TYPES.map((s) => (
              <button
                key={s}
                onClick={() => setShiftType(s)}
                className={`px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                  shiftType === s ? 'bg-primary text-white' : 'bg-section text-text-secondary'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <label className="block mb-6">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Details</span>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Write your observation..."
            rows={6}
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body resize-none"
          />
        </label>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-orange text-white font-heading font-bold text-sm py-4 rounded-[1.5rem] disabled:opacity-50 transition-all"
          style={{ boxShadow: '0 6px 20px rgba(255,165,0,0.3)' }}
        >
          {submitting ? 'Submitting...' : 'Submit Note'}
        </button>
      </div>
    </div>
  )
}
