import { cn } from '@/lib/utils/cn'

export function Table({
  className,
  framed = true,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement> & { framed?: boolean }) {
  const table = (
    <table className={cn('w-full border-collapse text-left text-body', className)} {...props} />
  )

  if (!framed) return table

  return (
    <div className="w-full overflow-x-auto rounded-md border border-neutral-200 bg-surface">
      {table}
    </div>
  )
}

export function TableHeader({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('bg-neutral-50 text-xsmall font-semibold text-neutral-600', className)} {...props} />
}

export function TableBody({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('divide-y divide-neutral-200', className)} {...props} />
}

export function TableRow({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn('hover:bg-neutral-50/80', className)} {...props} />
}

export function TableHead({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn('border-b border-neutral-200 px-4 py-3 font-semibold whitespace-nowrap', className)}
      {...props}
    />
  )
}

export function TableCell({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('px-4 py-3 text-neutral-800 align-middle', className)} {...props} />
}

export type PaginationProps = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  className?: string
}

export function TablePagination({ page, pageCount, onPageChange, className }: PaginationProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between border-t border-neutral-200 px-4 py-3 text-small text-neutral-500',
        className,
      )}>
      <span>
        Page {page} of {Math.max(pageCount, 1)}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-md border border-neutral-200 px-2.5 py-1 disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <button
          type="button"
          className="rounded-md border border-neutral-200 px-2.5 py-1 disabled:opacity-40"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </div>
    </div>
  )
}
