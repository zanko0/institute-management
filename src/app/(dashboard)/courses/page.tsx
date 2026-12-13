'use client'

import { useState, useEffect } from 'react'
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
      if (res.ok) {
        const data = await res.json()
        // Transform data to match component expectations
        const formattedCourses = (data.courses || []).map((course: any) => ({
          ...course,
          courseId: course.code,
          academicTermId: `${course.academicYearId}-${course.semesterId}`,
          academicTerm: {
            name: `${course.academicYear?.name || ''} - ${course.semester?.name || ''}`.trim() || 'N/A',
            startDate: course.academicYear?.startDate || new Date(),
            endDate: course.semester?.endDate || new Date(),
          },
          teacher: course.teacher ? {
            teacherId: course.teacher.teacherId,
            employeeId: course.teacher.employeeId,
            user: course.teacher.user,
          } : null,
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
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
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

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Courses</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage courses and class offerings
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Course
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading courses...</p>
        </div>
      ) : (
        <CoursesTable
          courses={courses}
          onEdit={handleEditCourse}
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