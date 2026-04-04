import { Inbox } from 'lucide-react'

export default function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', message = 'Items will appear here once added.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center px-6">
      <div className="w-16 h-16 rounded-full bg-section flex items-center justify-center">
        <Icon size={28} className="text-text-muted" />
      </div>
      <h3 className="font-heading font-bold text-lg text-text-primary">{title}</h3>
      <p className="text-sm text-text-secondary">{message}</p>
    </div>
  )
}
