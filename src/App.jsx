import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './hooks/useAuth'
import LoadingSpinner from './components/LoadingSpinner'

// Auth
import Login from './pages/auth/Login'

// Staff pages
import StaffDashboard from './pages/staff/Dashboard'
import NotesList from './pages/staff/NotesList'
import AddNote from './pages/staff/AddNote'
import NoteDetail from './pages/staff/NoteDetail'
import SafeguardingList from './pages/staff/SafeguardingList'
import ReportConcern from './pages/staff/ReportConcern'
import ConcernDetail from './pages/staff/ConcernDetail'
import TasksList from './pages/staff/TasksList'
import AddTask from './pages/staff/AddTask'
import ChildProfile from './pages/staff/ChildProfile'
import MessagesList from './pages/staff/MessagesList'
import ChatDetail from './pages/staff/ChatDetail'
import Notifications from './pages/staff/Notifications'
import Schedule from './pages/staff/Schedule'
import Account from './pages/staff/Account'
import PersonalInfo from './pages/staff/PersonalInfo'
import UpdatePassword from './pages/staff/UpdatePassword'
import MyActivity from './pages/staff/MyActivity'
import TimeOffRequests from './pages/staff/TimeOffRequests'
import HelpCentre from './pages/staff/HelpCentre'

// Admin pages
import AdminDashboard from './pages/admin/Dashboard'
import ChildrenManagement from './pages/admin/ChildrenManagement'
import AddChild from './pages/admin/AddChild'
import ChildDetail from './pages/admin/ChildDetail'
import StaffManagement from './pages/admin/StaffManagement'
import AddStaff from './pages/admin/AddStaff'
import AssignChildren from './pages/admin/AssignChildren'
import AdminNotes from './pages/admin/AdminNotes'
import AdminConcerns from './pages/admin/AdminConcerns'
import AdminConcernDetail from './pages/admin/AdminConcernDetail'
import Reports from './pages/admin/Reports'
import ShiftScheduling from './pages/admin/ShiftScheduling'
import MedicationOverview from './pages/admin/MedicationOverview'
import ActivityLog from './pages/admin/ActivityLog'
import AdminSettings from './pages/admin/AdminSettings'
import AdminMessages from './pages/admin/AdminMessages'
import AdminChatDetail from './pages/admin/AdminChatDetail'

function ProtectedRoute({ children, allowedRole }) {
  const { user, profile, loading } = useAuth()

  if (loading) return <div className="min-h-dvh flex items-center justify-center bg-base"><LoadingSpinner /></div>
  if (!user) return <Navigate to="/login" replace />
  if (allowedRole && profile?.role !== allowedRole) {
    return <Navigate to={profile?.role === 'admin' ? '/admin' : '/staff'} replace />
  }
  return children
}

