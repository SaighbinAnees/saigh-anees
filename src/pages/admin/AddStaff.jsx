import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function AddStaff() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', role: 'staff' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  const inputCls = 'w-full px-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors'

  const validate = () => {
    const e = {}
    if (!form.full_name.trim()) e.full_name = 'Name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const { error } = await supabase.from('profiles').insert({
        full_name: form.full_name, email: form.email, phone: form.phone, role: form.role,
      })
      if (error) throw error
      toast.success('Staff member added')
      navigate(-1)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto">
      <div className="px-5 pt-14 pb-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">Add Staff</h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <input placeholder="Full Name *" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} className={inputCls} />
            {errors.full_name && <p className="text-danger text-xs mt-1 ml-2">{errors.full_name}</p>}
          </div>
          <div>
            <input placeholder="Email *" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputCls} />
            {errors.email && <p className="text-danger text-xs mt-1 ml-2">{errors.email}</p>}
          </div>
          <input placeholder="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inputCls} />

          <div>
            <label className="text-xs text-text-secondary ml-2 mb-1.5 block">Role</label>
            <div className="flex gap-2">
              {['staff', 'admin'].map((r) => (
                <button key={r} type="button" onClick={() => set('role', r)}
                  className={`px-5 py-2 rounded-full text-xs font-semibold transition-colors ${form.role === r ? 'bg-primary text-white' : 'bg-section text-text-secondary'}`}
                >{r.charAt(0).toUpperCase() + r.slice(1)}</button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="w-full py-3.5 rounded-2xl text-white font-heading font-bold text-sm mt-4 disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #ffa500, #e09000)' }}
          >{saving ? 'Adding...' : 'Add Staff'}</button>
        </form>
      </div>
    </div>
  )
}
