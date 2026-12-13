import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Classrooms</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage classrooms and teaching spaces
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Classrooms</h2>
        </div>
        <div className="card-body p-0">
          {classrooms.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No classrooms yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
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
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {classrooms.map((room) => (
                    <tr key={room.id}>
                      <td className="font-mono text-sm">{room.roomNumber}</td>
                      <td>{room.name || '—'}</td>
                      <td>{room.building}</td>
                      <td className="text-sm text-gray-500">{room.capacity}</td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                          {room.roomType}
                        </span>
                      </td>
                      <td>{room.department?.name || '—'}</td>
                      <td className="text-sm text-gray-500">{room._count.timetables}</td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium">
                          {room.isActive ? 'Active' : 'Inactive'}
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