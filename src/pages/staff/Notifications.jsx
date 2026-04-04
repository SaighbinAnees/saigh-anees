import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, AlertTriangle, CheckCircle, Users, ArrowLeft, BellOff } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import Layout from '../../components/Layout'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

const typeIcons = {
  system: Bell,
  urgent: AlertTriangle,
  review: CheckCircle,
  team: Users,
}

const categoryStyles = {
  URGENT: 'bg-danger/10 text-danger',
  REVIEW: 'bg-primary/10 text-primary',
  SYSTEM: 'bg-section text-text-secondary',
  TEAM: 'bg-success/10 text-success',
}

export default function Notifications() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState('All')

  const filters = ['All', 'Unread', 'Important']

  useEffect(() => {
    if (!user) return
    fetchNotifications()
  }, [user])

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      setNotifications(data || [])
    } catch (err) {
      console.error('Error fetching notifications:', err)
    } finally {
      setLoading(false)
    }
  }

  const markAllRead = async () => {
    try {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user.id)
        .eq('read', false)
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch (err) {
      console.error('Error marking all read:', err)
    }
  }

  const markAsRead = async (id) => {
    try {
      await supabase.from('notifications').update({ read: true }).eq('id', id)
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    } catch (err) {
      console.error('Error marking notification read:', err)
    }
  }

  const filtered = notifications.filter((n) => {
    if (filter === 'Unread') return !n.read
    if (filter === 'Important') return n.category === 'URGENT' || n.category === 'REVIEW'
    return true
  })

  const unread = filtered.filter((n) => !n.read)
  const read = filtered.filter((n) => n.read)

  const NotificationCard = ({ notification }) => {
    const Icon = typeIcons[notification.type] || Bell
    const catStyle = categoryStyles[notification.category] || categoryStyles.SYSTEM

    return (
      <button
        onClick={() => markAsRead(notification.id)}
        className="bg-card rounded-[1.5rem] p-4 flex items-start gap-3 w-full text-left"
        style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
      >
        <div
          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
            notification.category === 'URGENT'
              ? 'bg-danger/10'
              : notification.category === 'REVIEW'
              ? 'bg-primary/10'
              : notification.category === 'TEAM'
              ? 'bg-success/10'
              : 'bg-section'
          }`}
        >
          <Icon
            size={20}
            className={
              notification.category === 'URGENT'
                ? 'text-danger'
                : notification.category === 'REVIEW'
                ? 'text-primary'
                : notification.category === 'TEAM'
                ? 'text-success'
                : 'text-text-muted'
            }
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-heading font-semibold text-sm text-text-primary truncate">
              {notification.title}
            </p>
            {!notification.read && (
              <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
            )}
          </div>
          <p className="text-xs text-text-secondary mt-0.5 line-clamp-2">{notification.description}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] text-text-muted">
              {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
            </span>
            {notification.category && (
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${catStyle}`}>
                {notification.category}
              </span>
            )}
          </div>
        </div>
      </button>
    )
  }

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center"
              style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
            >
              <ArrowLeft size={20} className="text-text-primary" />
            </button>
            <h1 className="font-heading font-extrabold text-2xl text-text-primary">Notifications</h1>
          </div>
          {unread.length > 0 && (
            <button onClick={markAllRead} className="text-xs font-semibold text-primary">
              Mark all as read
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 mb-6">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                filter === f
                  ? 'bg-primary text-white'
                  : 'bg-section text-text-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner text="Loading notifications..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BellOff}
            title="No notifications"
            message="You're all caught up! New notifications will appear here."
          />
        ) : (
          <>
            {/* Unread */}
            {unread.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">
                  New for you
                </p>
                <div className="flex flex-col gap-3">
                  {unread.map((n) => (
                    <NotificationCard key={n.id} notification={n} />
                  ))}
                </div>
              </div>
            )}

            {/* Read */}
            {read.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">
                  Earlier today
                </p>
                <div className="flex flex-col gap-3">
                  {read.map((n) => (
                    <NotificationCard key={n.id} notification={n} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}
