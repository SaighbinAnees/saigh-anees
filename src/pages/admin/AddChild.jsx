import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function AddChild() {
  const navigate = useNavigate()
  const [staff, setStaff] = useState([])
  const [form, setForm] = useState({
    full_name: '', date_of_birth: '', gender: 'Male', address: '', phone: '', email: '',
    emergency_contact_name: '', emergency_contact_phone: '', medical_notes: '', key_worker_id: '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('profiles').select('id, full_name').eq('role', 'staff').then(({ data }) => setStaff(data || []))
  }, [])

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.full_name.trim()) e.full_name = 'Name is required'
    if (!form.date_of_birth) e.date_of_birth = 'DOB is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const { error } = await supabase.from('children').insert({
        ...form,
        key_worker_id: form.key_worker_id || null,
      })
      if (error) throw error
      toast.success('Child added successfully')
      navigate(-1)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const genders = ['Male', 'Female', 'Other']
  const inputCls = 'w-full px-4 py-3 rounded-2xl bg-section text-sm border-b-2 border-transparent focus:border-primary transition-colors'

  return (
    <div className="min-h-dvh bg-base max-w-md mx-auto">
      <div className="px-5 pt-14 pb-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-card"><ArrowLeft size={18} /></button>
          <h1 className="font-heading font-extrabold text-xl">Add Child</h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <input placeholder="Full Name *" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} className={inputCls} />
            {errors.full_name && <p className="text-danger text-xs mt-1 ml-2">{errors.full_name}</p>}
          </div>
          <div>
            <label className="text-xs text-text-secondary ml-2 mb-1 block">Date of Birth *</label>
            <input type="date" value={form.date_of_birth} onChange={(e) => set('date_of_birth', e.target.value)} className={inputCls} />
            {errors.date_of_birth && <p className="text-danger text-xs mt-1 ml-2">{errors.date_of_birth}</p>}
          </div>

          <div>
            <label className="text-xs text-text-secondary ml-2 mb-1.5 block">Gender</label>
            <div className="flex gap-2">
              {genders.map((g) => (
                <button key={g} type="button" onClick={() => set('gender', g)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${form.gender === g ? 'bg-primary text-white' : 'bg-section text-text-secondary'}`}
                >{g}</button>
              ))}
            </div>
          </div>

          <input placeholder="Address" value={form.address} onChange={(e) => set('address', e.target.value)} className={inputCls} />
          <input placeholder="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inputCls} />
          <input placeholder="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputCls} />

          <div className="bg-orange/10 rounded-2xl p-4 mt-2">
            <h3 className="font-heading font-bold text-sm text-orange mb-3">Emergency Contact</h3>
            <div className="flex flex-col gap-3">
              <input placeholder="Contact Name" value={form.emergency_contact_name} onChange={(e) => set('emergency_contact_name', e.target.value)} className={inputCls} />
              <input placeholder="Contact Phone" value={form.emergency_contact_phone} onChange={(e) => set('emergency_contact_phone', e.target.value)} className={inputCls} />
            </div>
          </div>

          <textarea placeholder="Medical Notes" value={form.medical_notes} onChange={(e) => set('medical_notes', e.target.value)} rows={3} className={inputCls + ' resize-none'} />

          <div>
            <label className="text-xs text-text-secondary ml-2 mb-1 block">Assign Key Worker</label>
            <select value={form.key_worker_id} onChange={(e) => set('key_worker_id', e.target.value)} className={inputCls}>
              <option value="">Select staff member</option>
              {staff.map((s) => <option key={s.id} value={s.id}>{s.full_name || 'Unnamed'}</option>)}
            </select>
          </div>

          <button type="submit" disabled={saving}
            className="w-full py-3.5 rounded-2xl text-white font-heading font-bold text-sm mt-2 disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #ffa500, #e09000)' }}
          >
            {saving ? 'Adding...' : 'Add Child'}
          </button>
        </form>
      </div>
    </div>
  )
}
