import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ShieldAlert } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function AdminConcerns() {
  const navigate = useNavigate()
  const [concerns, setConcerns] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchConcerns() }, [])

  const fetchConcerns = async () => {
    const { data } = await supabase.from('concerns').select('*, children(full_name), profiles:reported_by(full_name)')
      .order('created_at', { ascending: false })
    setConcerns(data || [])
    setLoading(false)
  }

  const updateStatus = async (id, status) => {
    try {
      await supabase.from('concerns').update({ status }).eq('id', id)
      setConcerns((prev) => prev.map((c) => c.id === id ? { ...c, status } : c))
      toast.success(`Concern ${status}`)
    } catch (err) { toast.error(err.message) }
  }

  const openCount = concerns.filter((c) => c.status === 'open').length

  const filtered = concerns.filter((c) => {
    const matchSearch = !search || (c.details || '').toLowerCase().includes(search.toLowerCase()) || (c.children?.full_name || '').toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || c.status === statusFilter
    const matchSeverity = severityFilter === 'all' || c.severity === severityFilter
    return matchSearch && matchStatus && matchSeverity
  })

  const severityBorder = (s) => {
    const map = { low: 'border-l-orange', medium: 'border-l-amber-500', high: 'border-l-danger', critical: 'border-l-red-900' }
    return map[s] || 'border-l-section'
  }

  const severityBadge = (s) => {
    const map = { low: 'bg-orange/10 text-orange', medium: 'bg-amber-100 text-amber-700', high: 'bg-danger/10 text-danger', critical: 'bg-danger text-white' }
    return map[s] || 'bg-section text-text-secondary'
  }

  if (loading) return <Layout role="admin"><LoadingSpinner /></Layout>

  return (
    <Layout role="admin">
      <div className="px-5 pt-14 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="font-heading font-extrabold text-2xl">All Concerns</h1>
          <span className="px-3 py-1 rounded-full bg-danger/10 text-danger text-xs font-bold">{openCount} Open</span>
        </div>

        <div className="relative mb-3">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" placeholder="Search concerns..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors" />
        </div>

        <div className="flex gap-2 mb-2 overflow-x-auto">
          {['all', 'open', 'investigating', 'resolved'].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${statusFilter === s ? 'bg-primary text-white' : 'bg-section text-text-secondary'}`}>
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex gap-2 mb-4 overflow-x-auto">
          {['all', 'low', 'medium', 'high', 'critical'].map((s) => (
            <button key={s} onClick={() => setSeverityFilter(s)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${severityFilter === s ? 'bg-purple text-white' : 'bg-section text-text-secondary'}`}>
              {s === 'all' ? 'All Severities' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={ShieldAlert} title="No concerns" message="No concerns match your filters" />
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((c) => (
              <div key={c.id} className={`bg-card rounded-2xl p-4 border-l-4 ${severityBorder(c.severity)}`} style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <div className="flex items-center gap-3 mb-2">
                  <Avatar name={c.children?.full_name || 'Unknown'} size={36} />
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-bold text-sm">{c.children?.full_name || 'Unknown'}</p>
                    <p className="text-[10px] text-text-muted">{c.profiles?.full_name || 'Staff'} · {c.created_at ? format(new Date(c.created_at), 'dd MMM') : ''}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${severityBadge(c.severity)}`}>{c.severity}</span>
                </div>
                <p className="text-xs text-text-secondary line-clamp-2 mb-3">{c.details}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${c.status === 'open' ? 'bg-danger/10 text-danger' : c.status === 'resolved' ? 'bg-success/10 text-success' : 'bg-orange/10 text-orange'}`}>
                    {c.status}
                  </span>
                  <div className="flex gap-1">
                    {c.status !== 'investigating' && <button onClick={() => updateStatus(c.id, 'investigating')} className="px-2 py-1 rounded-lg bg-orange/10 text-orange text-[10px] font-semibold">Investigate</button>}
                    {c.status !== 'resolved' && <button onClick={() => updateStatus(c.id, 'resolved')} className="px-2 py-1 rounded-lg bg-success/10 text-success text-[10px] font-semibold">Resolve</button>}
                    <button onClick={() => navigate(`/admin/concerns/${c.id}`)} className="px-2 py-1 rounded-lg bg-primary/10 text-primary text-[10px] font-semibold">Details →</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
