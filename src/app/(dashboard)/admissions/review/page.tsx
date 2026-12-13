import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function AdmissionsReviewPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const applications = await prisma.application.findMany({
    where: { status: { in: ['PENDING', 'UNDER_REVIEW'] } },
    include: {
      desiredDepartment: { select: { name: true, code: true } },
      desiredProgramme: { select: { name: true, code: true } },
    },
    orderBy: { submittedAt: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Review Applications</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Review and process pending applications
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Pending Review</h2>
        </div>
        <div className="card-body p-0">
          {applications.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No applications pending review</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Application #</th>
                    <th>Applicant</th>
                    <th>Department</th>
                    <th>Programme</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="font-mono text-sm">{app.applicationNumber}</td>
                      <td>
                        <p className="font-medium">{app.firstName} {app.lastName}</p>
                        <p className="text-sm text-gray-500">{app.email}</p>
                      </td>
                      <td>{app.desiredDepartment?.name}</td>
                      <td>{app.desiredProgramme?.name}</td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium">
                          {app.status}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">
                        {new Date(app.submittedAt).toLocaleDateString()}
                      </td>
                      <td>
                        <button className="text-primary-600 hover:underline text-sm">
                          Review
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