import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Logs</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            System activity and security audit trail
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity (Last 100)</h2>
        </div>
        <div className="card-body p-0">
          {logs.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No audit logs found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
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
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="text-sm text-gray-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td>
                        {log.user
                          ? `${log.user.firstName} ${log.user.lastName} (${log.user.email})`
                          : 'System'}
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            log.action === 'CREATE'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : log.action === 'UPDATE'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                              : log.action === 'DELETE'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="font-mono text-sm">{log.entityType}</td>
                      <td className="font-mono text-sm text-gray-500">{log.entityId || '—'}</td>
                      <td className="font-mono text-sm text-gray-500">{log.ipAddress || '—'}</td>
                      <td className="text-sm text-gray-500 max-w-xs truncate block">
                        {log.newValues ? JSON.stringify(log.newValues) : log.oldValues ? JSON.stringify(log.oldValues) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}