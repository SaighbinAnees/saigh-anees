import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, MapPin, Phone, AlertTriangle, CheckCircle2, Circle, Pill, ClipboardList, User, Activity } from 'lucide-react'
import { format, differenceInYears } from 'date-fns'
import toast from 'react-hot-toast'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

const TABS = ['Tasks', 'Details', 'Medications']

export default function ChildProfile() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [child, setChild] = useState(null)
  const [keyWorker, setKeyWorker] = useState(null)
  const [activeTab, setActiveTab] = useState('Details')
  const [tasks, setTasks] = useState([])
  const [medications, setMedications] = useState([])
  const [activityLog, setActivityLog] = useState([])
  const [markingMed, setMarkingMed] = useState(null)

  useEffect(() => {
    fetchData()
  }, [id])

  const fetchData = async () => {
    setLoading(true)
    try {
      const { data: childData, error: childError } = await supabase
        .from('children')
        .select('*')
        .eq('id', id)
        .single()

      if (childError) throw childError
      setChild(childData)

      const promises = [
        supabase
          .from('tasks')
          .select('*, children(id, full_name)')
          .eq('child_id', id)
          .order('task_date', { ascending: false })
          .limit(20),
        supabase
          .from('medications')
          .select('*')
          .eq('child_id', id)
          .order('name'),
        supabase
          .from('activity_log')
          .select('*')
          .eq('child_id', id)
          .order('created_at', { ascending: false })
          .limit(10),
      ]

      if (childData.key_worker_id) {
        promises.push(
          supabase
            .from('profiles')
            .select('id, full_name, role')
            .eq('id', childData.key_worker_id)
            .single()
        )
      }

      const results = await Promise.all(promises)

      setTasks(results[0].data || [])
      setMedications(results[1].data || [])
      setActivityLog(results[2].data || [])
      if (results[3]?.data) setKeyWorker(results[3].data)
    } catch (err) {
      console.error('Failed to fetch child profile:', err)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const markMedicationGiven = async (med) => {
    setMarkingMed(med.id)
    try {
      const { error } = await supabase.from('medication_logs').insert({
        medication_id: med.id,
        child_id: id,
        given_by: user.id,
        given_at: new Date().toISOString(),
      })
      if (error) throw error
      toast.success(`${med.name} marked as given`)
    } catch (err) {
      console.error('Failed to log medication:', err)
      toast.error('Failed to mark medication')
    } finally {
      setMarkingMed(null)
    }
  }

  const toggleTask = async (taskId, currentStatus) => {
    const newStatus = !currentStatus
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, is_completed: newStatus } : t))
    )
    try {
      await supabase.from('tasks').update({ is_completed: newStatus }).eq('id', taskId)
    } catch (err) {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, is_completed: currentStatus } : t))
      )
    }
  }

  const age = child?.dob ? differenceInYears(new Date(), new Date(child.dob)) : null

  if (loading) {
    return (
      <div className="min-h-dvh bg-base max-w-md mx-auto">
        <LoadingSpinner text="Loading profile..." />
      </div>
    )
  }

  if (!child) {
    return (
      <div className="min-h-dvh bg-base max-w-md mx-auto px-5 pt-6">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <ArrowLeft size={20} className="text-text-primary" />
        </button>
        <p className="text-center text-text-secondary mt-10">Child not found.</p>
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
          <h1 className="font-heading font-extrabold text-xl text-text-primary">Child Profile</h1>
        </div>

        {/* Profile Card */}
        <div
          className="bg-card rounded-[1.5rem] p-5 mb-4 text-center"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <div className="flex justify-center mb-3">
            <Avatar name={child.full_name} size={80} />
          </div>
          <h2 className="font-heading font-extrabold text-lg text-text-primary">{child.full_name}</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            {child.room && (
              <span className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full">
                Room {child.room}
              </span>
            )}
            {age !== null && (
              <span className="bg-purple/10 text-purple text-xs font-semibold px-3 py-1 rounded-full">
                {age} years old
              </span>
            )}
          </div>
          {child.description && (
            <p className="text-sm text-text-secondary mt-3">{child.description}</p>
          )}
        </div>

        {/* Key Worker */}
        {keyWorker && (
          <div
            className="bg-card rounded-[1.5rem] p-4 mb-4"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <p className="text-xs font-semibold text-text-muted mb-3">Key Worker</p>
            <div className="flex items-center gap-3">
              <Avatar name={keyWorker.full_name} size={40} />
              <div>
                <p className="font-heading font-semibold text-sm text-text-primary">{keyWorker.full_name}</p>
                <p className="text-xs text-text-secondary capitalize">{keyWorker.role}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Pills */}
        <div className="flex gap-2 mb-5">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === tab ? 'bg-primary text-white' : 'bg-section text-text-secondary'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Details Tab */}
        {activeTab === 'Details' && (
          <>
            <div
              className="bg-card rounded-[1.5rem] p-5 mb-4"
              style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
            >
              <p className="text-xs font-semibold text-text-muted mb-4">Personal Information</p>
              <div className="space-y-4">
                {child.dob && (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-section flex items-center justify-center shrink-0">
                      <Calendar size={16} className="text-text-muted" />
                    </div>
                    <div>
                      <p className="text-xs text-text-muted">Date of Birth</p>
                      <p className="text-sm font-semibold text-text-primary">{format(new Date(child.dob), 'MMMM d, yyyy')}</p>
                    </div>
                  </div>
                )}
                {child.gender && (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-section flex items-center justify-center shrink-0">
                      <User size={16} className="text-text-muted" />
                    </div>
                    <div>
                      <p className="text-xs text-text-muted">Gender</p>
                      <p className="text-sm font-semibold text-text-primary capitalize">{child.gender}</p>
                    </div>
                  </div>
                )}
                {child.address && (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-section flex items-center justify-center shrink-0">
                      <MapPin size={16} className="text-text-muted" />
                    </div>
                    <div>
                      <p className="text-xs text-text-muted">Address</p>
                      <p className="text-sm font-semibold text-text-primary">{child.address}</p>
                    </div>
                  </div>
                )}
                {child.allergies && (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-section flex items-center justify-center shrink-0">
                      <AlertTriangle size={16} className="text-text-muted" />
                    </div>
                    <div>
                      <p className="text-xs text-text-muted">Allergies</p>
                      <p className="text-sm font-semibold text-text-primary">{child.allergies}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Emergency Contact */}
            {(child.emergency_contact_name || child.emergency_contact_phone) && (
              <div
                className="bg-orange/10 rounded-[1.5rem] p-5 mb-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Phone size={16} className="text-orange" />
                  <p className="text-xs font-bold text-orange">Emergency Contact</p>
                </div>
                {child.emergency_contact_name && (
                  <p className="font-heading font-bold text-sm text-text-primary">{child.emergency_contact_name}</p>
                )}
                {child.emergency_contact_phone && (
                  <a href={`tel:${child.emergency_contact_phone}`} className="text-sm text-primary font-semibold mt-1 block">
                    {child.emergency_contact_phone}
                  </a>
                )}
              </div>
            )}
          </>
        )}

        {/* Tasks Tab */}
        {activeTab === 'Tasks' && (
          <>
            {tasks.length === 0 ? (
              <EmptyState icon={ClipboardList} title="No tasks" message="Tasks for this child will appear here." />
            ) : (
              <div className="flex flex-col gap-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-card rounded-[1.5rem] p-4 flex items-start gap-3"
                    style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                  >
                    <button onClick={() => toggleTask(task.id, task.is_completed)} className="mt-0.5 shrink-0">
                      {task.is_completed ? (
                        <CheckCircle2 size={22} className="text-success" />
                      ) : (
                        <Circle size={22} className="text-text-muted" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`font-heading font-semibold text-sm truncate ${task.is_completed ? 'text-text-muted line-through' : 'text-text-primary'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-3 mt-1.5">
                        {task.task_time && (
                          <span className="flex items-center gap-1 text-xs text-text-muted">
                            <Clock size={12} /> {task.task_time.slice(0, 5)}
                          </span>
                        )}
                        {task.task_date && (
                          <span className="text-xs text-text-muted">
                            {format(new Date(task.task_date), 'MMM d')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Medications Tab */}
        {activeTab === 'Medications' && (
          <>
            {medications.length === 0 ? (
              <EmptyState icon={Pill} title="No medications" message="Medications for this child will appear here." />
            ) : (
              <div className="flex flex-col gap-3">
                {medications.map((med) => (
                  <div
                    key={med.id}
                    className="bg-card rounded-[1.5rem] p-4"
                    style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-heading font-bold text-sm text-text-primary">{med.name}</p>
                        {med.dosage && (
                          <p className="text-xs text-text-secondary mt-1">Dosage: {med.dosage}</p>
                        )}
                        {med.frequency && (
                          <p className="text-xs text-text-secondary mt-0.5">Frequency: {med.frequency}</p>
                        )}
                      </div>
                      <button
                        onClick={() => markMedicationGiven(med)}
                        disabled={markingMed === med.id}
                        className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-full shrink-0 disabled:opacity-50 transition-all"
                      >
                        {markingMed === med.id ? 'Saving...' : 'Mark as Given'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Recent History */}
        {activityLog.length > 0 && (
          <div className="mt-6">
            <p className="text-xs font-semibold text-text-muted mb-3">Recent History</p>
            <div
              className="bg-card rounded-[1.5rem] p-5"
              style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
            >
              <div className="relative pl-8">
                <div className="absolute left-3 top-1 bottom-1 w-0.5 bg-primary/20 rounded-full" />
                {activityLog.map((entry, idx) => (
                  <div key={entry.id} className={`relative flex items-start gap-3 ${idx < activityLog.length - 1 ? 'pb-5' : ''}`}>
                    <div className="absolute -left-5 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Activity size={12} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-text-primary">{entry.description || entry.action}</p>
                      <p className="text-xs text-text-muted mt-0.5">
                        {entry.created_at && format(new Date(entry.created_at), 'MMM d · h:mm a')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
