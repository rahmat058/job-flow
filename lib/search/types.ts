export type SearchHit = {
  id: string
  type: 'application' | 'company' | 'contact' | 'note' | 'skill' | 'interview' | 'task'
  title: string
  subtitle?: string
  href: string
}
