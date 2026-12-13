'use client'

import { cn, formatDate } from '@/lib/utils'
import { Calendar, Clock, FileText, AlertCircle } from 'lucide-react'

interface ExamEvent {
  id: string
  name: string
  examDate: Date
  examType: string
  course: { name: string; code: string }
  status: string
}

interface UpcomingEventsProps {
  exams: ExamEvent[]
}

export function UpcomingEvents({ exams }: UpcomingEventsProps) {
  const upcomingExams = exams.slice(0, 5)

  if (upcomingExams.length === 0) {
    return (
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Examinations</h2>
        </div>
        <div className="card-body py-8 text-center">
          <Calendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No upcoming examinations</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Examinations</h2>
      </div>
      <div className="card-body p-0">
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {upcomingExams.map((exam) => (
            <div
              key={exam.id}
              className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white truncate">
                  {exam.name}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {exam.course.code} - {exam.course.name}
                </p>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(exam.examDate)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {exam.examType}
                  </span>
                </div>
              </div>
              <span
                className={cn(
                  'px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap',
                  exam.status === 'DRAFT' && 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
                  exam.status === 'PUBLISHED' && 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
                )}
              >
                {exam.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}