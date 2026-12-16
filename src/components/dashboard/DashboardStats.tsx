'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  UserPlus,
  UserCheck,
  BookOpen,
  Calendar,
} from 'lucide-react'

interface StatCardProps {
  title: string
  value: number | string
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  delay?: number
}

function StatCard({ title, value, subtitle, icon: Icon, href, delay = 0 }: StatCardProps) {
  return (
    <Link
      href={href}
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        'block rounded-2xl p-5 glass-card glass-card-hover animate-glass-in'
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-1.5 text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {value}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            {subtitle}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-100/80 text-slate-600 dark:bg-white/5 dark:text-cyan-400 shrink-0">
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Link>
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
  const statCards: Omit<StatCardProps, 'delay'>[] = [
    {
      title: 'Active Students',
      value: stats.activeStudents,
      subtitle: `of ${stats.totalStudents} total`,
      icon: UserCheck,
      href: '/students?status=ACTIVE',
    },
    {
      title: 'Active Courses',
      value: stats.totalCourses,
      subtitle: `across ${stats.totalDepartments} ${stats.totalDepartments === 1 ? 'department' : 'departments'}`,
      icon: BookOpen,
      href: '/courses',
    },
    {
      title: 'Active Enrolments',
      value: stats.activeEnrolments,
      subtitle: 'current enrolments',
      icon: Calendar,
      href: '/enrolments',
    },
    {
      title: 'Pending Admissions',
      value: stats.pendingAdmissions,
      subtitle: stats.pendingAdmissions === 0 ? 'all caught up' : 'awaiting review',
      icon: UserPlus,
      href: '/admissions?status=PENDING',
    },
  ]

  const filteredCards = userRole === 'STUDENT' ? statCards.slice(0, 3) : statCards

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {filteredCards.map((card, index) => (
        <StatCard key={card.title} delay={index * 60} {...card} />
      ))}
    </div>
  )
}