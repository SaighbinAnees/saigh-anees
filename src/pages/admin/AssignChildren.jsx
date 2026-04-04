import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronUp, Check } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'

export default function AssignChildren() {
  const navigate = useNavigate()
  const [staff, setStaff] = useState([])
  const [children, setChildren] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [selectedChildren, setSelectedChildren] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [{ data: s }, { data: c }] = await Promise.all([
      supabase.from('profiles').select('*').eq('role', 'staff').order('full_name'),
      supabase.from('children').select('*').order('full_name'),
    ])
    setStaff(s || [])
    setChildren(c || [])
    setLoading(false)
  }

  const getAssigned = (staffId) => children.filter((c) => c.key_worker_id === staffId)

  const toggleExpand = (staffId) => {
    if (expanded === staffId) {
      setExpanded(null)
      setSelectedChildren([])
    } else {
      setExpanded(staffId)
      setSelectedChildren(getAssigned(staffId).map((c) => c.id))
    }
  }

  const toggleChild = (childId) => {
    setSelectedChildren((prev) =>
      prev.includes(childId) ? prev.filter((id) => id !== childId) : [...prev, childId]
    )
  }

  const handleAssign = async (staffId) => {
    try {
      const currentlyAssigned = getAssigned(staffId).map((c) => c.id)
      const toAssign = selectedChildren.filter((id) => !currentlyAssigned.includes(id))
      const toUnassign = currentlyAssigned.filter((id) => !selectedChildren.includes(id))

      const promises = []
      if (toAssign.length > 0) {
        promises.push(supabase.from('children').update({ key_worker_id: staffId }).in('id', toAssign))
      }
      if (toUnassign.length > 0) {
        promises.push(supabase.from('children').update({ key_worker_id: null }).in('id', toUnassign))
      }
      await Promise.all(promises)
      toast.success('Assignments updated')
      await fetchData()
      setExpanded(null)
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <div className="min-h-dvh bg-base max-w-md mx-auto"><LoadingSpinner /></div>

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto pb-8">
      <div className="px-5 pt-14">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">Assign Children</h1>
        </div>

        <div className="flex flex-col gap-3">
          {staff.map((s) => {
            const assigned = getAssigned(s.id)
            const isExpanded = expanded === s.id
            return (
              <div key={s.id} className="bg-card rounded-2xl overflow-hidden" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
                <button onClick={() => toggleExpand(s.id)} className="w-full p-4 flex items-center gap-3 text-left">
                  <Avatar name={s.full_name} size={40} />
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-bold text-sm">{s.full_name || 'Unnamed'}</p>
                    <p className="text-xs text-text-muted">{assigned.length} children assigned</p>
                  </div>
                  {isExpanded ? <ChevronUp size={18} className="text-text-muted" /> : <ChevronDown size={18} className="text-text-muted" />}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4">
                    <div className="bg-section rounded-xl p-2 max-h-60 overflow-y-auto">
                      {children.map((c) => (
                        <button key={c.id} onClick={() => toggleChild(c.id)}
                          className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-card/50 transition-colors text-left">
                          <div className={`w-5 h-5 rounded-lg flex items-center justify-center ${selectedChildren.includes(c.id) ? 'bg-primary' : 'bg-card'}`}>
                            {selectedChildren.includes(c.id) && <Check size={12} className="text-white" />}
                          </div>
                          <Avatar name={c.full_name} size={28} />
                          <p className="text-sm">{c.full_name}</p>
                        </button>
                      ))}
                    </div>
                    <button onClick={() => handleAssign(s.id)}
                      className="w-full mt-3 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold">
                      Save Assignments
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
