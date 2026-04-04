import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://lngyyagioptsweuvcbkx.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxuZ3l5YWdpb3B0c3dldXZjYmt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwNTk1NjcsImV4cCI6MjA5MDYzNTU2N30.EGCzAo8kSqY0mOZ9u5TnlObac4N8TqxJt3KeiXFiXc4'
)

async function seedUsers() {
  // Create admin user
  console.log('Creating admin user...')
  const { data: admin, error: adminErr } = await supabase.auth.signUp({
    email: 'admin@villagehomecare.co.uk',
    password: 'Admin123!',
  })
  if (adminErr) {
    console.log('Admin signup error (may already exist):', adminErr.message)
  } else {
    console.log('Admin auth user created:', admin.user?.id)
    // Update profile
    const { error: profileErr } = await supabase
      .from('profiles')
      .upsert({ id: admin.user.id, full_name: 'Admin User', role: 'admin', email: 'admin@villagehomecare.co.uk' })
    if (profileErr) console.log('Admin profile error:', profileErr.message)
    else console.log('Admin profile set')
  }

  // Sign out
  await supabase.auth.signOut()

  // Create staff user
  console.log('Creating staff user...')
  const { data: staff, error: staffErr } = await supabase.auth.signUp({
    email: 'sarah@villagehomecare.co.uk',
    password: 'Staff123!',
  })
  if (staffErr) {
    console.log('Staff signup error (may already exist):', staffErr.message)
  } else {
    console.log('Staff auth user created:', staff.user?.id)
    const { error: profileErr } = await supabase
      .from('profiles')
      .upsert({ id: staff.user.id, full_name: 'Sarah Johnson', role: 'staff', email: 'sarah@villagehomecare.co.uk' })
    if (profileErr) console.log('Staff profile error:', profileErr.message)
    else console.log('Staff profile set')
  }

  await supabase.auth.signOut()
  console.log('Done!')
}

seedUsers().catch(console.error)
