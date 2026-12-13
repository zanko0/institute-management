import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function AnnouncementsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const announcements = await prisma.announcement.findMany({
    include: {
      author: { select: { firstName: true, lastName: true } },
      _count: {
        select: { reads: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Announcements</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage institute-wide announcements
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Announcements</h2>
        </div>
        <div className="card-body p-0">
          {announcements.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No announcements yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Priority</th>
                    <th>Target Audience</th>
                    <th>Published</th>
                    <th>Expires</th>
                    <th>Reads</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {announcements.map((ann) => (
                    <tr key={ann.id}>
                      <td className="font-medium max-w-xs truncate block">{ann.title}</td>
                      <td>
                        {ann.author
                          ? `${ann.author.firstName} ${ann.author.lastName}`
                          : '—'}
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            ann.priority === 'URGENT'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              : ann.priority === 'NORMAL'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}
                        >
                          {ann.priority}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">
                        {ann.targetAudience}
                      </td>
                      <td>
                        {ann.publishedAt
                          ? new Date(ann.publishedAt).toLocaleDateString()
                          : 'Draft'}
                      </td>
                      <td className="text-sm text-gray-500">
                        {ann.expiresAt ? new Date(ann.expiresAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="text-sm text-gray-500">{ann._count.reads}</td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium">
                          {ann.isPublished ? 'Published' : 'Draft'}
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