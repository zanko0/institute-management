'use client'

import { useState, useEffect } from 'react'
import { SessionProvider } from 'next-auth/react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { ThemeProvider } from './ThemeProvider'
import { Toaster } from 'sonner'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'

interface DashboardLayoutProps {
  children: React.ReactNode
  userRole: string
}

export function DashboardLayout({ children, userRole }: DashboardLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
const pathname = usePathname()
  useEffect(() => {
    const savedCollapsed = localStorage.getItem('sidebarCollapsed')
    if (savedCollapsed !== null) {
      setSidebarCollapsed(JSON.parse(savedCollapsed))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(sidebarCollapsed))
  }, [sidebarCollapsed])

  const toggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileSidebarOpen(!mobileSidebarOpen)
    } else {
      setSidebarCollapsed(!sidebarCollapsed)
    }
  }

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false)
  }

  return (
      <div className="min-h-svh bg-slate-50 bg-[radial-gradient(ellipse_at_top_right,_rgba(14,165,233,0.12),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(99,102,241,0.08),_transparent_50%)] text-slate-900 dark:bg-[#070D19] dark:bg-[radial-gradient(ellipse_at_top_right,_rgba(34,211,238,0.12),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.08),_transparent_50%)] dark:text-slate-100">
        <Sidebar
          userRole={userRole}
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebar}
        />

        <Header
          onMenuClick={toggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
        />

        <div
          className={cn(
            'transition-[padding] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] min-h-svh pt-16',
            sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
          )}
        >
          {mobileSidebarOpen && (
            <div
              className="fixed inset-0 z-30 bg-black/50 lg:hidden"
              onClick={closeMobileSidebar}
              aria-hidden="true"
            />
          )}

          <main className="p-4 lg:p-6 lg:pb-16">
            <div key={pathname}>
              {children}
            </div>
          </main>
        </div>
        <Toaster position="top-right" richColors />
      </div>
  )
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        {children}
      </ThemeProvider>
    </SessionProvider>
  )
}