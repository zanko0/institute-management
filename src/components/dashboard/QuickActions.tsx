'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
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
  color: string
  roles?: string[]
}

const quickActions: QuickActionItem[] = [
  {
    title: 'New Student',
    description: 'Register a new student',
    icon: UserPlus,
    href: '/students/new',
    color: 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'REGISTRAR'],
  },
  {
    title: 'New Admission',
    description: 'Process new application',
    icon: GraduationCap,
    href: '/admissions/new',
    color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'REGISTRAR'],
  },
  {
    title: 'Create Course',
    description: 'Add a new course',
    icon: BookOpen,
    href: '/courses/new',
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'DEPARTMENT_HEAD'],
  },
  {
    title: 'Record Attendance',
    description: 'Mark class attendance',
    icon: Calendar,
    href: '/attendance/new',
    color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'DEPARTMENT_HEAD', 'TEACHER'],
  },
  {
    title: 'Create Invoice',
    description: 'Generate student invoice',
    icon: DollarSign,
    href: '/finance/invoices/new',
    color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT'],
  },
  {
    title: 'Record Payment',
    description: 'Process student payment',
    icon: DollarSign,
    href: '/finance/payments/new',
    color: 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT'],
  },
  {
    title: 'Issue Book',
    description: 'Loan book to student',
    icon: Library,
    href: '/library/loans/new',
    color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300',
    roles: ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'LIBRARIAN'],
  },
  {
    title: 'Create Exam',
    description: 'Schedule examination',
    icon: FileText,
    href: '/examinations/new',
    color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300',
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
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
      </div>
      <div className="card-body p-0">
        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-1">
          {filteredActions.slice(0, 6).map((action, index) => (
            <Link
              key={index}
              href={action.href}
              className={cn(
                'flex items-center gap-4 p-4 rounded-xl hover:shadow-md transition-all duration-200 border border-gray-100 dark:border-gray-800',
                'hover:border-primary-200 dark:hover:border-primary-800'
              )}
            >
              <div className={cn('p-3 rounded-xl', action.color)}>
                <action.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white truncate">
                  {action.title}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {action.description}
                </p>
              </div>
              <Plus className="w-5 h-5 text-gray-400" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}