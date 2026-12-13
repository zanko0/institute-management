import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Administrative Staff</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage staff records and assignments
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Staff</h2>
        </div>
        <div className="card-body p-0">
          {staff.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No staff members yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Staff ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Position</th>
                    <th>Department</th>
                    <th>Hire Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member) => (
                    <tr key={member.id}>
                      <td className="font-mono text-sm">{member.staffId}</td>
                      <td>
                        <p className="font-medium">
                          {member.user.firstName} {member.user.lastName}
                        </p>
                      </td>
                      <td className="text-sm text-gray-500">{member.user.email}</td>
                      <td>{member.position}</td>
                      <td>{member.department?.name || '—'}</td>
                      <td className="text-sm text-gray-500">
                        {new Date(member.hireDate).toLocaleDateString()}
                      </td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          {member.employmentStatus}
                        </span>
                      </td>
                      <td>
                        <button className="text-primary-600 hover:underline text-sm">
                          View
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