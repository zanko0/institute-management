'use client'

import { cn } from '@/lib/utils'
import {
  Users,
  GraduationCap,
  UserPlus,
  UserCheck,
  Building2,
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
}

function StatCard({ title, value, icon: Icon, trend, href }: StatCardProps) {
  return (
    <a
      href={href}
      className={cn(
        'block rounded-2xl p-5 bg-white border border-slate-200 shadow-sm hover:shadow-md dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none dark:hover:bg-white/[0.06] transition-all',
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
      title: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      href: '/students',
    },
    {
      title: 'Active Students',
      value: stats.activeStudents,
      icon: UserCheck,
      href: '/students?status=ACTIVE',
    },
    {
      title: 'Graduated',
      value: stats.graduatedStudents,
      icon: GraduationCap,
      href: '/students?status=GRADUATED',
    },
    {
      title: 'Pending Admissions',
      value: stats.pendingAdmissions,
      icon: UserPlus,
      href: '/admissions?status=PENDING',
    },
    {
      title: 'Total Teachers',
      value: stats.totalTeachers,
      icon: GraduationCap,
      href: '/teachers',
    },
    {
      title: 'Total Staff',
      value: stats.totalStaff,
      icon: Users,
      href: '/staff',
    },
    {
      title: 'Departments',
      value: stats.totalDepartments,
      icon: Building2,
      href: '/departments',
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
  ]

  // Filter cards based on user role
  const filteredCards = statCards.filter((_, index) => {
    if (userRole === 'STUDENT') return index < 3
    if (userRole === 'TEACHER') return index < 6
    if (userRole === 'ACCOUNTANT') return [0, 1, 2, 3, 8].includes(index)
    if (userRole === 'LIBRARIAN') return [0, 1, 2, 3].includes(index)
    return true
  })

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filteredCards.map((card, index) => (
        <StatCard key={index} {...card} />
      ))}
    </div>
  )
}