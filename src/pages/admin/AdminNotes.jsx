import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, Sparkles } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function AdminNotes() {
  const navigate = useNavigate()
  const [notes, setNotes] = useState([])
  const [staffList, setStaffList] = useState([])
  const [search, setSearch] = useState('')
  const [staffFilter, setStaffFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [{ data: n }, { data: s }] = await Promise.all([
      supabase.from('notes').select('*, children(full_name), profiles:created_by(full_name)').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, full_name').eq('role', 'staff'),
    ])
    setNotes(n || [])
    setStaffList(s || [])
    setLoading(false)
  }

  const filtered = notes.filter((n) => {
    const matchSearch = !search || (n.details || '').toLowerCase().includes(search.toLowerCase()) || (n.children?.full_name || '').toLowerCase().includes(search.toLowerCase())
    const matchStaff = !staffFilter || n.created_by === staffFilter
    return matchSearch && matchStaff
  })

  const typeColor = (t) => {
    const map = { observation: 'bg-primary/10 text-primary', medical: 'bg-success/10 text-success', incident: 'bg-danger/10 text-danger', general: 'bg-section text-text-secondary' }
    return map[t] || 'bg-section text-text-secondary'
  }

  if (loading) return <div className="min-h-dvh bg-base max-w-md mx-auto"><LoadingSpinner /></div>

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">All Notes</h1>
        </div>

        <div className="relative mb-3">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" placeholder="Search notes..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors" />
        </div>

        <div className="flex items-center gap-2 mb-4 overflow-x-auto">
          <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)}
            className="px-4 py-2 rounded-full bg-section text-xs font-semibold border-b-2 border-transparent focus:border-primary">
            <option value="">All Staff</option>
            {staffList.map((s) => <option key={s.id} value={s.id}>{s.full_name || 'Unnamed'}</option>)}
          </select>
          <button onClick={() => toast('AI Summary coming soon', { icon: '✨' })}
            className="px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center gap-1 whitespace-nowrap">
            <Sparkles size={12} /> Generate AI Summary
          </button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No notes found" message="Notes will appear here" />
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((note) => (
              <button key={note.id} onClick={() => navigate(`/staff/notes/${note.id}`)}
                className="bg-card rounded-2xl p-4 text-left w-full" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <div className="flex items-center gap-3 mb-2">
                  <Avatar name={note.children?.full_name || 'Unknown'} size={36} />
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-bold text-sm">{note.children?.full_name || 'Unknown'}</p>
                    <p className="text-[10px] text-text-muted">{note.profiles?.full_name || 'Staff'} · {note.created_at ? format(new Date(note.created_at), 'dd MMM, HH:mm') : ''}</p>
                  </div>
                  {note.note_type && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${typeColor(note.note_type)}`}>{note.note_type}</span>}
                </div>
                <p className="text-xs text-text-secondary line-clamp-2">{note.details}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
