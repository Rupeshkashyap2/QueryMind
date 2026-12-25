import { Hammer } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import { card, muted } from '../components/ui/styles'

export default function ComingSoon({ title }) {
  return (
    <>
      <PageHeader title={title}>Check the address or use the menu.</PageHeader>
      <div className={`${card} flex flex-col items-center gap-2 py-16 text-center`}>
        <Hammer className="text-indigo-500" />
        <p className={`text-sm ${muted}`}>There is nothing here.</p>
      </div>
    </>
  )
}
