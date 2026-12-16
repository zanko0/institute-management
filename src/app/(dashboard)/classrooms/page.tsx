import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DoorOpen } from 'lucide-react'

export default async function ClassroomsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const classrooms = await prisma.classroom.findMany({
    include: {
      department: { select: { name: true, code: true } },
      _count: {
        select: {
          timetables: true,
        },
      },
    },
    orderBy: [{ building: 'asc' }, { roomNumber: 'asc' }],
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Classrooms</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage classrooms and teaching spaces
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {classrooms.length} {classrooms.length === 1 ? 'room' : 'rooms'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            All Classrooms
          </h2>
        </div>

        {classrooms.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <DoorOpen className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No classrooms yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Classrooms added to the system will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Room Number</th>
                  <th>Name</th>
                  <th>Building</th>
                  <th>Capacity</th>
                  <th>Type</th>
                  <th>Department</th>
                  <th>Timetables</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {classrooms.map((room) => (
                  <tr
                    key={room.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td className="font-mono text-sm font-medium text-slate-900 dark:text-white">
                      {room.roomNumber}
                    </td>
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {room.name || '—'}
                    </td>
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {room.building}
                    </td>
                    <td className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                      {room.capacity}
                    </td>
                    <td>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/15 dark:text-purple-300">
                        {room.roomType}
                      </span>
                    </td>
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {room.department?.name || '—'}
                    </td>
                    <td className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                      {room._count?.timetables ?? 0}
                    </td>
                    <td>
                      <span
                        className={
                          room.isActive
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-400'
                        }
                      >
                        {room.isActive ? 'Active' : 'Inactive'}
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