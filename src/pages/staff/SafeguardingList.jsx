import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, ShieldAlert, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { supabase } from '../../lib/supabase'

const STATUS_FILTERS = ['All', 'Open', 'Resolved']
const SEVERITY_FILTERS = ['All Severities', 'Low', 'Medium', 'High']

const severityBorderColor = (severity) => {
  switch (severity?.toLowerCase()) {
    case 'low': return 'border-l-orange'
    case 'medium': return 'border-l-amber-500'
    case 'high': return 'border-l-red-500'
    case 'critical': return 'border-l-red-900'
    default: return 'border-l-text-muted'
  }
}

const severityBadgeColor = (severity) => {
  switch (severity?.toLowerCase()) {
    case 'low': return 'bg-orange/10 text-orange'
    case 'medium': return 'bg-amber-500/10 text-amber-600'
    case 'high': return 'bg-danger/10 text-danger'
    case 'critical': return 'bg-red-900/10 text-red-900'
    default: return 'bg-section text-text-secondary'
  }
}

export default function SafeguardingList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [concerns, setConcerns] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [severityFilter, setSeverityFilter] = useState('All Severities')

  useEffect(() => {
    fetchConcerns()
  }, [])

  const fetchConcerns = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('concerns')
        .select('*, children(id, full_name)')
        .order('created_at', { ascending: false })

      if (error) throw error
      setConcerns(data || [])
    } catch (err) {
      console.error('Concerns fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const openCount = useMemo(() => concerns.filter((c) => c.status === 'open').length, [concerns])

  const filteredConcerns = useMemo(() => {
    let result = concerns

    if (statusFilter === 'Open') {
      result = result.filter((c) => c.status === 'open')
    } else if (statusFilter === 'Resolved') {
      result = result.filter((c) => c.status === 'resolved')
    }

    if (severityFilter !== 'All Severities') {
      result = result.filter((c) => c.severity?.toLowerCase() === severityFilter.toLowerCase())
    }

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (c) =>
          c.children?.full_name?.toLowerCase().includes(q) ||
          c.details?.toLowerCase().includes(q)
      )
    }

    return result
  }, [concerns, search, statusFilter, severityFilter])

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <h1 className="font-heading font-extrabold text-2xl text-text-primary">Safeguarding</h1>
          <span className="bg-danger/10 text-danger text-xs font-bold px-3 py-1 rounded-full">
            {openCount} Open
          </span>
        </div>

        {/* Search */}
        <div
          className="bg-card rounded-[1.5rem] flex items-center gap-3 px-4 py-3 mb-4"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <Search size={18} className="text-text-muted shrink-0" />
          <input
            type="text"
            placeholder="Search concerns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted font-body"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex gap-2 mb-3">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                statusFilter === f ? 'bg-primary text-white' : 'bg-section text-text-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Severity Filter Pills */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {SEVERITY_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setSeverityFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                severityFilter === f ? 'bg-purple text-white' : 'bg-section text-text-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Concern Cards */}
        {loading ? (
          <LoadingSpinner text="Loading concerns..." />
        ) : filteredConcerns.length === 0 ? (
          <EmptyState icon={ShieldAlert} title="No concerns found" message="Safeguarding concerns will appear here." />
        ) : (
          <div className="flex flex-col gap-3 mb-6">
            {filteredConcerns.map((concern) => (
              <div
                key={concern.id}
                className={`bg-card rounded-[1.5rem] p-4 border-l-4 ${severityBorderColor(concern.severity)}`}
                style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
              >
                <div className="flex items-start gap-3">
                  <Avatar name={concern.children?.full_name} size={40} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-heading font-semibold text-sm text-text-primary truncate">
                        {concern.children?.full_name}
                      </p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          concern.status === 'open'
                            ? 'bg-danger/10 text-danger'
                            : 'bg-success/10 text-success'
                        }`}
                      >
                        {concern.status === 'open' ? 'OPEN CASE' : 'RESOLVED'}
                      </span>
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">
                      {concern.created_at && format(new Date(concern.created_at), 'MMM d, yyyy · h:mm a')}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${severityBadgeColor(concern.severity)}`}>
                        {concern.severity?.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary mt-2 line-clamp-2">{concern.details}</p>
                    <button
                      onClick={() => navigate(`/staff/concerns/${concern.id}`)}
                      className="flex items-center gap-1 text-xs font-semibold text-primary mt-3"
                    >
                      Details <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate('/staff/concerns/report')}
        className="fixed bottom-28 right-6 w-14 h-14 rounded-full bg-purple text-white flex items-center justify-center z-40"
        style={{ boxShadow: '0 6px 20px rgba(97,0,97,0.4)' }}
      >
        <Plus size={26} />
      </button>
    </Layout>
  )
}
