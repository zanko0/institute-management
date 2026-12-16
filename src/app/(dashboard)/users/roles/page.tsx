import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const ROLES = [
  'SUPER_ADMIN',
  'INSTITUTE_ADMIN',
  'REGISTRAR',
  'DEPARTMENT_HEAD',
  'TEACHER',
  'ACCOUNTANT',
  'LIBRARIAN',
  'STUDENT',
]

export default async function UserRolesPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [rolePermissions, usersByRole] = await Promise.all([
    prisma.rolePermission.findMany({
      include: { permission: true },
      orderBy: [{ role: 'asc' }, { permission: { module: 'asc' } }],
    }),
    prisma.user.groupBy({
      by: ['role'],
      _count: { role: true },
    }),
  ])

  const userCountMap = Object.fromEntries(
    usersByRole.map((u) => [u.role, u._count.role])
  )

  const permissionsByRole = rolePermissions.reduce((acc, rp) => {
    if (!acc[rp.role]) acc[rp.role] = []
    acc[rp.role].push(rp.permission)
    return acc
  }, {} as Record<string, typeof rolePermissions[0]['permission'][]>)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Roles & Permissions
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Role-based access matrix and assigned permissions
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {ROLES.map((role) => {
          const perms = permissionsByRole[role] || []
          const userCount = userCountMap[role] || 0

          return (
            <div key={role} className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {role}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {userCount} {userCount === 1 ? 'user' : 'users'}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {perms.length} {perms.length === 1 ? 'permission' : 'permissions'}
                </span>
              </div>

              <div className="p-6">
                <div className="flex flex-wrap gap-2">
                  {perms.length > 0 ? (
                    perms.map((permission) => (
                      <span
                        key={permission.id}
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 bg-slate-100/80 text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
                      >
                        {permission.action}:{permission.module}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      No permissions assigned
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}