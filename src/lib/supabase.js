import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://lngyyagioptsweuvcbkx.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxuZ3l5YWdpb3B0c3dldXZjYmt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwNTk1NjcsImV4cCI6MjA5MDYzNTU2N30.EGCzAo8kSqY0mOZ9u5TnlObac4N8TqxJt3KeiXFiXc4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
