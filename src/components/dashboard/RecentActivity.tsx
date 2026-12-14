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
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-[#E2E8F0]">
          Recent Activity
        </h2>
      </div>
      <div className="pb-2">
        {recentStudents.length > 0 && (
          <div>
            <h3 className="px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              New Students
            </h3>
            <div className="divide-y divide-slate-200 dark:divide-white/10">
              {recentStudents.slice(0, 3).map((student) => (
                <div
                  key={student.id}
                  className="px-5 py-3 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-cyan-50 dark:bg-[#1F2838] flex items-center justify-center shrink-0">
                    <span className="text-sm font-medium text-cyan-700 dark:text-cyan-400">
                      {getInitials(student.user.firstName, student.user.lastName)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-[#E2E8F0] truncate">
                      {student.user.firstName} {student.user.lastName}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      <span className="tabular-nums">{student.studentId}</span> • {student.department.name} • {student.programme.name}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                    {formatDate(student.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {recentApplications.length > 0 && (
          <div>
            <h3 className="px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              New Applications
            </h3>
            <div className="divide-y divide-slate-200 dark:divide-white/10">
              {recentApplications.slice(0, 3).map((app) => (
                <div
                  key={app.id}
                  className="px-5 py-3 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-cyan-50 dark:bg-[#1F2838] flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-[#E2E8F0] truncate">
                      {app.firstName} {app.lastName}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      <span className="tabular-nums">{app.applicationNumber}</span> • {app.desiredDepartment.name} • {app.desiredProgramme.name}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                      app.status === 'PENDING' && 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
                      app.status === 'UNDER_REVIEW' && 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400',
                      app.status === 'APPROVED' && 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
                      app.status === 'REJECTED' && 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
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
            <h3 className="px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Recent Payments
            </h3>
            <div className="divide-y divide-slate-200 dark:divide-white/10">
              {recentPayments.slice(0, 3).map((payment) => (
                <div
                  key={payment.id}
                  className="px-5 py-3 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-[#1F2838] flex items-center justify-center shrink-0">
                    <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-[#E2E8F0] truncate">
                      {payment.student.user.firstName} {payment.student.user.lastName}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      {payment.paymentNumber}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#E2E8F0]">
                      {payment.amount.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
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
            <GraduationCap className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <p className="text-slate-600 dark:text-slate-400">No recent activity</p>
          </div>
        )}
      </div>
    </div>
  )
}