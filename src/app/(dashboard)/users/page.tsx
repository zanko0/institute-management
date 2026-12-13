import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function UsersPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const users = await prisma.user.findMany({
    include: {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Users</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage system users and their roles
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Users</h2>
        </div>
        <div className="card-body p-0">
          {users.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Profile</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="font-medium">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="text-sm text-gray-500">{user.email}</td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400">
                          {user.role}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">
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
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            user.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <button className="text-primary-600 hover:underline text-sm">
                          Edit
                        </button>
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