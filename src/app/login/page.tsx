'use client'

import { useState, useEffect, Suspense } from 'react'
import { signIn, getCsrfToken } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  Eye,
  EyeOff,
  Building2,
  GraduationCap,
  CalendarCheck,
  ShieldCheck,
  Sun,
  Moon,
  ArrowRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const DEMO_ROLES = [
  { label: 'Super Admin', email: 'superadmin@institute.edu' },
  { label: 'Admin', email: 'admin@institute.edu' },
  { label: 'Teacher', email: 'teacher@institute.edu' },
  { label: 'Student', email: 'student@institute.edu' },
]

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'
  const error = searchParams.get('error')

  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'

  const handleSelectRole = (role: { label: string; email: string }) => {
    setSelectedRole(role.label)
    setEmail(role.email)
    setPassword('Admin@123')
    setFormError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    setIsLoading(true)

    try {
      const csrfToken = await getCsrfToken()

      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        csrfToken,
      })

      if (result?.error) {
        setFormError('Invalid email or password')
      } else {
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      setFormError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative min-h-svh flex items-center justify-center bg-slate-50 bg-[radial-gradient(ellipse_at_top_right,_rgba(14,165,233,0.16),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(99,102,241,0.12),_transparent_50%)] dark:bg-[#070D19] dark:bg-[radial-gradient(ellipse_at_top_right,_rgba(34,211,238,0.16),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.12),_transparent_50%)] p-4 sm:p-6">
      {/* Top-right theme toggle */}
      <button
        type="button"
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        className="fixed top-4 right-4 p-2.5 rounded-xl glass-card text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
        aria-label={mounted ? (isDark ? 'Switch to light mode' : 'Switch to dark mode') : 'Toggle theme'}
      >
        {mounted ? (isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />) : <span className="block w-5 h-5" />}
      </button>

      {/* Framed 50/50 split card */}
      <div className="w-full max-w-4xl rounded-3xl overflow-hidden glass-card animate-glass-in grid lg:grid-cols-2">
        {/* Left: Academic Identity Panel */}
        <div className="relative hidden lg:flex flex-col justify-between p-9 bg-gradient-to-br from-sky-50 via-cyan-50/70 to-indigo-50 text-slate-900 border-r border-slate-200/80 dark:from-[#0B1220] dark:via-[#0F1E3A] dark:to-[#082F49] dark:text-white dark:border-white/10">
          <div>
            <div className="inline-flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-300">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold text-base leading-tight">Institute MS</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Academic Portal</p>
              </div>
            </div>

            <h2 className="mt-10 text-3xl font-bold tracking-tight leading-tight">
              Manage your campus in one place.
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Unified workspace for student admissions, timetables, attendance, examinations, finance, and library records.
            </p>
          </div>

          <div className="space-y-3.5 mt-10">
            <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200">
              <div className="w-8 h-8 rounded-lg bg-white/80 border border-slate-200/80 dark:bg-white/10 dark:border-transparent flex items-center justify-center text-cyan-600 dark:text-cyan-300 shrink-0">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span>Student profiles, courses &amp; enrolments</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200">
              <div className="w-8 h-8 rounded-lg bg-white/80 border border-slate-200/80 dark:bg-white/10 dark:border-transparent flex items-center justify-center text-cyan-600 dark:text-cyan-300 shrink-0">
                <CalendarCheck className="w-4 h-4" />
              </div>
              <span>Live attendance, exams &amp; fee tracking</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200">
              <div className="w-8 h-8 rounded-lg bg-white/80 border border-slate-200/80 dark:bg-white/10 dark:border-transparent flex items-center justify-center text-cyan-600 dark:text-cyan-300 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span>Role-based access for 8 staff &amp; student roles</span>
            </div>
          </div>

          <p className="mt-10 text-xs text-slate-500 dark:text-slate-400">
            © 2026 Institute Management System
          </p>
        </div>

        {/* Right: Sign-in Form */}
        <div className="p-7 sm:p-9 flex flex-col justify-center">
          {/* Mobile brand header */}
          <div className="flex items-center gap-2.5 mb-6 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-semibold text-lg text-slate-900 dark:text-white">
              Institute MS
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight leading-tight text-slate-900 dark:text-white">
              Welcome back
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Sign in with your institute credentials
            </p>
          </div>

          {/* Inline role selector pills (Class Optima style) */}
          <div className="mt-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Quick-fill demo role
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DEMO_ROLES.map((role) => {
                const active = selectedRole === role.label
                return (
                  <button
                    key={role.label}
                    type="button"
                    onClick={() => handleSelectRole(role)}
                    className={cn(
                      'px-2.5 py-2 rounded-xl text-xs font-medium border transition-all whitespace-nowrap text-center',
                      active
                        ? 'bg-cyan-50 text-cyan-700 border-cyan-400 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/50'
                        : 'bg-slate-100/80 text-slate-700 border-slate-200/80 hover:bg-slate-200/70 dark:bg-white/5 dark:text-slate-300 dark:border-white/10 dark:hover:bg-white/10'
                    )}
                  >
                    {role.label}
                  </button>
                )
              })}
            </div>
          </div>

          {(error || formError) && (
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl text-red-700 dark:text-red-300 text-sm">
              {formError || 'Invalid credentials. Please try again.'}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setSelectedRole(null)
                }}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 transition-colors"
                placeholder="admin@institute.edu"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-11 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 transition-colors"
                  placeholder="••••••••"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold whitespace-nowrap bg-sky-600 hover:bg-sky-500 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-svh flex items-center justify-center bg-slate-50 dark:bg-[#070D19] px-4">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl glass-card text-cyan-600 dark:text-cyan-400 mb-4">
              <Building2 className="w-7 h-7" />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">Loading...</p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}