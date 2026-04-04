import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { format, isToday, isYesterday } from 'date-fns'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

const formatDateSeparator = (dateStr) => {
  const date = new Date(dateStr)
  if (isToday(date)) return 'TODAY'
  if (isYesterday(date)) return 'YESTERDAY'
  return format(date, 'MMMM d, yyyy').toUpperCase()
}

export default function ChatDetail() {
  const { recipientId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [recipient, setRecipient] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)
  const channelRef = useRef(null)

  useEffect(() => {
    if (!user) return
    fetchRecipient()
    fetchMessages()

    // Real-time subscription
    channelRef.current = supabase
      .channel(`chat-${user.id}-${recipientId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          const msg = payload.new
          // Only add messages relevant to this conversation
          if (
            (msg.sender_id === user.id && msg.receiver_id === recipientId) ||
            (msg.sender_id === recipientId && msg.receiver_id === user.id)
          ) {
            setMessages((prev) => {
              // Avoid duplicates
              if (prev.find((m) => m.id === msg.id)) return prev
              return [...prev, msg]
            })
          }
        }
      )
      .subscribe()

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }
    }
  }, [user, recipientId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchRecipient = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role')
        .eq('id', recipientId)
        .single()

      if (error) throw error
      setRecipient(data)
    } catch (err) {
      console.error('Failed to fetch recipient:', err)
    }
  }

  const fetchMessages = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${recipientId}),and(sender_id.eq.${recipientId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true })

      if (error) throw error
      setMessages(data || [])
    } catch (err) {
      console.error('Failed to fetch messages:', err)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    const content = newMessage.trim()
    if (!content || sending) return

    setSending(true)
    setNewMessage('')
    try {
      const { error } = await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: recipientId,
        content,
      })
      if (error) throw error
    } catch (err) {
      console.error('Failed to send message:', err)
      setNewMessage(content)
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Group messages by date for separators
  const getDateKey = (dateStr) => format(new Date(dateStr), 'yyyy-MM-dd')

  const renderedDates = new Set()

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto flex flex-col">
      {/* Header */}
      <div
        className="px-5 py-4 bg-card flex items-center gap-3 shrink-0"
        style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
      >
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-2xl bg-section flex items-center justify-center shrink-0"
        >
          <ArrowLeft size={20} className="text-text-primary" />
        </button>
        {recipient && (
          <>
            <div className="relative shrink-0">
              <Avatar name={recipient.full_name} size={40} />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success ring-2 ring-card" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-heading font-bold text-sm text-text-primary truncate">{recipient.full_name}</p>
              <p className="text-xs text-text-secondary capitalize">{recipient.role}</p>
            </div>
          </>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {loading ? (
          <LoadingSpinner text="Loading messages..." />
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm text-text-muted">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isSent = msg.sender_id === user.id
              const dateKey = getDateKey(msg.created_at)
              let showDateSeparator = false
              if (!renderedDates.has(dateKey)) {
                renderedDates.add(dateKey)
                showDateSeparator = true
              }

              return (
                <div key={msg.id}>
                  {showDateSeparator && (
                    <div className="flex items-center justify-center my-4">
                      <span className="bg-section text-text-muted text-[10px] font-semibold px-3 py-1 rounded-full">
                        {formatDateSeparator(msg.created_at)}
                      </span>
                    </div>
                  )}
                  <div className={`flex mb-3 ${isSent ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[75%] px-4 py-3 ${
                        isSent
                          ? 'rounded-[1.25rem] rounded-br-md text-white'
                          : 'bg-card rounded-[1.25rem] rounded-bl-md'
                      }`}
                      style={
                        isSent
                          ? { background: 'linear-gradient(135deg, #4584ff, #610061)', boxShadow: '0px 4px 12px rgba(69,132,255,0.3)' }
                          : { boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }
                      }
                    >
                      <p className={`text-sm leading-relaxed ${isSent ? 'text-white' : 'text-text-primary'}`}>
                        {msg.content}
                      </p>
                      <p className={`text-[10px] mt-1 ${isSent ? 'text-white/70 text-right' : 'text-text-muted'}`}>
                        {format(new Date(msg.created_at), 'h:mm a')}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Bar */}
      <div
        className="px-4 py-3 bg-card shrink-0"
        style={{ boxShadow: '0px -4px 16px rgba(25,28,30,0.04)' }}
      >
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-section rounded-full px-4 py-3 text-sm text-text-primary font-body placeholder:text-text-muted"
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim() || sending}
            className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center shrink-0 disabled:opacity-40 transition-all"
            style={{ boxShadow: '0 4px 12px rgba(69,132,255,0.3)' }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
