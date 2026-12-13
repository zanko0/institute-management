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
  DollarSign,
  TrendingUp,
} from 'lucide-react'

interface StatCardProps {
  title: string
  value: number | string
  icon: React.ComponentType<{ className?: string }>
  color: string
  trend?: {
    value: number
    label: string
  }
  href?: string
}

function StatCard({ title, value, icon: Icon, color, trend, href }: StatCardProps) {
  return (
    <a
      href={href}
      className={cn(
        'card p-6 hover:shadow-md transition-shadow',
        href && 'cursor-pointer'
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
            {title}
          </p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                {trend.value > 0 ? '+' : ''}{trend.value}% {trend.label}
              </span>
            </div>
          )}
        </div>
        <div className={cn('p-3 rounded-xl', color)}>
          <Icon className="w-6 h-6 text-white" />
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
      color: 'bg-primary-500',
      href: '/students',
    },
    {
      title: 'Active Students',
      value: stats.activeStudents,
      icon: UserCheck,
      color: 'bg-green-500',
      href: '/students?status=ACTIVE',
    },
    {
      title: 'Graduated',
      value: stats.graduatedStudents,
      icon: GraduationCap,
      color: 'bg-purple-500',
      href: '/students?status=GRADUATED',
    },
    {
      title: 'Pending Admissions',
      value: stats.pendingAdmissions,
      icon: UserPlus,
      color: 'bg-yellow-500',
      href: '/admissions?status=PENDING',
    },
    {
      title: 'Total Teachers',
      value: stats.totalTeachers,
      icon: GraduationCap,
      color: 'bg-blue-500',
      href: '/teachers',
    },
    {
      title: 'Total Staff',
      value: stats.totalStaff,
      icon: Users,
      color: 'bg-gray-500',
      href: '/staff',
    },
    {
      title: 'Departments',
      value: stats.totalDepartments,
      icon: Building2,
      color: 'bg-indigo-500',
      href: '/departments',
    },
    {
      title: 'Active Courses',
      value: stats.totalCourses,
      icon: BookOpen,
      color: 'bg-teal-500',
      href: '/courses',
    },
    {
      title: 'Active Enrolments',
      value: stats.activeEnrolments,
      icon: Calendar,
      color: 'bg-orange-500',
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