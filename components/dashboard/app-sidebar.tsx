'use client'

import { usePathname } from 'next/navigation'
import {
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  CalendarDays,
  CheckSquare,
  Contact,
  FileDown,
  FileText,
  FileUp,
  Kanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  Sparkles,
  Target,
} from 'lucide-react'
import { Logo } from '@/components/layout/logo'
import { Button } from '@/components/ui/button'
import { NavItem, Sidebar } from '@/components/ui/sidebar'
import { signOutAction } from '@/actions/auth.actions'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/applications', label: 'Applications', icon: Briefcase },
  { href: '/pipeline', label: 'Pipeline', icon: Kanban },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/companies', label: 'Companies', icon: Building2 },
  { href: '/contacts', label: 'Contacts', icon: Contact },
  { href: '/skills', label: 'Skills', icon: Sparkles },
  { href: '/resumes', label: 'Resumes', icon: FileText },
  { href: '/cover-letters', label: 'Cover letters', icon: Mail },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/interviews', label: 'Interviews', icon: CalendarDays },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/import', label: 'Import', icon: FileUp },
  { href: '/export', label: 'Export', icon: FileDown },
  { href: '/settings', label: 'Application settings', icon: Settings },
] as const

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar
      brand={<Logo href="/dashboard" />}
      footer={
        <form action={signOutAction}>
          <Button type="submit" variant="danger" size="md" className="w-full rounded-lg">
            <LogOut className="size-4" aria-hidden />
            Log out
          </Button>
        </form>
      }>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`)
        return (
          <NavItem key={href} href={href} label={label} active={active} icon={<Icon />} />
        )
      })}
    </Sidebar>
  )
}
