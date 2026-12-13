'use client'

import { cn, formatDate, getInitials } from '@/lib/utils'
import { UserPlus, DollarSign, GraduationCap } from 'lucide-react'

interface RecentActivityProps {
  recentStudents: Array<{
    id: string
    studentId: string
    createdAt: Date
    user: { firstName: string; lastName: string; email: string }
    department: { name: string }
    programme: { name: string }
  }>
  recentApplications: Array<{
    id: string
    applicationNumber: string
    firstName: string
    lastName: string
    email: string
    status: string
    submittedAt: Date
    desiredDepartment: { name: string }
    desiredProgramme: { name: string }
  }>
  recentPayments: Array<{
    id: string
    paymentNumber: string
    amount: number
    paymentDate: Date
    student: {
      user: { firstName: string; lastName: string }
    }
  }>
}

export function RecentActivity({
  recentStudents,
  recentApplications,
  recentPayments,
}: RecentActivityProps) {
  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
        </div>
        <div className="card-body p-0">
          <div className="space-y-0">
            {recentStudents.length > 0 && (
              <div>
                <h3 className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  New Students
                </h3>
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {recentStudents.slice(0, 3).map((student) => (
                    <div
                      key={student.id}
                      className="px-6 py-3 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <div
                        className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center"
                      >
                        <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                          {getInitials(student.user.firstName, student.user.lastName)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {student.user.firstName} {student.user.lastName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {student.studentId} • {student.department.name} • {student.programme.name}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {formatDate(student.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recentApplications.length > 0 && (
              <div>
                <h3 className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  New Applications
                </h3>
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {recentApplications.slice(0, 3).map((app) => (
                    <div
                      key={app.id}
                      className="px-6 py-3 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                        <UserPlus className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {app.firstName} {app.lastName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {app.applicationNumber} • {app.desiredDepartment.name} • {app.desiredProgramme.name}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-xs font-medium',
                          app.status === 'PENDING' && 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
                          app.status === 'UNDER_REVIEW' && 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
                          app.status === 'APPROVED' && 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
                          app.status === 'REJECTED' && 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
                        )}
                      >
                        {app.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recentPayments.length > 0 && (
              <div>
                <h3 className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Recent Payments
                </h3>
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {recentPayments.slice(0, 3).map((payment) => (
                    <div
                      key={payment.id}
                      className="px-6 py-3 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {payment.student.user.firstName} {payment.student.user.lastName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {payment.paymentNumber}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {payment.amount.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDate(payment.paymentDate)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recentStudents.length === 0 && recentApplications.length === 0 && recentPayments.length === 0 && (
              <div className="px-6 py-12 text-center">
                <GraduationCap className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}