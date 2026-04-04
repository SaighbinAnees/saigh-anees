import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Edit, Phone, MessageCircle } from 'lucide-react'
import { format, isToday, isYesterday } from 'date-fns'
import toast from 'react-hot-toast'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

const roleBadgeColor = (role) => {
  switch (role?.toLowerCase()) {
    case 'admin': return 'bg-purple/10 text-purple'
    case 'manager': return 'bg-primary/10 text-primary'
    case 'staff': return 'bg-success/10 text-success'
    default: return 'bg-section text-text-secondary'
  }
}

const formatMessageTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isToday(date)) return format(date, 'h:mm a')
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMM d')
}

export default function MessagesList() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [contacts, setContacts] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!user) return
    fetchContacts()
  }, [user])

  const fetchContacts = async () => {
    setLoading(true)
    try {
      // Get all profiles except current user
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, full_name, role')
        .neq('id', user.id)
        .order('full_name')

      if (error) throw error

      // Get the latest message for each contact
      const contactsWithMessages = await Promise.all(
        (profiles || []).map(async (profile) => {
          const { data: messages } = await supabase
            .from('messages')
            .select('content, created_at, sender_id')
            .or(`and(sender_id.eq.${user.id},receiver_id.eq.${profile.id}),and(sender_id.eq.${profile.id},receiver_id.eq.${user.id})`)
            .order('created_at', { ascending: false })
            .limit(1)

          return {
            ...profile,
            lastMessage: messages?.[0] || null,
          }
        })
      )

      // Sort: contacts with messages first (by recency), then others alphabetically
      contactsWithMessages.sort((a, b) => {
        if (a.lastMessage && b.lastMessage) {
          return new Date(b.lastMessage.created_at) - new Date(a.lastMessage.created_at)
        }
        if (a.lastMessage) return -1
        if (b.lastMessage) return 1
        return (a.full_name || '').localeCompare(b.full_name || '')
      })

      setContacts(contactsWithMessages)
    } catch (err) {
      console.error('Failed to fetch contacts:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredContacts = contacts.filter((c) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return c.full_name?.toLowerCase().includes(q) || c.role?.toLowerCase().includes(q)
  })

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Header */}
        <h1 className="font-heading font-extrabold text-2xl text-text-primary mb-5">Messages</h1>

        {/* Search */}
        <div
          className="bg-card rounded-[1.5rem] flex items-center gap-3 px-4 py-3 mb-5"
          style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
        >
          <Search size={18} className="text-text-muted shrink-0" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted font-body"
          />
        </div>

        {/* Emergency Support Card */}
        <button
          className="w-full bg-orange/10 rounded-[1.5rem] p-4 flex items-center gap-3 mb-4 text-left"
          onClick={() => window.location.href = 'tel:999'}
        >
          <div className="w-11 h-11 rounded-full bg-orange/20 flex items-center justify-center shrink-0">
            <Phone size={20} className="text-orange" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-heading font-bold text-sm text-text-primary">Emergency Support</p>
            <p className="text-xs text-text-secondary mt-0.5">24/7 safeguarding helpline</p>
          </div>
          <span className="bg-orange text-white text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0">
            PINNED
          </span>
        </button>

        {/* Contacts */}
        {loading ? (
          <LoadingSpinner text="Loading contacts..." />
        ) : filteredContacts.length === 0 ? (
          <EmptyState icon={MessageCircle} title="No contacts found" message="Team members will appear here." />
        ) : (
          <div className="flex flex-col gap-2 mb-6">
            {filteredContacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => navigate(`/staff/messages/${contact.id}`)}
                className="bg-card rounded-[1.5rem] p-4 flex items-center gap-3 w-full text-left"
                style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
              >
                <div className="relative shrink-0">
                  <Avatar name={contact.full_name} size={44} />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-success ring-2 ring-card" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-heading font-semibold text-sm text-text-primary truncate">{contact.full_name}</p>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 capitalize ${roleBadgeColor(contact.role)}`}>
                      {contact.role}
                    </span>
                  </div>
                  {contact.lastMessage && (
                    <p className="text-xs text-text-secondary mt-0.5 truncate">
                      {contact.lastMessage.sender_id === user.id ? 'You: ' : ''}
                      {contact.lastMessage.content}
                    </p>
                  )}
                </div>
                {contact.lastMessage && (
                  <p className="text-[10px] text-text-muted shrink-0">
                    {formatMessageTime(contact.lastMessage.created_at)}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Compose FAB */}
      <button
        onClick={() => toast('Coming soon', { icon: '💬' })}
        className="fixed bottom-28 right-6 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center z-40"
        style={{ boxShadow: '0 6px 20px rgba(69,132,255,0.4)' }}
      >
        <Edit size={22} />
      </button>
    </Layout>
  )
}
