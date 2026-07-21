import Link from 'next/link'
import { cn } from '@/lib/utils/cn'
import { cva, type VariantProps } from 'class-variance-authority'

/**
 * Shared JobFlow button styles (Design.md: Primary / Secondary / Tertiary / Danger).
 * Filled variants force white label + icon via `text-white` and `[&_svg]:text-white`.
 */
const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary-700 text-white hover:bg-[#117560] active:bg-[#0e624f] [&_svg]:text-white',
        /** Filled alternate for Edit — neutral slate + white text/icon (not teal / not danger) */
        edit: 'bg-neutral-800 text-white hover:bg-neutral-700 active:bg-neutral-900 [&_svg]:text-white',
        secondary:
          'border border-primary-700 bg-surface text-primary-700 hover:bg-primary-100 active:bg-primary-200 [&_svg]:text-primary-700',
        /** Outline cancel — soft red fill + error text/border (dismiss / leave without saving) */
        cancel: 'border border-error bg-[#FEF2F2] text-error hover:bg-[#FEE2E2] active:bg-[#FECACA] [&_svg]:text-error',
        tertiary: 'bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 active:bg-neutral-200',
        danger: 'bg-error text-white hover:bg-[#dc2626] active:bg-[#b91c1c] [&_svg]:text-white',
        link: 'h-auto gap-1 bg-transparent px-0 text-primary-700 hover:bg-transparent hover:underline active:bg-transparent [&_svg]:text-primary-700',
      },
      size: {
        sm: 'h-8 px-3 text-small',
        md: 'h-9 px-4 text-body',
        lg: 'h-10 px-5 rounded-lg text-body',
        icon: 'size-8 p-0 text-body',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export type ButtonLinkProps = Omit<React.ComponentProps<typeof Link>, 'className'> &
  VariantProps<typeof buttonVariants> & {
    className?: string
  }

/** Next.js Link styled with the shared button variants. */
export function ButtonLink({ className, variant, size = 'md', ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { buttonVariants }
