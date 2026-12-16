import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { History } from 'lucide-react'

const actionBadges: Record<string, string> = {
  CREATE:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  UPDATE:
    'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
  DELETE:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
}

export default async function AuditLogsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const logs = await prisma.auditLog.findMany({
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Audit Logs</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            System activity and security audit trail
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Activity (Last 100)
          </h2>
        </div>

        {logs.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <History className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No audit logs found
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Recorded system actions will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Entity Type</th>
                  <th>Entity ID</th>
                  <th>IP Address</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {logs.map((log) => {
                  const details = log.newValues
                    ? JSON.stringify(log.newValues)
                    : log.oldValues
                    ? JSON.stringify(log.oldValues)
                    : '—'

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td>
                        {log.user ? (
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {log.user.firstName} {log.user.lastName}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {log.user.email}
                            </p>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-500 dark:text-slate-400">System</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            actionBadges[log.action] ||
                            'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-300'
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="font-mono text-sm text-slate-900 dark:text-white">
                        {log.entityType}
                      </td>
                      <td className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {log.entityId || '—'}
                      </td>
                      <td className="font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {log.ipAddress || '—'}
                      </td>
                      <td className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        <span className="block max-w-xs truncate">{details}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}