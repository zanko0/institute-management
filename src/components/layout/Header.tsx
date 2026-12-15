'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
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
} from 'lucide-react'

interface HeaderProps {
  onMenuClick: () => void
  sidebarCollapsed?: boolean
}

export function Header({ onMenuClick, sidebarCollapsed }: HeaderProps) {
  const { data: session } = useSession()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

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
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 glass-surface text-slate-900 border-b border-slate-200/80 dark:text-slate-100 dark:border-white/10 transition-[left] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
        sidebarCollapsed ? 'left-16' : 'left-64'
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

          <div className="hidden sm:block relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="search"
              placeholder="Search..."
              className="w-64 sm:w-80 pl-10 pr-4 py-2 rounded-lg text-sm bg-slate-100 text-slate-900 placeholder:text-slate-500 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-400 dark:border-white/10"
            />
          </div>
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
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#0F172A] rounded-xl shadow-lg border border-slate-200 dark:border-white/10 py-2 z-50">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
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
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#0F172A] rounded-xl shadow-lg border border-slate-200 dark:border-white/10 py-2 z-50">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10">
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
                <div className="border-t border-slate-200 dark:border-white/10 my-2" />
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
  )
}