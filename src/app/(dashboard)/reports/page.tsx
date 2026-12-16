import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { GraduationCap, DollarSign, CheckCircle, Library } from 'lucide-react'

const reportLinks = [
  {
    title: 'Academic Reports',
    description: 'Student distribution, enrolments, and teacher workload',
    href: '/reports/academic',
    icon: GraduationCap,
  },
  {
    title: 'Financial Reports',
    description: 'Collected revenue, outstanding balances, and payment methods',
    href: '/reports/financial',
    icon: DollarSign,
  },
  {
    title: 'Attendance Reports',
    description: 'Attendance rates, course totals, and monthly trends',
    href: '/reports/attendance',
    icon: CheckCircle,
  },
  {
    title: 'Library Reports',
    description: 'Book catalog, loan volume, and top borrowers',
    href: '/reports/library',
    icon: Library,
  },
]

export default async function ReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [
    totalStudents,
    totalTeachers,
    totalStaff,
    totalCourses,
    totalEnrolments,
  ] = await Promise.all([
    prisma.student.count({ where: { status: 'ACTIVE' } }),
    prisma.teacher.count({ where: { employmentStatus: 'ACTIVE' } }),
    prisma.staff.count({ where: { employmentStatus: 'ACTIVE' } }),
    prisma.course.count({ where: { isActive: true } }),
    prisma.enrolment.count({ where: { status: 'ACTIVE' } }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reports</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Analytical reports across academics, finance, attendance, and library
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Students</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
            {totalStudents}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Teachers</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {totalTeachers}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Staff</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalStaff}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Courses</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalCourses}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Active Enrolments
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalEnrolments}
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {reportLinks.map((report) => (
          <Link
            key={report.href}
            href={report.href}
            className="glass-card glass-card-hover p-6 flex flex-col items-start gap-3"
          >
            <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-cyan-400">
              <report.icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {report.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {report.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}