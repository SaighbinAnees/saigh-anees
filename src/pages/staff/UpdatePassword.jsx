import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'

export default function UpdatePassword() {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [form, setForm] = useState({
    current: '',
    newPassword: '',
    confirm: '',
  })

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleUpdate = async () => {
    if (!form.current) {
      toast.error('Please enter your current password')
      return
    }
    if (form.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters')
      return
    }
    if (form.newPassword !== form.confirm) {
      toast.error('New passwords do not match')
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: form.newPassword })
      if (error) throw error
      toast.success('Password updated successfully')
      navigate(-1)
    } catch (err) {
      toast.error(err.message || 'Failed to update password')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const PasswordInput = ({ label, value, field, show, onToggle }) => (
    <div>
      <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={handleChange(field)}
          className="w-full bg-section rounded-2xl px-4 py-3.5 pr-12 text-sm text-text-primary font-body focus:outline-none focus:border-b-2 focus:border-primary transition-all"
          placeholder={`Enter ${label.toLowerCase()}`}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )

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
          <h1 className="font-heading font-extrabold text-2xl text-text-primary">Update Password</h1>
        </div>

        {/* Form */}
        <div className="flex flex-col gap-4">
          <PasswordInput
            label="Current Password"
            value={form.current}
            field="current"
            show={showCurrent}
            onToggle={() => setShowCurrent(!showCurrent)}
          />
          <PasswordInput
            label="New Password"
            value={form.newPassword}
            field="newPassword"
            show={showNew}
            onToggle={() => setShowNew(!showNew)}
          />
          <PasswordInput
            label="Confirm Password"
            value={form.confirm}
            field="confirm"
            show={showConfirm}
            onToggle={() => setShowConfirm(!showConfirm)}
          />

          <button
            onClick={handleUpdate}
            disabled={saving}
            className="w-full bg-orange text-white font-heading font-bold text-sm rounded-[1.5rem] py-4 mt-4 disabled:opacity-60 transition-opacity"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </div>
    </Layout>
  )
}
