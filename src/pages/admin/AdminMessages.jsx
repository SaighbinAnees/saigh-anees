import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Edit3, AlertTriangle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import toast from 'react-hot-toast'

export default function AdminMessages() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [contacts, setContacts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('profiles').select('*').neq('id', user.id).order('full_name').then(({ data }) => {
      setContacts(data || [])
      setLoading(false)
    })
  }, [])

  const filtered = contacts.filter((c) =>
    (c.full_name || c.email || '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <Layout role="admin"><LoadingSpinner /></Layout>

  return (
    <Layout role="admin">
      <div className="px-5 pt-14 pb-4">
        <h1 className="font-heading font-extrabold text-2xl mb-4">Messages</h1>

        <div className="relative mb-4">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" placeholder="Search contacts..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors" />
        </div>

        <button className="w-full bg-orange/10 rounded-2xl p-4 flex items-center gap-3 mb-4 text-left" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <div className="w-10 h-10 rounded-full bg-orange/20 flex items-center justify-center">
            <AlertTriangle size={18} className="text-orange" />
          </div>
          <div>
            <p className="font-heading font-bold text-sm text-orange">Emergency Support</p>
            <p className="text-[10px] text-text-secondary">Available 24/7 for urgent matters</p>
          </div>
        </button>

        {filtered.length === 0 ? (
          <EmptyState title="No contacts" message="Staff members will appear here" />
        ) : (
          <div className="flex flex-col gap-1">
            {filtered.map((c) => (
              <button key={c.id} onClick={() => navigate(`/admin/messages/${c.id}`)}
                className="w-full bg-card rounded-2xl p-3 flex items-center gap-3 text-left" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <div className="relative">
                  <Avatar name={c.full_name || c.email} size={44} />
                  <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success border-2 border-card"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-heading font-bold text-sm truncate">{c.full_name || 'Unnamed'}</p>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${c.role === 'admin' ? 'bg-purple/10 text-purple' : 'bg-primary/10 text-primary'}`}>
                      {(c.role || 'staff').toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted truncate">Tap to message</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <button onClick={() => toast('Compose feature coming soon')}
        className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center z-40"
        style={{ boxShadow: '0 4px 16px rgba(69,132,255,0.4)' }}>
        <Edit3 size={22} />
      </button>
    </Layout>
  )
}
