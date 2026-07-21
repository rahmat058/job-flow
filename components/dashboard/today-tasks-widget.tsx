import Link from 'next/link'
import { ArrowRight, CheckSquare } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'

type TaskRow = {
  id: string
  title: string
  dueDate: Date | null
  application: { jobTitle: string; company: { name: string } | null } | null
}

export function TodayTasksWidget({ tasks }: { tasks: TaskRow[] }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return <Card className="shadow-level-1"><CardHeader className="flex-row items-center justify-between"><div><CardTitle>Today&apos;s tasks</CardTitle><p className="mt-1 text-small text-neutral-500">Due today and overdue</p></div><CheckSquare className="size-5 text-primary-700" /></CardHeader>{tasks.length === 0 ? <p className="text-body text-neutral-500">Nothing due today. You&apos;re all caught up.</p> : <ul className="space-y-2">{tasks.map((task) => { const overdue = task.dueDate !== null && task.dueDate < today; return <li key={task.id} className="flex items-center justify-between gap-3 rounded-md bg-neutral-50 px-3 py-2"><div><Link href={`/tasks/${task.id}`} className="font-semibold text-neutral-900 hover:text-primary-700">{task.title}</Link><p className="text-small text-neutral-500">{task.application?.jobTitle ?? 'Unlinked task'}</p></div><span className={overdue ? 'text-small font-semibold text-coral-600' : 'text-small text-neutral-500'}>{overdue ? 'Overdue' : 'Today'}</span></li> })}</ul>}<Link href="/tasks" className="mt-4 inline-flex items-center gap-1 text-small font-semibold text-primary-700 hover:underline">View all tasks <ArrowRight className="size-4" /></Link></Card>
}
