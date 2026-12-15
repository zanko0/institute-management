'use client'

import { cn } from '@/lib/utils'
import {
  UserPlus,
  UserCheck,
  BookOpen,
  Calendar,
  TrendingUp,
} from 'lucide-react'

interface StatCardProps {
  title: string
  value: number | string
  icon: React.ComponentType<{ className?: string }>
  trend?: {
    value: number
    label: string
  }
  href?: string
  delay?: number
}

function StatCard({ title, value, icon: Icon, trend, href, delay = 0 }: StatCardProps) {
  return (
    <a
    href={href}
    style={{ animationDelay: `${delay}ms` }}
    className={cn(
      'block rounded-2xl p-5 glass-card glass-card-hover animate-glass-in',
      href && 'cursor-pointer'
    )}
  >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
            {title}
          </p>
          <p className="text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {value}
          </p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
                {trend.value > 0 ? '+' : ''}{trend.value}% {trend.label}
              </span>
            </div>
          )}
        </div>
        <div className="p-3 rounded-xl bg-slate-100 text-slate-700 dark:bg-[#1F2838] dark:text-cyan-400">
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </a>
  )
}

interface DashboardStatsProps {
  stats: {
    totalStudents: number
    activeStudents: number
    graduatedStudents: number
    pendingAdmissions: number
    totalTeachers: number
    totalStaff: number
    totalDepartments: number
    totalCourses: number
    activeEnrolments: number
  }
  userRole: string
}

export function DashboardStats({ stats, userRole }: DashboardStatsProps) {
  const statCards = [
    {
      title: 'Active Students',
      value: stats.activeStudents,
      icon: UserCheck,
      href: '/students?status=ACTIVE',
    },
    {
      title: 'Active Courses',
      value: stats.totalCourses,
      icon: BookOpen,
      href: '/courses',
    },
    {
      title: 'Active Enrolments',
      value: stats.activeEnrolments,
      icon: Calendar,
      href: '/enrolments',
    },
    {
      title: 'Pending Admissions',
      value: stats.pendingAdmissions,
      icon: UserPlus,
      href: '/admissions?status=PENDING',
    },
  ]

  const filteredCards = userRole === 'STUDENT' ? statCards.slice(0, 3) : statCards

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {filteredCards.map((card, index) => (
      <StatCard key={index} delay={index * 60} {...card} />
    ))}
    </div>
  )
}