import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function UserRolesPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  // Get all permissions grouped by role
  const rolePermissions = await prisma.rolePermission.findMany({
    include: {
      permission: true,
    },
    orderBy: [{ role: 'asc' }, { permission: { module: 'asc' } }],
  })

  // Get user counts per role
  const usersByRole = await prisma.user.groupBy({
    by: ['role'],
    _count: { role: true },
  })

  const userCountMap = Object.fromEntries(
    usersByRole.map((u) => [u.role, u._count.role])
  )

  // Group permissions by role
  const permissionsByRole = rolePermissions.reduce((acc, rp) => {
    if (!acc[rp.role]) {
      acc[rp.role] = []
    }
    acc[rp.role].push(rp.permission)
    return acc
  }, {} as Record<string, typeof rolePermissions[0]['permission'][]>)

  const roles = [
    'SUPER_ADMIN',
    'INSTITUTE_ADMIN',
    'REGISTRAR',
    'DEPARTMENT_HEAD',
    'TEACHER',
    'ACCOUNTANT',
    'LIBRARIAN',
    'STUDENT',
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Roles & Permissions</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage user roles and their permissions
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        {roles.map((role) => (
          <div key={role} className="card">
            <div className="card-header flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{role}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {userCountMap[role] || 0} users
                </p>
              </div>
              <span className="text-sm text-gray-500">
                {permissionsByRole[role]?.length || 0} permissions
              </span>
            </div>
            <div className="card-body">
              <div className="flex flex-wrap gap-2">
                {(permissionsByRole[role] || []).map((permission) => (
                  <span
                    key={permission.id}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                  >
                    {permission.action}:{permission.module}
                  </span>
                ))}
                {(permissionsByRole[role] || []).length === 0 && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500 dark:bg-gray-900/30 dark:text-gray-400">
                    No permissions assigned
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}