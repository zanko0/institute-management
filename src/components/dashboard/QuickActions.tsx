'use client'

import Link from 'next/link'
import {
  UserPlus,
  GraduationCap,
  BookOpen,
  Calendar,
  DollarSign,
  Library,
  FileText,
  ChevronRight,
} from 'lucide-react'

interface QuickActionItem {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  roles?: string[]
}

const quickActions: QuickActionItem[] = [
  {
    title: 'Students',
    description: 'Register or manage students',
    icon: UserPlus,
    href: '/students',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'REGISTRAR'],
  },
  {
    title: 'Admissions',
    description: 'Process new application',
    icon: GraduationCap,
    href: '/admissions',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'REGISTRAR'],
  },
  {
    title: 'Courses',
    description: 'Add or manage courses',
    icon: BookOpen,
    href: '/courses',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'DEPARTMENT_HEAD'],
  },
  {
    title: 'Record Attendance',
    description: 'Mark class attendance',
    icon: Calendar,
    href: '/attendance',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'DEPARTMENT_HEAD', 'TEACHER'],
  },
  {
    title: 'Invoices',
    description: 'Generate student invoice',
    icon: DollarSign,
    href: '/finance/invoices',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT'],
  },
  {
    title: 'Payments',
    description: 'Process student payment',
    icon: DollarSign,
    href: '/finance/payments',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT'],
  },
  {
    title: 'Book Loans',
    description: 'Loan book to student',
    icon: Library,
    href: '/library/loans',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'LIBRARIAN'],
  },
  {
    title: 'Examinations',
    description: 'Schedule examination',
    icon: FileText,
    href: '/examinations',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'DEPARTMENT_HEAD', 'TEACHER'],
  },
]

interface QuickActionsProps {
  userRole: string
}

export function QuickActions({ userRole }: QuickActionsProps) {
  const filteredActions = quickActions.filter(
    action => !action.roles || action.roles.includes(userRole)
  )

  return (
    <div className="rounded-2xl glass-card overflow-hidden animate-glass-in">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
        <h2 className="text-base font-semibold text-slate-900 dark:text-[#E2E8F0]">
          Quick Actions
        </h2>
      </div>
      <div className="divide-y divide-slate-200/70 dark:divide-white/10">
        {filteredActions.slice(0, 6).map((action) => (
          <Link
            key={action.title}
            href={action.href}
            className="group flex items-center gap-3.5 px-5 py-3.5 hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
          >
            <action.icon className="w-4 h-4 shrink-0 text-slate-500 group-hover:text-cyan-500 dark:text-slate-400 dark:group-hover:text-cyan-400 transition-colors" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {action.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {action.description}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        ))}
      </div>
    </div>
  )
}