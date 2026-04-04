import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Activity } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { format } from 'date-fns'

export default function ActivityLogPage() {
  const navigate = useNavigate()
  const [logs, setLogs] = useState([])
  const [staff, setStaff] = useState([])
  const [staffFilter, setStaffFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const limit = 20

  useEffect(() => {
    supabase.from('profiles').select('id, full_name').then(({ data }) => setStaff(data || []))
    fetchLogs(0)
  }, [])

  const fetchLogs = async (p) => {
    setLoading(true)
    let query = supabase.from('activity_log').select('*, profiles:user_id(full_name)')
      .order('created_at', { ascending: false })
      .range(p * limit, (p + 1) * limit - 1)
    if (staffFilter) query = query.eq('user_id', staffFilter)
    const { data } = await query
    if (p === 0) setLogs(data || [])
    else setLogs((prev) => [...prev, ...(data || [])])
    setHasMore((data || []).length === limit)
    setPage(p)
    setLoading(false)
  }

  useEffect(() => { fetchLogs(0) }, [staffFilter])

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">Activity Log</h1>
        </div>

        <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl bg-section text-sm mb-4 border-b-2 border-transparent focus:border-primary">
          <option value="">All Staff</option>
          {staff.map((s) => <option key={s.id} value={s.id}>{s.full_name || 'Unnamed'}</option>)}
        </select>

        {loading && logs.length === 0 ? <LoadingSpinner /> : logs.length === 0 ? (
          <EmptyState icon={Activity} title="No activity" message="Activity will appear here as actions are performed" />
        ) : (
          <div className="flex flex-col gap-2">
            {logs.map((log) => (
              <div key={log.id} className="bg-card rounded-2xl p-3 flex items-center gap-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Activity size={16} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{log.action || 'Action'}</p>
                  <p className="text-[10px] text-text-muted">
                    {log.profiles?.full_name || 'System'} · {log.created_at ? format(new Date(log.created_at), 'dd MMM, HH:mm') : ''}
                  </p>
                </div>
              </div>
            ))}
            {hasMore && (
              <button onClick={() => fetchLogs(page + 1)} className="py-2.5 rounded-xl bg-section text-sm font-semibold text-text-secondary mt-2">
                {loading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
