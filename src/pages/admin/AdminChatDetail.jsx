import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { format } from 'date-fns'

export default function AdminChatDetail() {
  const { id: recipientId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [recipient, setRecipient] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMsg, setNewMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    fetchData()
    const channel = supabase.channel('admin-chat-' + recipientId)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const msg = payload.new
        if ((msg.sender_id === user.id && msg.receiver_id === recipientId) ||
            (msg.sender_id === recipientId && msg.receiver_id === user.id)) {
          setMessages((prev) => [...prev, msg])
        }
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [recipientId])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const fetchData = async () => {
    const [{ data: r }, { data: m }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', recipientId).single(),
      supabase.from('messages').select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${recipientId}),and(sender_id.eq.${recipientId},receiver_id.eq.${user.id})`)
        .order('created_at'),
    ])
    setRecipient(r)
    setMessages(m || [])
    setLoading(false)
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!newMsg.trim() || sending) return
    setSending(true)
    try {
      await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: recipientId,
        content: newMsg.trim(),
      })
      setNewMsg('')
    } catch (err) { console.error(err) }
    finally { setSending(false) }
  }

  if (loading) return <div className="min-h-dvh bg-base max-w-md mx-auto"><LoadingSpinner /></div>

  return (
    <div className="h-dvh bg-base max-w-md mx-auto flex flex-col">
      <div className="px-4 pt-14 pb-3 bg-card" style={{ boxShadow: '0px 4px 16px rgba(25,28,30,0.04)' }}>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-section"><ArrowLeft size={18} /></button>
          <Avatar name={recipient?.full_name || 'User'} size={36} />
          <div>
            <p className="font-heading font-bold text-sm">{recipient?.full_name || 'User'}</p>
            <p className="text-[10px] text-text-muted capitalize">{recipient?.role || 'staff'}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <p className="text-center text-[10px] text-text-muted mb-4">TODAY</p>
        {messages.map((msg) => {
          const isMine = msg.sender_id === user.id
          return (
            <div key={msg.id} className={`flex mb-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${isMine ? 'text-white rounded-br-md' : 'bg-card rounded-bl-md'}`}
                style={isMine ? { background: 'linear-gradient(135deg, #4584ff, #610061)' } : { boxShadow: '0px 4px 12px rgba(25,28,30,0.04)' }}>
                <p className="text-sm">{msg.content}</p>
                <p className={`text-[9px] mt-1 ${isMine ? 'text-white/60' : 'text-text-muted'}`}>
                  {msg.created_at ? format(new Date(msg.created_at), 'HH:mm') : ''}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="px-4 pb-6 pt-2">
        <div className="flex items-center gap-2 bg-card rounded-2xl px-4 py-2" style={{ boxShadow: '0px 4px 16px rgba(25,28,30,0.06)' }}>
          <input type="text" placeholder="Type a message..." value={newMsg} onChange={(e) => setNewMsg(e.target.value)}
            className="flex-1 text-sm bg-transparent py-1.5" />
          <button type="submit" disabled={sending || !newMsg.trim()}
            className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center disabled:opacity-40">
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  )
}
