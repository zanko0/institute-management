'use client'

import { useTheme } from 'next-themes'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface ChartsSectionProps {
  userRole: string
}

const CHART_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6366f1']

export function ChartsSection({ userRole }: ChartsSectionProps) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#ffffff',
    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e2e8f0',
    borderRadius: '8px',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  }
  const tooltipLabelStyle = {
    color: isDark ? '#f8fafc' : '#0f172a',
    fontWeight: 600,
  }
  const tooltipItemStyle = {
    color: isDark ? '#38bdf8' : '#0284c7',
  }

  // Sample data - in production this would come from the server
  const departmentData = [
    { name: 'Computer Science', students: 245 },
    { name: 'Business', students: 189 },
    { name: 'Engineering', students: 156 },
    { name: 'Arts', students: 134 },
    { name: 'Sciences', students: 112 },
    { name: 'Medicine', students: 98 },
  ]

  const enrollmentTrend = [
    { month: 'Jan', enrolments: 45 },
    { month: 'Feb', enrolments: 52 },
    { month: 'Mar', enrolments: 48 },
    { month: 'Apr', enrolments: 61 },
    { month: 'May', enrolments: 55 },
    { month: 'Jun', enrolments: 67 },
    { month: 'Jul', enrolments: 72 },
    { month: 'Aug', enrolments: 89 },
    { month: 'Sep', enrolments: 124 },
    { month: 'Oct', enrolments: 118 },
    { month: 'Nov', enrolments: 103 },
    { month: 'Dec', enrolments: 87 },
  ]

  const attendanceData = [
    { name: 'Present', value: 78 },
    { name: 'Absent', value: 12 },
    { name: 'Late', value: 6 },
    { name: 'Excused', value: 4 },
  ]

  const performanceData = [
    { name: 'A (90-100)', value: 15 },
    { name: 'B (80-89)', value: 28 },
    { name: 'C (70-79)', value: 32 },
    { name: 'D (60-69)', value: 18 },
    { name: 'F (<60)', value: 7 },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-[#E2E8F0]">
            Student Distribution by Department
          </h2>
        </div>
        <div className="p-5">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#64748b" strokeOpacity={0.2} vertical={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={130}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={tooltipLabelStyle}
                  itemStyle={tooltipItemStyle}
                  formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Students']}
                />
                <Bar dataKey="students" name="Students" radius={[0, 4, 4, 0]}>
                  {departmentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill="#0ea5e9" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#E2E8F0]">
              Monthly Enrolment Trend
            </h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={enrollmentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#64748b" strokeOpacity={0.2} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={{ stroke: '#64748b', strokeOpacity: 0.3 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={tooltipLabelStyle}
                  itemStyle={tooltipItemStyle}
                  formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Enrolments']}
                />
                <Line
                  type="monotone"
                  dataKey="enrolments"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, fill: '#0ea5e9' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#E2E8F0]">
              Attendance Overview
            </h2>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={attendanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : '0'}%`}
                  labelLine={false}
                >
                  {attendanceData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={tooltipLabelStyle}
                  itemStyle={tooltipItemStyle}
                  formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Sessions']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#E2E8F0]">
              Academic Performance
            </h2>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={performanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : '0'}%`}
                  labelLine={false}
                >
                  {performanceData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={tooltipLabelStyle}
                  itemStyle={tooltipItemStyle}
                  formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Students']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}