'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { CoursesTable, type Course } from '@/components/courses/CoursesTable'
import { CourseForm } from '@/components/courses/CourseForm'
import { toast } from 'sonner'

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const res = await fetch('/api/courses')
      if (!res.ok) {
        throw new Error('Failed to load courses')
      }
      const data = await res.json()
      const rawCourses = Array.isArray(data) ? data : (data.courses ?? [])
      const formattedCourses = rawCourses.map((course: any) => ({
        ...course,
        courseId: course.code,
        academicTermId: `${course.academicYearId}-${course.semesterId}`,
        academicTerm: {
          name: `${course.academicYear?.name || ''} - ${course.semester?.name || ''}`.trim() || 'N/A',
          startDate: course.academicYear?.startDate || new Date(),
          endDate: course.semester?.endDate || new Date(),
        },
        teacher: course.teacher
          ? {
              teacherId: course.teacher.teacherId,
              employeeId: course.teacher.employeeId,
              user: course.teacher.user,
            }
          : null,
        maxStudents: course.maxEnrolment,
        schedule: null,
        classroom: null,
        credits: course.credits,
        isActive: course.isActive,
        _count: {
          enrollments: course._count?.enrolments || 0,
          timetables: course._count?.timetables || 0,
          examinations: course._count?.examinations || 0,
          assignments: 0,
        },
      }))
      setCourses(formattedCourses)
    } catch (error) {
      console.error('Failed to fetch courses:', error)
      toast.error('Failed to load courses')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCourseCreated = () => {
    setShowCreateForm(false)
    fetchCourses()
    toast.success('Course created successfully')
  }

  const handleCourseUpdated = () => {
    setEditingCourse(null)
    fetchCourses()
    toast.success('Course updated successfully')
  }

  const handleCourseDeleted = async (course: Course) => {
    try {
      const res = await fetch(`/api/courses/${course.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete course')
      }

      fetchCourses()
      toast.success('Course deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete course')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Courses</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage courses and class offerings
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Course
        </button>
      </div>

      {isLoading ? (
        <div className="glass-card rounded-2xl p-6 space-y-4 animate-pulse">
          <div className="h-6 w-40 rounded-lg bg-slate-200/70 dark:bg-white/10" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-200/50 dark:bg-white/5" />
            ))}
          </div>
        </div>
      ) : (
        <CoursesTable
          courses={courses}
          onEdit={(course) => setEditingCourse(course)}
          onDelete={handleCourseDeleted}
        />
      )}

      {showCreateForm && (
        <CourseForm
          mode="create"
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleCourseCreated}
        />
      )}

      {editingCourse && (
        <CourseForm
          mode="edit"
          course={editingCourse}
          onClose={() => setEditingCourse(null)}
          onSuccess={handleCourseUpdated}
        />
      )}
    </div>
  )
}