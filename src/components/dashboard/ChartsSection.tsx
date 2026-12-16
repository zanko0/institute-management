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
  departmentData?: Array<{ name: string; students: number }>
  enrollmentTrend?: Array<{ month: string; enrolments: number }>
  attendanceData?: Array<{ name: string; value: number }>
  performanceData?: Array<{ name: string; value: number }>
}

const CHART_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6366f1']

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="h-64 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
      {label}
    </div>
  )
}

export function ChartsSection({
  departmentData = [],
  enrollmentTrend = [],
  attendanceData = [],
  performanceData = [],
}: ChartsSectionProps) {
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

  return (
    <div className="space-y-6">
      <div className="rounded-2xl glass-card animate-glass-in">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-[#E2E8F0]">
            Active Students by Department
          </h2>
        </div>
        <div className="p-5">
          {departmentData.length === 0 ? (
            <EmptyChart label="No department data yet" />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#64748b" strokeOpacity={0.2} vertical={false} />
                  <XAxis type="number" allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={150}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={tooltipLabelStyle}
                    itemStyle={tooltipItemStyle}
                    formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Students']}
                  />
                  <Bar dataKey="students" name="Students" fill="#0ea5e9" barSize={18} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl glass-card">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#E2E8F0]">
              Monthly Enrolment Trend
            </h2>
          </div>
          <div className="p-5">
            {enrollmentTrend.length === 0 ? (
              <EmptyChart label="No enrolment data yet" />
            ) : (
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
                      allowDecimals={false}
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
            )}
          </div>
        </div>

        <div className="rounded-2xl glass-card">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#E2E8F0]">
              Attendance Overview
            </h2>
          </div>
          <div className="p-5">
            {attendanceData.length === 0 ? (
              <EmptyChart label="No attendance records yet" />
            ) : (
              <div className="h-64">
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
                        <Cell key={`att-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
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
            )}
          </div>
        </div>

        <div className="rounded-2xl glass-card lg:col-span-2">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#E2E8F0]">
              Academic Performance
            </h2>
          </div>
          <div className="p-5">
            {performanceData.length === 0 ? (
              <EmptyChart label="No published results yet" />
            ) : (
              <div className="h-64">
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
                        <Cell key={`perf-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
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
            )}
          </div>
        </div>
      </div>
    </div>
  )
}