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
    deptCounts,
    yearEnrolments,
    attendanceCounts,
    publishedResults,
    currentSemester,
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
    prisma.department.findMany({
      where: { isActive: true },
      select: {
        name: true,
        _count: { select: { students: { where: { status: 'ACTIVE' } } } },
      },
    }),
    prisma.enrolment.findMany({
      where: { createdAt: { gte: new Date(new Date().getFullYear(), 0, 1) } },
      select: { createdAt: true },
    }),
    prisma.attendance.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    prisma.result.findMany({
      where: { status: 'PUBLISHED' },
      select: { grade: true },
    }),
    prisma.semester.findFirst({
      where: { isCurrent: true },
      select: { name: true, academicYear: { select: { name: true } } },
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

  const departmentData = deptCounts.map(d => ({ name: d.name, students: d._count.students }))

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const monthBuckets = Array(12).fill(0)
  for (const e of yearEnrolments) monthBuckets[e.createdAt.getMonth()]++
  const enrollmentTrend = months.map((month, i) => ({ month, enrolments: monthBuckets[i] }))

  const attendanceData = attendanceCounts.map(a => ({ name: a.status, value: a._count._all }))

  const gradeBuckets: Record<string, number> = {}
  for (const r of publishedResults) {
    const key = r.grade || 'Ungraded'
    gradeBuckets[key] = (gradeBuckets[key] || 0) + 1
  }
  const performanceData = Object.entries(gradeBuckets).map(([name, value]) => ({ name, value }))

  return (
    <div className="space-y-6 min-h-svh">
      <div className="flex flex-wrap items-center justify-between gap-2 animate-glass-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#E2E8F0]">
            Institute Overview
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {currentSemester
              ? `${currentSemester.academicYear.name} · ${currentSemester.name}`
              : 'Current academic term'}
          </p>
        </div>
      </div>

      <DashboardStats stats={stats} userRole={session.user.role || 'STUDENT'} />

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <div
          className="lg:col-span-2 xl:col-span-2 animate-glass-in"
          style={{ animationDelay: '220ms' }}
        >
          <ChartsSection
            userRole={session.user.role || 'STUDENT'}
            departmentData={departmentData}
            enrollmentTrend={enrollmentTrend}
            attendanceData={attendanceData}
            performanceData={performanceData}
          />
        </div>
        <div className="space-y-6">
          <div className="animate-glass-in" style={{ animationDelay: '280ms' }}>
            <QuickActions userRole={session.user.role || 'STUDENT'} />
          </div>
          <div className="animate-glass-in" style={{ animationDelay: '340ms' }}>
            <UpcomingEvents exams={upcomingExams} />
          </div>
        </div>
      </div>

      <div
        className="grid gap-6 lg:grid-cols-2 animate-glass-in"
        style={{ animationDelay: '400ms' }}
      >
        <RecentActivity
          recentStudents={recentStudents}
          recentApplications={recentApplications}
          recentPayments={recentPayments}
        />
      </div>
    </div>
  )
}