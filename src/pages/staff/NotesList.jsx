import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, FileText } from 'lucide-react'
import { format, isToday, isThisWeek } from 'date-fns'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { supabase } from '../../lib/supabase'

const TIME_FILTERS = ['All', 'Today', 'This Week']

export default function NotesList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [notes, setNotes] = useState([])
  const [search, setSearch] = useState('')
  const [timeFilter, setTimeFilter] = useState('All')

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*, children(id, full_name), profiles:created_by(id, full_name)')
        .order('created_at', { ascending: false })

      if (error) throw error
      setNotes(data || [])
    } catch (err) {
      console.error('Notes fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredNotes = useMemo(() => {
    let result = notes

    // Time filter
    if (timeFilter === 'Today') {
      result = result.filter((n) => isToday(new Date(n.created_at)))
    } else if (timeFilter === 'This Week') {
      result = result.filter((n) => isThisWeek(new Date(n.created_at), { weekStartsOn: 1 }))
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (n) =>
          n.details?.toLowerCase().includes(q) ||
          n.children?.full_name?.toLowerCase().includes(q) ||
          n.profiles?.full_name?.toLowerCase().includes(q)
      )
    }

    return result
  }, [notes, search, timeFilter])

  const typeBadgeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'observation': return 'bg-primary/10 text-primary'
      case 'incident': return 'bg-danger/10 text-danger'
      case 'medication': return 'bg-orange/10 text-orange'
      case 'general': return 'bg-success/10 text-success'
      default: return 'bg-section text-text-secondary'
    }
  }

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        <h1 className="font-heading font-extrabold text-2xl text-text-primary mb-5">Notes</h1>

        {/* Search */}
        <div
          className="bg-card rounded-[1.5rem] flex items-center gap-3 px-4 py-3 mb-4"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <Search size={18} className="text-text-muted shrink-0" />
          <input
            type="text"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted font-body"
          />
        </div>

        {/* Time Filter Pills */}
        <div className="flex gap-2 mb-6">
          {TIME_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setTimeFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                timeFilter === f ? 'bg-primary text-white' : 'bg-section text-text-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Notes */}
        {loading ? (
          <LoadingSpinner text="Loading notes..." />
        ) : filteredNotes.length === 0 ? (
          <EmptyState icon={FileText} title="No notes found" message="Notes will appear here once added." />
        ) : (
          <div className="flex flex-col gap-3 mb-6">
            {filteredNotes.map((note) => (
              <button
                key={note.id}
                onClick={() => navigate(`/staff/notes/${note.id}`)}
                className="bg-card rounded-[1.5rem] p-4 w-full text-left"
                style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
              >
                <div className="flex items-start gap-3">
                  <Avatar name={note.children?.full_name} size={40} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-heading font-semibold text-sm text-text-primary truncate">
                        {note.children?.full_name}
                      </p>
                      {note.note_type && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${typeBadgeColor(note.note_type)}`}>
                          {note.note_type}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">
                      {note.profiles?.full_name} &middot; {format(new Date(note.created_at), 'MMM d, h:mm a')}
                    </p>
                    <p className="text-xs text-text-secondary mt-2 line-clamp-2">
                      {note.details}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate('/staff/notes/add')}
        className="fixed bottom-28 right-6 w-14 h-14 rounded-full bg-orange text-white flex items-center justify-center z-40"
        style={{ boxShadow: '0 6px 20px rgba(255,165,0,0.4)' }}
      >
        <Plus size={26} />
      </button>
    </Layout>
  )
}
