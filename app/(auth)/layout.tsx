import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Auth · JobFlow',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-full flex-1 flex-col bg-neutral-50">{children}</div>
}
