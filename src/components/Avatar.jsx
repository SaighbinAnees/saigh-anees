const colors = ['#4584ff', '#610061', '#ffa500', '#1B9E5E', '#D43535', '#6366f1', '#ec4899', '#14b8a6']

export default function Avatar({ name, size = 40, className = '' }) {
  const initials = (name || '?')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const colorIndex = (name || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length
  const bg = colors[colorIndex]

  return (
    <div
      className={`flex items-center justify-center rounded-full font-heading font-bold text-white shrink-0 ${className}`}
      style={{ width: size, height: size, backgroundColor: bg, fontSize: size * 0.38 }}
    >
      {initials}
    </div>
  )
}
