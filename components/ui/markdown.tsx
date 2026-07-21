import { cn } from '@/lib/utils/cn'
import { markdownToHtml } from '@/lib/markdown/to-html'

export function Markdown({
  content,
  className,
}: {
  content: string
  className?: string
}) {
  const html = markdownToHtml(content)
  return (
    <div
      className={cn('prose-jobflow space-y-2 text-body', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
