import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ApplicationsTable } from '@/components/admissions/ApplicationsTable'

export default async function AdmissionsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const applications = await prisma.application.findMany({
    include: {
      desiredDepartment: { select: { id: true, name: true, code: true } },
      desiredProgramme: { select: { id: true, name: true, code: true } },
      reviewedBy: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { submittedAt: 'desc' },
  })

  // Map decisionNotes to reviewNotes for component compatibility
  const applicationsWithNotes = applications.map(app => ({
    ...app,
    reviewNotes: app.decisionNotes,
    dateOfBirth: app.dateOfBirth.toISOString(),
    submittedAt: app.submittedAt.toISOString(),
    reviewedAt: app.reviewedAt?.toISOString() || null,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admissions</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage student applications and admissions
          </p>
        </div>
      </div>

      <ApplicationsTable applications={applicationsWithNotes} />
    </div>
  )
}