import { Users } from 'lucide-react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { cn } from '@/lib/utils'

const statusColors: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  INACTIVE: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  ON_LEAVE: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  TERMINATED: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
}

export default async function StaffPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const staff = await prisma.staff.findMany({
    include: {
      user: { select: { firstName: true, lastName: true, email: true, phone: true } },
      department: { select: { name: true, code: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Administrative Staff
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          View staff records and department assignments
        </p>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
        <div className="px-6 py-5 border-b border-slate-200/70 dark:border-white/10 flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">All Staff</h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {staff.length}
          </span>
        </div>

        {staff.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Users className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No staff members yet
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 pl-6 pr-3">Staff ID</th>
                  <th className="py-3.5 px-3">Name</th>
                  <th className="py-3.5 px-3 hidden md:table-cell">Email</th>
                  <th className="py-3.5 px-3">Position</th>
                  <th className="py-3.5 px-3 hidden md:table-cell">Department</th>
                  <th className="py-3.5 px-3 hidden lg:table-cell">Hire Date</th>
                  <th className="py-3.5 pl-3 pr-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {staff.map((member) => (
                  <tr
                    key={member.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3.5 pl-6 pr-3 font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                      {member.staffId}
                    </td>
                    <td className="py-3.5 px-3 text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {member.user.firstName} {member.user.lastName}
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell text-sm text-slate-600 dark:text-slate-400 truncate max-w-[220px]">
                      {member.user.email}
                    </td>
                    <td className="py-3.5 px-3 text-sm text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {member.position}
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {member.department?.name || '—'}
                    </td>
                    <td className="py-3.5 px-3 hidden lg:table-cell text-sm tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {new Date(member.hireDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 pl-3 pr-6">
                      <span
                        className={cn(
                          'inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                          statusColors[member.employmentStatus] ?? statusColors.INACTIVE
                        )}
                      >
                        {member.employmentStatus.replace('_', ' ')}
                      </span>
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