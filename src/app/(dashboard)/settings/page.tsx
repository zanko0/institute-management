import Link from 'next/link'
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

  const currentYear = academicYears.find((y) => y.isCurrent)

  const institute = {
    name: 'Institute Management System',
    code: 'IMS',
    email: 'admin@institute.edu',
    phone: '+1 (555) 123-4567',
    address: '123 Education Street, Learning City, LC 12345',
    website: 'https://institute.edu',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Institute profile and active academic year configuration
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Institute Information
            </h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Institute Name</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">{institute.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Code</p>
              <p className="text-sm font-mono text-slate-900 dark:text-white mt-0.5">{institute.code}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</p>
              <p className="text-sm text-slate-900 dark:text-white mt-0.5">{institute.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Phone</p>
              <p className="text-sm text-slate-900 dark:text-white mt-0.5">{institute.phone}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Address</p>
              <p className="text-sm text-slate-900 dark:text-white mt-0.5">{institute.address}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Website</p>
              <p className="text-sm text-slate-900 dark:text-white mt-0.5">{institute.website}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Current Academic Year
              </p>
              <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400 mt-0.5">
                {currentYear?.name || 'Not Set'}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Academic Years
            </h2>
            <Link
              href="/academic-years"
              className="text-xs font-medium text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 hover:underline"
            >
              Manage
            </Link>
          </div>
          {academicYears.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No academic years configured
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Current</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {academicYears.map((year) => (
                    <tr
                      key={year.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        {year.name}
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(year.startDate).toLocaleDateString()}
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(year.endDate).toLocaleDateString()}
                      </td>
                      <td>
                        <span
                          className={
                            year.id === currentYear?.id
                              ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300'
                              : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-400'
                          }
                        >
                          {year.id === currentYear?.id ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td>
                        <span
                          className={
                            year.isActive
                              ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-400'
                          }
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
  )
}