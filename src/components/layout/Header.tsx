'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'
import {
  Bell,
  Menu,
  LogOut,
  User,
  Settings,
  ChevronDown,
  Sun,
  Moon,
  Search,
  CornerDownLeft,
} from 'lucide-react'

interface HeaderProps {
  onMenuClick: () => void
  sidebarCollapsed?: boolean
}

const COMMAND_ROUTES = [
  { label: 'Dashboard', group: 'Overview', href: '/dashboard' },
  { label: 'Students', group: 'People', href: '/students' },
  { label: 'Admissions', group: 'People', href: '/admissions' },
  { label: 'Teachers', group: 'People', href: '/teachers' },
  { label: 'Courses', group: 'Academics', href: '/courses' },
  { label: 'Enrolments', group: 'Academics', href: '/enrolments' },
  { label: 'Attendance', group: 'Academics', href: '/attendance' },
  { label: 'Timetables', group: 'Academics', href: '/timetables' },
  { label: 'Examinations', group: 'Academics', href: '/examinations' },
  { label: 'Exam Results', group: 'Academics', href: '/examinations/results' },
  { label: 'Departments', group: 'Structure', href: '/departments' },
  { label: 'Programmes', group: 'Structure', href: '/programmes' },
  { label: 'Finance Overview', group: 'Finance', href: '/finance' },
  { label: 'Invoices', group: 'Finance', href: '/finance/invoices' },
  { label: 'Payments', group: 'Finance', href: '/finance/payments' },
  { label: 'Library Books', group: 'Library', href: '/library/books' },
  { label: 'Library Loans', group: 'Library', href: '/library/loans' },
  { label: 'Reports', group: 'Admin', href: '/reports' },
  { label: 'Announcements', group: 'Admin', href: '/announcements' },
  { label: 'Settings', group: 'Admin', href: '/settings' },
]

export function Header({ onMenuClick, sidebarCollapsed }: HeaderProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showCommand, setShowCommand] = useState(false)
  const [commandQuery, setCommandQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const userMenuRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const commandInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setShowCommand((prev) => !prev)
        setCommandQuery('')
        setActiveIndex(0)
      } else if (e.key === 'Escape') {
        setShowCommand(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (showCommand) {
      setTimeout(() => commandInputRef.current?.focus(), 0)
    }
  }, [showCommand])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false)
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredCommands = useMemo(() => {
    const q = commandQuery.trim().toLowerCase()
    if (!q) return COMMAND_ROUTES
    return COMMAND_ROUTES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    )
  }, [commandQuery])

  const handleSelectRoute = (href: string) => {
    setShowCommand(false)
    setCommandQuery('')
    router.push(href)
  }

  const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (filteredCommands.length ? (prev + 1) % filteredCommands.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) =>
        filteredCommands.length ? (prev - 1 + filteredCommands.length) % filteredCommands.length : 0
      )
    } else if (e.key === 'Enter' && filteredCommands[activeIndex]) {
      e.preventDefault()
      handleSelectRoute(filteredCommands[activeIndex].href)
    }
  }

  const darkMode = mounted && resolvedTheme === 'dark'

  const toggleDarkMode = () => {
    setTheme(darkMode ? 'light' : 'dark')
  }

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  const user = session?.user
  const initials = user?.name ? user.name.charAt(0).toUpperCase() : 'U'

  return (
    <>
      <header
        className={cn(
          'fixed top-0 right-0 left-0 z-30 h-16 glass-surface text-slate-900 border-b border-slate-200/80 dark:text-slate-100 dark:border-white/10 transition-[left] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
          sidebarCollapsed ? 'lg:left-16' : 'lg:left-64'
        )}
      >
        <div className="flex items-center justify-between h-full px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1F2838] transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowCommand(true)
                setCommandQuery('')
                setActiveIndex(0)
              }}
              className="hidden sm:flex items-center justify-between w-64 sm:w-80 px-3 py-2 rounded-xl text-sm bg-slate-100/80 text-slate-500 border border-slate-200/80 hover:border-slate-300 dark:bg-white/5 dark:text-slate-400 dark:border-white/10 dark:hover:border-white/20 transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-slate-400" />
                <span>Jump to page...</span>
              </span>
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono rounded bg-white/80 dark:bg-white/10 border border-slate-200 dark:border-white/15 text-slate-500 dark:text-slate-300">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1F2838] transition-colors"
              aria-label={mounted ? (darkMode ? 'Switch to light mode' : 'Switch to dark mode') : 'Toggle theme'}
            >
              {mounted ? (
                darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />
              ) : (
                <span className="block w-5 h-5" />
              )}
            </button>

            <div className="relative" ref={notificationsRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1F2838] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 glass-surface rounded-2xl shadow-xl border border-slate-200/80 dark:border-white/10 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900 dark:text-[#E2E8F0]">Notifications</h3>
                    <button className="text-sm text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    <div className="px-4 py-6 text-center text-slate-500 dark:text-slate-400 text-sm">
                      No new notifications
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1F2838] transition-colors"
                aria-label="User menu"
              >
                {user?.image ? (
                  <img
                    src={user.image}
                    alt={user.name || 'User'}
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-[#1F2838] flex items-center justify-center">
                    <span className="text-sm font-medium text-slate-800 dark:text-[#E2E8F0]">
                      {initials}
                    </span>
                  </div>
                )}
                <span className="hidden md:block text-sm font-medium text-slate-800 dark:text-[#E2E8F0]">
                  {user?.name || 'User'}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 hidden md:block" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 glass-surface rounded-2xl shadow-xl border border-slate-200/80 dark:border-white/10 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/10">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-200">{user?.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                  </div>
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-[#E2E8F0] dark:hover:bg-white/5"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-[#E2E8F0] dark:hover:bg-white/5"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </Link>
                  <div className="border-t border-slate-200/70 dark:border-white/10 my-2" />
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Command Palette (Ctrl+K) */}
      {showCommand && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowCommand(false)}
        >
          <div
            className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/15 w-full max-w-lg overflow-hidden animate-glass-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200/70 dark:border-white/10">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                ref={commandInputRef}
                type="text"
                value={commandQuery}
                onChange={(e) => {
                  setCommandQuery(e.target.value)
                  setActiveIndex(0)
                }}
                onKeyDown={handleCommandKeyDown}
                placeholder="Type a page name (Students, Invoices, Attendance...)"
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCommand(false)}
                onContextMenu={(e) => {
                  e.preventDefault()
                  setShowCommand(false)
              }}
              aria-label="Close command palette"
              className="px-2 py-0.5 text-[11px] font-mono rounded-md border border-slate-200 dark:border-white/15 bg-slate-100/80 dark:bg-white/5 text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/30 transition-colors shrink-0"
            >
             Esc
            </button>
            </div>

            <div className="max-h-72 overflow-y-auto p-2">
              {filteredCommands.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching pages
                </p>
              ) : (
                filteredCommands.map((item, idx) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleSelectRoute(item.href)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors',
                      idx === activeIndex
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                    )}
                  >
                    <span className="font-medium">{item.label}</span>
                    <span
                      className={cn(
                        'flex items-center gap-1.5 text-xs',
                        idx === activeIndex ? 'text-sky-100' : 'text-slate-400'
                      )}
                    >
                      {item.group}
                      {idx === activeIndex && <CornerDownLeft className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}