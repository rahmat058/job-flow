import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { auth } from '@/lib/auth'

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  const user = session?.user?.id
    ? {
        name: session.user.name?.trim() || 'JobFlow user',
        image: session.user.image ?? null,
      }
    : null

  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <SiteHeader user={user} />
      {children}
      <SiteFooter />
    </div>
  )
}
