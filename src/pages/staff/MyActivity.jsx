import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, CheckSquare, AlertTriangle, LogIn, Edit, Trash2, Activity } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import Layout from '../../components/Layout'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

const actionIcons = {
  note_created: FileText,
  task_completed: CheckSquare,
  concern_reported: AlertTriangle,
  login: LogIn,
  profile_updated: Edit,
  note_deleted: Trash2,
}

const actionColors = {
  note_created: 'bg-primary/10 text-primary',
  task_completed: 'bg-success/10 text-success',
  concern_reported: 'bg-danger/10 text-danger',
  login: 'bg-section text-text-secondary',
  profile_updated: 'bg-orange/10 text-orange',
  note_deleted: 'bg-danger/10 text-danger',
}

export default function MyActivity() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [activities, setActivities] = useState([])

  useEffect(() => {
    if (!user) return
    fetchActivity()
  }, [user])

  const fetchActivity = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('activity_log')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)
      if (error) throw error
      setActivities(data || [])
    } catch (err) {
      console.error('Error fetching activity:', err)
      setActivities([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <ArrowLeft size={20} className="text-text-primary" />
          </button>
          <h1 className="font-heading font-extrabold text-2xl text-text-primary">My Activity</h1>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading activity..." />
        ) : activities.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No activity yet"
            message="Your activity log will appear here as you use the app."
          />
        ) : (
          <div className="flex flex-col gap-3 mb-6">
            {activities.map((activity) => {
              const Icon = actionIcons[activity.action] || Activity
              const colorClass = actionColors[activity.action] || 'bg-section text-text-secondary'

              return (
                <div
                  key={activity.id}
                  className="bg-card rounded-[1.5rem] p-4 flex items-start gap-3"
                  style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
                >
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${colorClass}`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-semibold text-sm text-text-primary">
                      {activity.description || activity.action?.replace(/_/g, ' ')}
                    </p>
                    {activity.entity_type && (
                      <p className="text-xs text-text-secondary mt-0.5">
                        {activity.entity_type}
                        {activity.entity_id ? ` #${activity.entity_id.slice(0, 8)}` : ''}
                      </p>
                    )}
                    <p className="text-[10px] text-text-muted mt-1.5">
                      {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}
