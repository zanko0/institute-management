import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Megaphone } from 'lucide-react'

const priorityBadges: Record<string, string> = {
  URGENT:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  HIGH:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  NORMAL:
    'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
}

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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Announcements</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Institute-wide announcements and notices
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {announcements.length} {announcements.length === 1 ? 'announcement' : 'announcements'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            All Announcements
          </h2>
        </div>

        {announcements.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Megaphone className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No announcements yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Published notices and drafts will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Priority</th>
                  <th>Target Audience</th>
                  <th>Published</th>
                  <th>Expires</th>
                  <th className="text-right">Reads</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {announcements.map((ann) => (
                  <tr
                    key={ann.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td className="text-sm font-medium text-slate-900 dark:text-white">
                      <span className="block max-w-xs truncate">{ann.title}</span>
                    </td>
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {ann.author ? `${ann.author.firstName} ${ann.author.lastName}` : '—'}
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          priorityBadges[ann.priority] ||
                          'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-300'
                        }`}
                      >
                        {ann.priority}
                      </span>
                    </td>
                    <td className="text-sm text-slate-600 dark:text-slate-400">
                      {ann.targetAudience}
                    </td>
                    <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {ann.publishedAt ? new Date(ann.publishedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {ann.expiresAt ? new Date(ann.expiresAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                      {ann._count?.reads ?? 0}
                    </td>
                    <td>
                      <span
                        className={
                          ann.isPublished
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                        }
                      >
                        {ann.isPublished ? 'Published' : 'Draft'}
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