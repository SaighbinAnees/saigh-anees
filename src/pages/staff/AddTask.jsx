import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../../components/LoadingSpinner'

const TASK_TYPES = ['Medication', 'Appointment', 'Routine']

export default function AddTask() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [children, setChildren] = useState([])
  const [staffMembers, setStaffMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [childId, setChildId] = useState('')
  const [title, setTitle] = useState('')
  const [taskType, setTaskType] = useState('Routine')
  const [taskDate, setTaskDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [taskTime, setTaskTime] = useState(format(new Date(), 'HH:mm'))
  const [description, setDescription] = useState('')
  const [assignedTo, setAssignedTo] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (user && !assignedTo) {
      setAssignedTo(user.id)
    }
  }, [user])

  const fetchData = async () => {
    try {
      const [childrenRes, staffRes] = await Promise.all([
        supabase.from('children').select('id, full_name').order('full_name'),
        supabase.from('profiles').select('id, full_name').eq('role', 'staff').order('full_name'),
      ])

      if (childrenRes.error) throw childrenRes.error
      if (staffRes.error) throw staffRes.error

      setChildren(childrenRes.data || [])
      setStaffMembers(staffRes.data || [])
    } catch (err) {
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!childId) {
      toast.error('Please select a child')
      return
    }
    if (!title.trim()) {
      toast.error('Please enter a task title')
      return
    }
    if (!assignedTo) {
      toast.error('Please assign the task to a staff member')
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase.from('tasks').insert({
        child_id: childId,
        title: title.trim(),
        type: taskType,
        task_date: taskDate,
        task_time: taskTime,
        description: description.trim() || null,
        assigned_to: assignedTo,
        is_completed: false,
        created_by: user.id,
      })
      if (error) throw error
      toast.success('Task created successfully')
      navigate(-1)
    } catch (err) {
      console.error('Failed to create task:', err)
      toast.error('Failed to create task')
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
          <h1 className="font-heading font-extrabold text-xl text-text-primary">Schedule Care Activity</h1>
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

        {/* Task Title */}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Task Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Morning medication"
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body placeholder:text-text-muted focus:border-b-2 focus:border-primary"
          />
        </label>

        {/* Task Type Pills */}
        <div className="mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-2 block">Type</span>
          <div className="flex gap-2">
            {TASK_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setTaskType(t)}
                className={`px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                  taskType === t ? 'bg-primary text-white' : 'bg-section text-text-secondary'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <label className="block">
            <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Date</span>
            <input
              type="date"
              value={taskDate}
              onChange={(e) => setTaskDate(e.target.value)}
              className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Time</span>
            <input
              type="time"
              value={taskTime}
              onChange={(e) => setTaskTime(e.target.value)}
              className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body"
            />
          </label>
        </div>

        {/* Description */}
        <label className="block mb-4">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Additional details..."
            rows={4}
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body resize-none placeholder:text-text-muted"
          />
        </label>

        {/* Assign To */}
        <label className="block mb-6">
          <span className="text-xs font-semibold text-text-secondary mb-1.5 block">Assign To</span>
          <select
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            className="w-full bg-section rounded-[1.5rem] px-4 py-3.5 text-sm text-text-primary font-body appearance-none focus:border-b-2 focus:border-primary"
          >
            <option value="">Select staff member...</option>
            {staffMembers.map((s) => (
              <option key={s.id} value={s.id}>{s.full_name}</option>
            ))}
          </select>
        </label>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-orange text-white font-heading font-bold text-sm py-4 rounded-[1.5rem] disabled:opacity-50 transition-all"
          style={{ boxShadow: '0 6px 20px rgba(255,165,0,0.3)' }}
        >
          {submitting ? 'Creating...' : 'Create Task'}
        </button>
      </div>
    </div>
  )
}
