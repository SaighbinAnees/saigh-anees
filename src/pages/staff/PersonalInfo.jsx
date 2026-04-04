import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import Layout from '../../components/Layout'
import { useAuth } from '../../hooks/useAuth'

export default function PersonalInfo() {
  const { user, profile, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
  })

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
      })
    }
  }, [profile])

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      toast.error('Full name is required')
      return
    }
    setSaving(true)
    try {
      await updateProfile({ full_name: form.full_name.trim(), phone: form.phone.trim() })
      toast.success('Profile updated successfully')
    } catch (err) {
      toast.error('Failed to update profile')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout role="staff">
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
          <h1 className="font-heading font-extrabold text-2xl text-text-primary">
            Personal Information
          </h1>
        </div>

        {/* Form */}
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">
              Full Name
            </label>
            <input
              type="text"
              value={form.full_name}
              onChange={handleChange('full_name')}
              className="w-full bg-section rounded-2xl px-4 py-3.5 text-sm text-text-primary font-body focus:outline-none focus:border-b-2 focus:border-primary transition-all"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">
              Phone
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={handleChange('phone')}
              className="w-full bg-section rounded-2xl px-4 py-3.5 text-sm text-text-primary font-body focus:outline-none focus:border-b-2 focus:border-primary transition-all"
              placeholder="Enter your phone number"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">
              Email
            </label>
            <input
              type="email"
              value={user?.email || ''}
              readOnly
              className="w-full bg-section rounded-2xl px-4 py-3.5 text-sm text-text-muted font-body cursor-not-allowed"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-orange text-white font-heading font-bold text-sm rounded-[1.5rem] py-4 mt-4 disabled:opacity-60 transition-opacity"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </Layout>
  )
}
