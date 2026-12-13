'use client'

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
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { cn } from '@/lib/utils'

const COLORS = [
  '#334e68', // primary-700
  '#14b8a6', // accent-500
  '#059669', // success
  '#d97706', // warning
  '#dc2626', // error
  '#0284c7', // info
  '#8b5cf6', // violet
  '#ec4899', // pink
]

interface ChartsSectionProps {
  userRole: string
}

export function ChartsSection({ userRole }: ChartsSectionProps) {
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
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Student Distribution by Department</h2>
        </div>
        <div className="card-body">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={140}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Students']}
                />
                <Legend />
                <Bar
                  dataKey="students"
                  name="Students"
                  radius={[0, 4, 4, 0]}
                  fill="#334e68"
                >
                  {departmentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Enrolment Trend</h2>
          </div>
          <div className="card-body">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={enrollmentTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#6b7280', fontSize: 11 }}
                    axisLine={{ stroke: '#e5e7eb' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#6b7280', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Enrolments']}
                  />
                  <Line
                    type="monotone"
                    dataKey="enrolments"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6, fill: '#14b8a6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Attendance Overview</h2>
          </div>
          <div className="card-body">
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : '0'}%`}
                    labelLine={false}
                  >
                    {attendanceData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Sessions']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Academic Performance</h2>
          </div>
          <div className="card-body">
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={performanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : '0'}%`}
                    labelLine={false}
                  >
                    {performanceData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [(value ?? 0).toLocaleString(), 'Students'] as [string, string]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}