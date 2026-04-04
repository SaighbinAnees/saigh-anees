import BottomNav from './BottomNav'

export default function Layout({ children, role }) {
  return (
    <div className="min-h-dvh bg-base pb-24 max-w-md mx-auto relative">
      {children}
      <BottomNav role={role} />
    </div>
  )
}
