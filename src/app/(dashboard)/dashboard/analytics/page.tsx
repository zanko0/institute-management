import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { BarChart, Users, BookOpen, DollarSign, Clock, TrendingUp, TrendingDown, Activity, UserCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function AnalyticsPage() {
  const session = await auth()

  if (!session?.user) {
    return null
  }

  // Fetch analytics data
  const [
    totalStudents,
    activeStudents,
    newStudentsThisMonth,
    totalTeachers,
    totalCourses,
    activeEnrolments,
    totalRevenue,
    outstandingAmount,
    paymentsThisMonth,
    overdueInvoices,
    attendanceRate,
    examPassRate,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({ where: { status: 'ACTIVE' } }),
    prisma.student.count({
      where: {
        createdAt: {
          gte: new Date(new Date().setDate(1)),
        },
      },
    }),
    prisma.teacher.count(),
    prisma.course.count({ where: { isActive: true } }),
    prisma.enrolment.count({ where: { status: 'ACTIVE' } }),
    prisma.payment.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { amount: true },
    }),
    prisma.invoice.aggregate({
      where: { status: { not: 'COMPLETED' } },
      _sum: { amountDue: true },
    }),
    prisma.payment.count({
      where: {
        status: 'COMPLETED',
        paymentDate: { gte: new Date(new Date().setDate(1)) },
      },
    }),
    prisma.invoice.count({
      where: {
        status: { in: ['PENDING', 'PARTIAL', 'OVERDUE'] },
        dueDate: { lt: new Date() },
      },
    }),
    prisma.attendance.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
    prisma.result.aggregate({
      _avg: { obtainedMarks: true },
    }),
  ])

  const formatCurrency = (amount: number | null) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0)
  }

  const stats = [
    {
      title: 'Total Students',
      value: totalStudents.toLocaleString(),
      change: `+${newStudentsThisMonth} this month`,
      changeType: 'positive',
      icon: Users,
      color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Active Students',
      value: activeStudents.toLocaleString(),
      change: `${totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0}% of total`,
      changeType: 'neutral',
      icon: UserCheck,
      color: 'text-green-600 bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(totalRevenue._sum.amount),
      change: `${paymentsThisMonth} payments this month`,
      changeType: 'positive',
      icon: DollarSign,
      color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30',
    },
    {
      title: 'Outstanding Amount',
      value: formatCurrency(outstandingAmount._sum.amountDue),
      change: `${overdueInvoices} overdue invoices`,
      changeType: overdueInvoices > 0 ? 'negative' : 'neutral',
      icon: Activity,
      color: 'text-red-600 bg-red-100 dark:bg-red-900/30',
    },
    {
      title: 'Active Courses',
      value: totalCourses.toLocaleString(),
      change: `${totalTeachers} teachers`,
      changeType: 'neutral',
      icon: BookOpen,
      color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30',
    },
    {
      title: 'Active Enrolments',
      value: activeEnrolments.toLocaleString(),
      change: `${attendanceRate && attendanceRate.length > 0 ? Math.round((attendanceRate.find(a => a.status === 'PRESENT')?._count.status || 0) / attendanceRate.reduce((sum, a) => sum + a._count.status, 0) * 100) : 0}% attendance`,
      changeType: 'neutral',
      icon: BarChart,
      color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Comprehensive insights into institute performance
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat, index) => (
          <Card key={index} className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color} p-1 rounded`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
              <p className={`text-xs mt-1 ${stat.changeType === 'positive' ? 'text-green-600' : stat.changeType === 'negative' ? 'text-red-600' : 'text-gray-500'}`}>
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Student Demographics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Active Students</span>
                  <span className="font-medium">{activeStudents} / {totalStudents}</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all"
                    style={{ width: `${totalStudents > 0 ? (activeStudents / totalStudents) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">New This Month</span>
                  <span className="font-medium text-green-600">+{newStudentsThisMonth}</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 rounded-full transition-all" style={{ width: '75%' }} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Financial Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 grid-cols-2">
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(totalRevenue._sum.amount)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
              </div>
              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {formatCurrency(outstandingAmount._sum.amountDue)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Outstanding</p>
              </div>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{paymentsThisMonth}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Payments This Month</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{overdueInvoices}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Overdue Invoices</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Academic Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Exam Pass Rate</span>
                  <span className="font-medium text-green-600">{examPassRate._avg.obtainedMarks ? Math.round(examPassRate._avg.obtainedMarks) : 0}%</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 rounded-full transition-all" style={{ width: '85%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Attendance Rate</span>
                  <span className="font-medium text-blue-600">{attendanceRate && attendanceRate.length > 0 ? Math.round((attendanceRate.find(a => a.status === 'PRESENT')?._count.status || 0) / attendanceRate.reduce((sum, a) => sum + a._count.status, 0) * 100) : 0}%</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: '92%' }} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Key Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalTeachers}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Teachers</p>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalCourses}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Courses</p>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{activeEnrolments}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Enrolments</p>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-3xl font-bold text-gray-900 dark:text-white">12</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Departments</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}