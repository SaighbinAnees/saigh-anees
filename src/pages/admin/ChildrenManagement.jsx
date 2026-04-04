import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'
import Avatar from '../../components/Avatar'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { differenceInYears } from 'date-fns'

export default function ChildrenManagement() {
  const navigate = useNavigate()
  const [children, setChildren] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChildren()
  }, [])

  const fetchChildren = async () => {
    const { data } = await supabase
      .from('children')
      .select('*, profiles:key_worker_id(full_name)')
      .order('full_name')
    setChildren(data || [])
    setLoading(false)
  }

  const filtered = children.filter((c) =>
    (c.full_name || '').toLowerCase().includes(search.toLowerCase())
  )

  const getAge = (dob) => {
    if (!dob) return null
    return differenceInYears(new Date(), new Date(dob))
  }

  if (loading) return <Layout role="admin"><LoadingSpinner /></Layout>

  return (
    <Layout role="admin">
      <div className="px-5 pt-14 pb-4">
        <h1 className="font-heading font-extrabold text-2xl mb-4">Children</h1>

        <div className="relative mb-4">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search children..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No children found" message="Add children to get started" />
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((child) => (
              <button
                key={child.id}
                onClick={() => navigate(`/admin/children/${child.id}`)}
                className="bg-card rounded-2xl p-4 flex items-center gap-3 text-left w-full"
                style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
              >
                <Avatar name={child.full_name} size={44} />
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-bold text-sm">{child.full_name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {getAge(child.date_of_birth) !== null && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        {getAge(child.date_of_birth)} yrs
                      </span>
                    )}
                    {child.profiles?.full_name && (
                      <span className="text-[10px] text-text-muted truncate">KW: {child.profiles.full_name}</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={() => navigate('/admin/children/add')}
        className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-orange text-white flex items-center justify-center z-40"
        style={{ boxShadow: '0 4px 16px rgba(255,165,0,0.4)' }}
      >
        <Plus size={24} />
      </button>
    </Layout>
  )
}
