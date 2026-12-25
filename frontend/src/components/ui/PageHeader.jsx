import { muted } from './styles'

export default function PageHeader({ title, children }) {
  return (
    <div className="mb-6">
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      <p className={`mt-1 text-sm ${muted}`}>{children}</p>
    </div>
  )
}
