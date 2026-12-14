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
  Plus,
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
    title: 'New Student',
    description: 'Register a new student',
    icon: UserPlus,
    href: '/students/new',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'REGISTRAR'],
  },
  {
    title: 'New Admission',
    description: 'Process new application',
    icon: GraduationCap,
    href: '/admissions/new',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'REGISTRAR'],
  },
  {
    title: 'Create Course',
    description: 'Add a new course',
    icon: BookOpen,
    href: '/courses/new',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'DEPARTMENT_HEAD'],
  },
  {
    title: 'Record Attendance',
    description: 'Mark class attendance',
    icon: Calendar,
    href: '/attendance/new',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'DEPARTMENT_HEAD', 'TEACHER'],
  },
  {
    title: 'Create Invoice',
    description: 'Generate student invoice',
    icon: DollarSign,
    href: '/finance/invoices/new',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT'],
  },
  {
    title: 'Record Payment',
    description: 'Process student payment',
    icon: DollarSign,
    href: '/finance/payments/new',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT'],
  },
  {
    title: 'Issue Book',
    description: 'Loan book to student',
    icon: Library,
    href: '/library/loans/new',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'LIBRARIAN'],
  },
  {
    title: 'Create Exam',
    description: 'Schedule examination',
    icon: FileText,
    href: '/examinations/new',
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
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-[#E2E8F0]">
          Quick Actions
        </h2>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-1">
        {filteredActions.slice(0, 6).map((action, index) => (
          <Link
            key={index}
            href={action.href}
            className="flex items-center gap-4 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5 transition-colors duration-200"
          >
            <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-600 dark:bg-[#1F2838] dark:text-cyan-400">
              <action.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-900 dark:text-[#E2E8F0] truncate">
                {action.title}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
                {action.description}
              </p>
            </div>
            <Plus className="w-5 h-5 text-slate-400 shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  )
}