function AuthRoute({ children }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="min-h-dvh flex items-center justify-center bg-base"><LoadingSpinner /></div>
  if (user && profile) {
    return <Navigate to={profile.role === 'admin' ? '/admin' : '/staff'} replace />
  }
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />

      {/* Staff Routes */}
      <Route path="/staff" element={<ProtectedRoute allowedRole="staff"><StaffDashboard /></ProtectedRoute>} />
      <Route path="/staff/notes" element={<ProtectedRoute allowedRole="staff"><NotesList /></ProtectedRoute>} />
      <Route path="/staff/notes/add" element={<ProtectedRoute allowedRole="staff"><AddNote /></ProtectedRoute>} />
      <Route path="/staff/notes/:id" element={<ProtectedRoute allowedRole="staff"><NoteDetail /></ProtectedRoute>} />
      <Route path="/staff/concerns" element={<ProtectedRoute allowedRole="staff"><SafeguardingList /></ProtectedRoute>} />
      <Route path="/staff/concerns/report" element={<ProtectedRoute allowedRole="staff"><ReportConcern /></ProtectedRoute>} />
      <Route path="/staff/concerns/:id" element={<ProtectedRoute allowedRole="staff"><ConcernDetail /></ProtectedRoute>} />
      <Route path="/staff/tasks" element={<ProtectedRoute allowedRole="staff"><TasksList /></ProtectedRoute>} />
      <Route path="/staff/tasks/add" element={<ProtectedRoute allowedRole="staff"><AddTask /></ProtectedRoute>} />
      <Route path="/staff/children/:id" element={<ProtectedRoute allowedRole="staff"><ChildProfile /></ProtectedRoute>} />
      <Route path="/staff/messages" element={<ProtectedRoute allowedRole="staff"><MessagesList /></ProtectedRoute>} />
      <Route path="/staff/messages/:id" element={<ProtectedRoute allowedRole="staff"><ChatDetail /></ProtectedRoute>} />
      <Route path="/staff/notifications" element={<ProtectedRoute allowedRole="staff"><Notifications /></ProtectedRoute>} />
      <Route path="/staff/schedule" element={<ProtectedRoute allowedRole="staff"><Schedule /></ProtectedRoute>} />
      <Route path="/staff/account" element={<ProtectedRoute allowedRole="staff"><Account /></ProtectedRoute>} />
      <Route path="/staff/account/personal" element={<ProtectedRoute allowedRole="staff"><PersonalInfo /></ProtectedRoute>} />
      <Route path="/staff/account/password" element={<ProtectedRoute allowedRole="staff"><UpdatePassword /></ProtectedRoute>} />
      <Route path="/staff/account/activity" element={<ProtectedRoute allowedRole="staff"><MyActivity /></ProtectedRoute>} />
      <Route path="/staff/account/time-off" element={<ProtectedRoute allowedRole="staff"><TimeOffRequests /></ProtectedRoute>} />
      <Route path="/staff/account/help" element={<ProtectedRoute allowedRole="staff"><HelpCentre /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/children" element={<ProtectedRoute allowedRole="admin"><ChildrenManagement /></ProtectedRoute>} />
      <Route path="/admin/children/add" element={<ProtectedRoute allowedRole="admin"><AddChild /></ProtectedRoute>} />
      <Route path="/admin/children/:id" element={<ProtectedRoute allowedRole="admin"><ChildDetail /></ProtectedRoute>} />
      <Route path="/admin/staff" element={<ProtectedRoute allowedRole="admin"><StaffManagement /></ProtectedRoute>} />
      <Route path="/admin/staff/add" element={<ProtectedRoute allowedRole="admin"><AddStaff /></ProtectedRoute>} />
      <Route path="/admin/assign" element={<ProtectedRoute allowedRole="admin"><AssignChildren /></ProtectedRoute>} />
      <Route path="/admin/notes" element={<ProtectedRoute allowedRole="admin"><AdminNotes /></ProtectedRoute>} />
      <Route path="/admin/concerns" element={<ProtectedRoute allowedRole="admin"><AdminConcerns /></ProtectedRoute>} />
      <Route path="/admin/concerns/:id" element={<ProtectedRoute allowedRole="admin"><AdminConcernDetail /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRole="admin"><Reports /></ProtectedRoute>} />
      <Route path="/admin/shifts" element={<ProtectedRoute allowedRole="admin"><ShiftScheduling /></ProtectedRoute>} />
      <Route path="/admin/medications" element={<ProtectedRoute allowedRole="admin"><MedicationOverview /></ProtectedRoute>} />
      <Route path="/admin/activity-log" element={<ProtectedRoute allowedRole="admin"><ActivityLog /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute allowedRole="admin"><AdminSettings /></ProtectedRoute>} />
      <Route path="/admin/messages" element={<ProtectedRoute allowedRole="admin"><AdminMessages /></ProtectedRoute>} />
      <Route path="/admin/messages/:id" element={<ProtectedRoute allowedRole="admin"><AdminChatDetail /></ProtectedRoute>} />
      <Route path="/admin/notifications" element={<ProtectedRoute allowedRole="admin"><Notifications /></ProtectedRoute>} />

      {/* Default */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              borderRadius: '1rem',
              background: '#1a1d21',
              color: '#fff',
              fontSize: '14px',
              fontFamily: "'Open Sans', sans-serif",
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}
