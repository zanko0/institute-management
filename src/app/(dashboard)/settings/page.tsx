import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function SettingsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const academicYears = await prisma.academicYear.findMany({
    orderBy: { startDate: 'desc' },
  })

  // Use placeholder institute info since there's no Institute model
  const institute = {
    name: 'Institute Management System',
    code: 'IMS',
    email: 'admin@institute.edu',
    phone: '+1 (555) 123-4567',
    address: '123 Education Street, Learning City, LC 12345',
    website: 'https://institute.edu',
    currentAcademicYearId: academicYears.find(y => y.isCurrent)?.id || null,
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Configure institute settings and preferences
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Institute Information</h2>
          </div>
          <div className="card-body space-y-4">
            <div>
              <label className="label">Institute Name</label>
              <p className="text-gray-900 dark:text-white">{institute.name}</p>
            </div>
            <div>
              <label className="label">Code</label>
              <p className="text-gray-900 dark:text-white font-mono">{institute.code}</p>
            </div>
            <div>
              <label className="label">Email</label>
              <p className="text-gray-900 dark:text-white">{institute.email}</p>
            </div>
            <div>
              <label className="label">Phone</label>
              <p className="text-gray-900 dark:text-white">{institute.phone || '—'}</p>
            </div>
            <div>
              <label className="label">Address</label>
              <p className="text-gray-900 dark:text-white">{institute.address || '—'}</p>
            </div>
            <div>
              <label className="label">Website</label>
              <p className="text-gray-900 dark:text-white">{institute.website || '—'}</p>
            </div>
            <div>
              <label className="label">Current Academic Year</label>
              <p className="text-gray-900 dark:text-white">
                {institute.currentAcademicYearId
                  ? academicYears.find((y) => y.id === institute.currentAcademicYearId)?.name ||
                    'Unknown'
                  : 'Not Set'}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Academic Years</h2>
          </div>
          <div className="card-body p-0">
            {academicYears.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">No academic years configured</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Current</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {academicYears.map((year) => (
                      <tr key={year.id}>
                        <td className="font-medium">{year.name}</td>
                        <td className="text-sm text-gray-500">
                          {new Date(year.startDate).toLocaleDateString()}
                        </td>
                        <td className="text-sm text-gray-500">
                          {new Date(year.endDate).toLocaleDateString()}
                        </td>
                        <td>
                          {year.id === institute?.currentAcademicYearId ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                              Yes
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400">
                              No
                            </span>
                          )}
                        </td>
                        <td>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              year.isActive
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                            }`}
                          >
                            {year.isActive ? 'Active' : 'Inactive'}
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
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Appearance</h2>
          </div>
          <div className="card-body space-y-4">
            <div>
              <label className="label">Theme</label>
              <select className="select w-full md:w-48">
                <option value="system">System Default</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            <div>
              <label className="label">Language</label>
              <select className="select w-full md:w-48">
                <option value="en">English</option>
              </select>
            </div>
            <div>
              <label className="label">Timezone</label>
              <select className="select w-full md:w-64">
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h2>
          </div>
          <div className="card-body space-y-4">
            <label className="flex items-center gap-3">
              <input type="checkbox" className="checkbox" defaultChecked />
              <span className="text-gray-700 dark:text-gray-300">Email notifications</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="checkbox" defaultChecked />
              <span className="text-gray-700 dark:text-gray-300">In-app notifications</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="checkbox" />
              <span className="text-gray-700 dark:text-gray-300">SMS notifications</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="checkbox" defaultChecked />
              <span className="text-gray-700 dark:text-gray-300">Assignment reminders</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="checkbox" defaultChecked />
              <span className="text-gray-700 dark:text-gray-300">Grade updates</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="checkbox" defaultChecked />
              <span className="text-gray-700 dark:text-gray-300">Announcement alerts</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}