'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserPlus,
  UserCheck,
  Building2,
  BookOpen,
  Calendar,
  Clock,
  CheckCircle,
  FileText,
  BarChart,
  DollarSign,
  Library,
  Megaphone,
  FileBadge,
  Settings,
  Shield,
  History,
  ChevronLeft,
  ChevronRight,
  Building,
  UserCog,
  Award,
} from 'lucide-react'

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  roles?: string[]
}

const navigation: Record<string, NavItem[]> = {
  dashboard: [
    { title: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { title: 'Analytics', href: '/dashboard/analytics', icon: BarChart },
  ],
  admissions: [
    { title: 'Applications', href: '/admissions', icon: UserPlus },
    { title: 'Review Applications', href: '/admissions/review', icon: UserCheck },
    { title: 'Admission Statistics', href: '/admissions/statistics', icon: BarChart },
  ],
  students: [
    { title: 'All Students', href: '/students', icon: Users },
    { title: 'Enrolments', href: '/enrolments', icon: BookOpen },
    { title: 'Student Profiles', href: '/students/profiles', icon: UserCog },
  ],
  teachers: [
    { title: 'All Teachers', href: '/teachers', icon: GraduationCap },
    { title: 'Teaching Assignments', href: '/teachers/assignments', icon: Award },
  ],
  staff: [
    { title: 'Administrative Staff', href: '/staff', icon: Building },
  ],
  academics: [
    { title: 'Departments', href: '/departments', icon: Building2 },
    { title: 'Programmes', href: '/programmes', icon: Award },
    { title: 'Courses', href: '/courses', icon: BookOpen },
    { title: 'Academic Years', href: '/academic-years', icon: Calendar },
    { title: 'Semesters', href: '/semesters', icon: Calendar },
  ],
  scheduling: [
    { title: 'Classrooms', href: '/classrooms', icon: Building },
    { title: 'Timetables', href: '/timetables', icon: Clock },
  ],
  attendance: [
    { title: 'Record Attendance', href: '/attendance', icon: CheckCircle },
    { title: 'Attendance Reports', href: '/attendance/reports', icon: FileText },
  ],
  examinations: [
    { title: 'Examinations', href: '/examinations', icon: FileText },
    { title: 'Results', href: '/examinations/results', icon: BarChart },
    { title: 'Transcripts', href: '/examinations/transcripts', icon: Award },
  ],
  finance: [
    { title: 'Invoices', href: '/finance/invoices', icon: DollarSign },
    { title: 'Payments', href: '/finance/payments', icon: DollarSign },
    { title: 'Fee Categories', href: '/finance/categories', icon: BookOpen },
    { title: 'Financial Reports', href: '/finance/reports', icon: BarChart },
  ],
  library: [
    { title: 'Books', href: '/library/books', icon: Library },
    { title: 'Loans', href: '/library/loans', icon: BookOpen },
    { title: 'Overdue', href: '/library/overdue', icon: Clock },
    { title: 'Library Reports', href: '/library/reports', icon: BarChart },
  ],
  communications: [
    { title: 'Announcements', href: '/announcements', icon: Megaphone },
  ],
  documents: [
    { title: 'Generate Documents', href: '/documents/generate', icon: FileBadge },
    { title: 'Document Records', href: '/documents', icon: FileText },
  ],
  reports: [
    { title: 'Academic Reports', href: '/reports/academic', icon: GraduationCap },
    { title: 'Financial Reports', href: '/reports/financial', icon: DollarSign },
    { title: 'Attendance Reports', href: '/reports/attendance', icon: CheckCircle },
    { title: 'Library Reports', href: '/reports/library', icon: Library },
  ],
  administration: [
    { title: 'User Management', href: '/users', icon: Users },
    { title: 'Roles & Permissions', href: '/users/roles', icon: Shield },
    { title: 'System Settings', href: '/settings', icon: Settings },
    { title: 'Audit Logs', href: '/audit-logs', icon: History },
  ],
}

const sectionOrder = [
  'dashboard',
  'admissions',
  'students',
  'teachers',
  'staff',
  'academics',
  'scheduling',
  'attendance',
  'examinations',
  'finance',
  'library',
  'communications',
  'documents',
  'reports',
  'administration',
]

const sectionLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  admissions: 'Admissions',
  students: 'Students',
  teachers: 'Teachers',
  staff: 'Staff',
  academics: 'Academic Structure',
  scheduling: 'Scheduling',
  attendance: 'Attendance',
  examinations: 'Examinations',
  finance: 'Finance',
  library: 'Library',
  communications: 'Communications',
  documents: 'Documents',
  reports: 'Reports',
  administration: 'Administration',
}

