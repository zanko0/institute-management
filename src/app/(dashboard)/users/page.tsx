import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Users } from 'lucide-react'

export default async function UsersPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      student: { select: { studentId: true } },
      teacher: { select: { employeeId: true } },
      staff: { select: { employeeId: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Users</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            System accounts, roles, and linked profiles
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {users.length} {users.length === 1 ? 'user' : 'users'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">All Users</h2>
        </div>

        {users.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Users className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Profile</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td className="text-sm font-medium text-slate-900 dark:text-white">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="text-sm text-slate-600 dark:text-slate-400">{user.email}</td>
                    <td>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300">
                        {user.role}
                      </span>
                    </td>
                    <td className="text-sm text-slate-600 dark:text-slate-400">
                      {user.student
                        ? `Student: ${user.student.studentId}`
                        : user.teacher
                        ? `Teacher: ${user.teacher.employeeId}`
                        : user.staff
                        ? `Staff: ${user.staff.employeeId}`
                        : '—'}
                    </td>
                    <td>
                      <span
                        className={
                          user.status === 'ACTIVE'
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-400'
                        }
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}