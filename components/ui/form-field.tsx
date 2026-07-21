export function FormField({
  label,
  error,
  required,
  className,
  children,
}: {
  label: string
  error?: string
  required?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <label className={className ?? 'block space-y-1.5'}>
      <span className="text-small font-semibold text-neutral-700">
        {label}
        {required ? <span className="text-error"> *</span> : null}
      </span>
      {children}
      {error ? <span className="text-xsmall text-error block">{error}</span> : null}
    </label>
  )
}
