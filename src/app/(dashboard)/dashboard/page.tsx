import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DashboardStats } from '@/components/dashboard/DashboardStats'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { UpcomingEvents } from '@/components/dashboard/UpcomingEvents'
import { ChartsSection } from '@/components/dashboard/ChartsSection'

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user) {
    return null
  }

  const [
    totalStudents,
    activeStudents,
    graduatedStudents,
    pendingAdmissions,
    totalTeachers,
    totalStaff,
    totalDepartments,
    totalCourses,
    activeEnrolments,
    recentStudents,
    recentApplications,
    upcomingExams,
    recentPayments,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({ where: { status: 'ACTIVE' } }),
    prisma.student.count({ where: { status: 'GRADUATED' } }),
    prisma.application.count({ where: { status: 'PENDING' } }),
    prisma.teacher.count(),
    prisma.staff.count(),
    prisma.department.count({ where: { isActive: true } }),
    prisma.course.count({ where: { isActive: true } }),
    prisma.enrolment.count({ where: { status: 'ACTIVE' } }),
    prisma.student.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        department: { select: { name: true } },
        programme: { select: { name: true } },
      },
    }),
    prisma.application.findMany({
      take: 5,
      orderBy: { submittedAt: 'desc' },
      include: {
        desiredDepartment: { select: { name: true } },
        desiredProgramme: { select: { name: true } },
      },
    }),
    prisma.examination.findMany({
      take: 5,
      where: {
        examDate: { gte: new Date() },
        status: { in: ['DRAFT', 'PUBLISHED'] },
      },
      orderBy: { examDate: 'asc' },
      include: {
        course: { select: { name: true, code: true } },
      },
    }),
    prisma.payment.findMany({
      take: 5,
      orderBy: { paymentDate: 'desc' },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
    }),
  ])

  const stats = {
    totalStudents,
    activeStudents,
    graduatedStudents,
    pendingAdmissions,
    totalTeachers,
    totalStaff,
    totalDepartments,
    totalCourses,
    activeEnrolments,
  }

  return (
    <div className="space-y-6 min-h-svh">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#E2E8F0]">
            Welcome back, {session.user.firstName || 'User'}
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Here&apos;s an overview of your institute&apos;s current status.
          </p>
        </div>
      </div>

      <DashboardStats stats={stats} userRole={session.user.role || 'STUDENT'} />

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <div className="lg:col-span-2 xl:col-span-2">
          <ChartsSection userRole={session.user.role || 'STUDENT'} />
        </div>
        <div className="space-y-6">
          <QuickActions userRole={session.user.role || 'STUDENT'} />
          <UpcomingEvents exams={upcomingExams} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentActivity
          recentStudents={recentStudents}
          recentApplications={recentApplications}
          recentPayments={recentPayments}
        />
      </div>
    </div>
  )
}