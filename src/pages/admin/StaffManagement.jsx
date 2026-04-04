import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, Plus } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'

export default function StaffManagement() {
  const navigate = useNavigate()
  const [staff, setStaff] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('profiles').select('*').order('full_name').then(({ data }) => {
      setStaff(data || [])
      setLoading(false)
    })
  }, [])

  const filtered = staff.filter((s) =>
    (s.full_name || s.email || '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="min-h-dvh bg-base max-w-md mx-auto"><LoadingSpinner /></div>

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">Staff Management</h1>
        </div>

        <div className="relative mb-4">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" placeholder="Search staff..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors" />
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No staff found" message="Add staff members to get started" />
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((s) => (
              <div key={s.id} className="bg-card rounded-2xl p-4 flex items-center gap-3" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <Avatar name={s.full_name || s.email} size={44} />
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-bold text-sm">{s.full_name || 'Unnamed'}</p>
                  <p className="text-xs text-text-muted truncate">{s.email}</p>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${s.role === 'admin' ? 'bg-purple/10 text-purple' : 'bg-primary/10 text-primary'}`}>
                  {(s.role || 'staff').toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button onClick={() => navigate('/admin/staff/add')}
        className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center z-40"
        style={{ boxShadow: '0 4px 16px rgba(69,132,255,0.4)' }}>
        <Plus size={24} />
      </button>
    </div>
  )
}