interface SidebarProps {
  userRole: string
  collapsed?: boolean
  onToggleCollapse?: () => void
}

function findActiveSection(pathname: string) {
  return sectionOrder.find(section =>
    navigation[section]?.some(
      item => pathname === item.href || pathname.startsWith(item.href + '/')
    )
  )
}

export function Sidebar({ userRole, collapsed = false, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname()
  const [expandedSections, setExpandedSections] = useState<string[]>(() => {
    const active = findActiveSection(pathname)
    return active && active !== 'dashboard' ? ['dashboard', active] : ['dashboard']
  })

  useEffect(() => {
    const active = findActiveSection(pathname)
    if (active) {
      setExpandedSections(prev => (prev.includes(active) ? prev : [...prev, active]))
    }
  }, [pathname])

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    )
  }

  const hasAccess = (item: NavItem): boolean => !item.roles || item.roles.includes(userRole)

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-svh glass-surface border-r border-slate-200/80 dark:border-white/10 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col overflow-hidden',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex flex-col h-full">
        <div
          className={cn(
            'flex items-center h-16 border-b border-slate-200/80 dark:border-white/10',
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          )}
        >
          <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden">
            <Building2 className="w-7 h-7 text-cyan-600 dark:text-cyan-400 shrink-0" />
            {!collapsed && (
              <span className="font-semibold text-lg text-slate-900 dark:text-white whitespace-nowrap">
                Institute MS
              </span>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={onToggleCollapse}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors lg:hidden"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          )}
        </div>

        <nav className={cn('flex-1 py-3 overflow-y-auto', collapsed ? 'px-2 space-y-1' : 'px-3 space-y-1')}>
          {sectionOrder.map(section => {
            const items = (navigation[section] || []).filter(hasAccess)
            if (items.length === 0) return null

            const isSectionActive = items.some(
              item => pathname === item.href || pathname.startsWith(item.href + '/')
            )

            if (collapsed) {
              const firstItem = items[0]
              return (
                <Link
                  key={section}
                  href={firstItem.href}
                  className={cn(
                    'flex items-center justify-center px-3 py-2 rounded-lg transition-colors',
                    isSectionActive
                      ? 'bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                  )}
                  title={sectionLabels[section]}
                >
                  <firstItem.icon className="w-5 h-5 shrink-0" />
                </Link>
              )
            }

            if (items.length === 1) {
              const item = items[0]
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-cyan-50 text-cyan-700 border border-cyan-200 font-medium dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                  )}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.title}
                </Link>
              )
            }

            const isExpanded = expandedSections.includes(section)

            return (
              <div key={section}>
                <button
                  onClick={() => toggleSection(section)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors',
                    isSectionActive
                      ? 'text-cyan-700 dark:text-cyan-400'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  )}
                >
                  <span className="truncate">{sectionLabels[section]}</span>
                  <ChevronRight
                    className={cn(
                      'w-3.5 h-3.5 shrink-0 transition-transform duration-200',
                      isExpanded && 'rotate-90'
                    )}
                  />
                </button>

                {isExpanded && (
                  <div className="mt-0.5 space-y-0.5 animate-glass-in">
                    {items.map(item => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap',
                          pathname === item.href
                            ? 'bg-cyan-50 text-cyan-700 border border-cyan-200 font-medium dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                        )}
                      >
                        <item.icon className="w-4 h-4 shrink-0" />
                        {item.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <div className="p-2 border-t border-slate-200/80 dark:border-white/10">
          <button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <>
                <ChevronLeft className="w-5 h-5" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  )
}