'use client'

import { formatDate } from '@/lib/utils'
import { Calendar, Clock, FileText } from 'lucide-react'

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
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-[#E2E8F0]">
            Upcoming Examinations
          </h2>
        </div>
        <div className="py-8 text-center">
          <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-600 dark:text-slate-400">No upcoming examinations</p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm dark:bg-white/[0.04] dark:border-white/10 dark:shadow-none">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-[#E2E8F0]">
          Upcoming Examinations
        </h2>
      </div>
      <div className="divide-y divide-slate-200 dark:divide-white/10">
        {upcomingExams.map((exam) => (
          <div
            key={exam.id}
            className="px-5 py-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
          >
            <div className="flex-shrink-0 w-11 h-11 rounded-full bg-cyan-50 text-cyan-600 dark:bg-[#1F2838] dark:text-cyan-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-900 dark:text-[#E2E8F0] truncate">
                {exam.name}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
                <span className="tabular-nums">{exam.course.code}</span> - {exam.course.name}
              </p>
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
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
            <span className="px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400">
              {exam.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}