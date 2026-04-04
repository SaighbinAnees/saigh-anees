import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Sparkles, Clock, Calendar, User, Moon, Pencil } from 'lucide-react'
import { format } from 'date-fns'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { supabase } from '../../lib/supabase'

export default function NoteDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [note, setNote] = useState(null)

  useEffect(() => {
    fetchNote()
  }, [id])

  const fetchNote = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*, children(id, full_name, dob), profiles:created_by(id, full_name)')
        .eq('id', id)
        .single()

      if (error) throw error
      setNote(data)
    } catch (err) {
      console.error('Failed to fetch note:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-dvh bg-base max-w-md mx-auto">
        <LoadingSpinner text="Loading note..." />
      </div>
    )
  }

  if (!note) {
    return (
      <div className="min-h-dvh bg-base max-w-md mx-auto px-5 pt-6">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center mb-4"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <ArrowLeft size={20} className="text-text-primary" />
        </button>
        <p className="text-text-secondary text-sm">Note not found.</p>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto relative pb-24">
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
          <h1 className="font-heading font-extrabold text-xl text-text-primary">Note Detail</h1>
        </div>

        {/* Child Info */}
        <div className="flex flex-col items-center mb-6">
          <Avatar name={note.children?.full_name} size={64} />
          <h2 className="font-heading font-bold text-lg text-text-primary mt-3">{note.children?.full_name}</h2>
        </div>

        <h3 className="font-heading font-bold text-base text-text-primary mb-4">Observation Log</h3>

        {/* Author & Shift cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div
            className="bg-card rounded-[1.5rem] p-4"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
              <User size={16} className="text-primary" />
            </div>
            <p className="text-[10px] text-text-muted uppercase font-semibold tracking-wide">Author</p>
            <p className="text-sm font-semibold text-text-primary mt-0.5">{note.profiles?.full_name || 'Unknown'}</p>
          </div>
          <div
            className="bg-card rounded-[1.5rem] p-4"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <div className="w-8 h-8 rounded-xl bg-purple/10 flex items-center justify-center mb-2">
              <Moon size={16} className="text-purple" />
            </div>
            <p className="text-[10px] text-text-muted uppercase font-semibold tracking-wide">Shift</p>
            <p className="text-sm font-semibold text-text-primary mt-0.5">{note.shift_type || 'N/A'}</p>
          </div>
        </div>

        {/* AI Summary */}
        <div
          className="bg-primary/5 rounded-[1.5rem] p-4 mb-4"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="text-primary" />
            <p className="text-xs font-heading font-bold text-primary">AI Summary</p>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">
            {note.ai_summary || 'No AI summary yet.'}
          </p>
        </div>

        {/* Date/Time */}
        <div className="flex items-center gap-4 mb-4">
          {note.note_date && (
            <span className="flex items-center gap-1.5 text-xs text-text-secondary">
              <Calendar size={14} className="text-text-muted" />
              {format(new Date(note.note_date), 'MMMM d, yyyy')}
            </span>
          )}
          {note.note_time && (
            <span className="flex items-center gap-1.5 text-xs text-text-secondary">
              <Clock size={14} className="text-text-muted" />
              {note.note_time.slice(0, 5)}
            </span>
          )}
        </div>

        {/* Full text */}
        <div
          className="bg-card rounded-[1.5rem] p-5 mb-6"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">{note.details}</p>
        </div>
      </div>

      {/* Edit FAB */}
      <button
        onClick={() => navigate(`/staff/notes/${id}/edit`)}
        className="fixed bottom-28 right-6 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center z-40"
        style={{ boxShadow: '0 6px 20px rgba(69,132,255,0.4)' }}
      >
        <Pencil size={22} />
      </button>
    </div>
  )
}
