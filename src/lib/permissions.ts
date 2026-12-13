import { UserRole } from '@prisma/client'

export type Permission =
  // Users
  | 'users.create'
  | 'users.read'
  | 'users.update'
  | 'users.delete'
  | 'users.manage_roles'
  // Admissions
  | 'admissions.create'
  | 'admissions.read'
  | 'admissions.update'
  | 'admissions.delete'
  | 'admissions.review'
  | 'admissions.approve'
  // Students
  | 'students.create'
  | 'students.read'
  | 'students.update'
  | 'students.delete'
  | 'students.export'
  | 'students.view_finances'
  // Teachers
  | 'teachers.create'
  | 'teachers.read'
  | 'teachers.update'
  | 'teachers.delete'
  | 'teachers.assign_courses'
  // Departments
  | 'departments.create'
  | 'departments.read'
  | 'departments.update'
  | 'departments.delete'
  // Programmes
  | 'programmes.create'
  | 'programmes.read'
  | 'programmes.update'
  | 'programmes.delete'
  // Courses
  | 'courses.create'
  | 'courses.read'
  | 'courses.update'
  | 'courses.delete'
  | 'courses.assign_lecturers'
  | 'courses.manage_enrolments'
  // Academic Years
  | 'academic_years.create'
  | 'academic_years.read'
  | 'academic_years.update'
  | 'academic_years.delete'
  // Semesters
  | 'semesters.create'
  | 'semesters.read'
  | 'semesters.update'
  | 'semesters.delete'
  // Timetables
  | 'timetables.create'
  | 'timetables.read'
  | 'timetables.update'
  | 'timetables.delete'
  | 'timetables.manage_classrooms'
  // Attendance
  | 'attendance.record'
  | 'attendance.read'
  | 'attendance.update'
  | 'attendance.reports'
  // Examinations
  | 'examinations.create'
  | 'examinations.read'
  | 'examinations.update'
  | 'examinations.delete'
  | 'examinations.enter_marks'
  | 'examinations.publish_results'
  // Enrolments
  | 'enrolments.create'
  | 'enrolments.read'
  | 'enrolments.update'
  | 'enrolments.delete'
  // Finance
  | 'finance.create_invoices'
  | 'finance.read'
  | 'finance.record_payments'
  | 'finance.reports'
  // Library
  | 'library.manage_books'
  | 'library.read'
  | 'library.issue_books'
  | 'library.reports'
  // Announcements
  | 'announcements.create'
  | 'announcements.read'
  | 'announcements.update'
  | 'announcements.delete'
  // Documents
  | 'documents.generate'
  | 'documents.read'
  | 'documents.verify'
  // Reports
  | 'reports.academic'
  | 'reports.financial'
  | 'reports.library'
  | 'reports.export'
  // Settings
  | 'settings.manage'
  | 'settings.grading_scale'
  | 'settings.attendance_policy'
  // Audit Logs
  | 'audit_logs.read'

const rolePermissions: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: [
    // All permissions
    'users.create', 'users.read', 'users.update', 'users.delete', 'users.manage_roles',
    'admissions.create', 'admissions.read', 'admissions.update', 'admissions.delete', 'admissions.review', 'admissions.approve',
    'students.create', 'students.read', 'students.update', 'students.delete', 'students.export', 'students.view_finances',
    'teachers.create', 'teachers.read', 'teachers.update', 'teachers.delete', 'teachers.assign_courses',
    'departments.create', 'departments.read', 'departments.update', 'departments.delete',
    'programmes.create', 'programmes.read', 'programmes.update', 'programmes.delete',
    'courses.create', 'courses.read', 'courses.update', 'courses.delete', 'courses.assign_lecturers', 'courses.manage_enrolments',
    'academic_years.create', 'academic_years.read', 'academic_years.update', 'academic_years.delete',
    'semesters.create', 'semesters.read', 'semesters.update', 'semesters.delete',
    'timetables.create', 'timetables.read', 'timetables.update', 'timetables.delete', 'timetables.manage_classrooms',
    'attendance.record', 'attendance.read', 'attendance.update', 'attendance.reports',
    'examinations.create', 'examinations.read', 'examinations.update', 'examinations.delete', 'examinations.enter_marks', 'examinations.publish_results',
    'enrolments.create', 'enrolments.read', 'enrolments.update', 'enrolments.delete',
    'finance.create_invoices', 'finance.read', 'finance.record_payments', 'finance.reports',
    'library.manage_books', 'library.read', 'library.issue_books', 'library.reports',
    'announcements.create', 'announcements.read', 'announcements.update', 'announcements.delete',
    'documents.generate', 'documents.read', 'documents.verify',
    'reports.academic', 'reports.financial', 'reports.library', 'reports.export',
    'settings.manage', 'settings.grading_scale', 'settings.attendance_policy',
    'audit_logs.read',
  ],
  INSTITUTE_ADMIN: [
    'users.read', 'users.update',
    'admissions.create', 'admissions.read', 'admissions.update', 'admissions.review', 'admissions.approve',
    'students.create', 'students.read', 'students.update', 'students.export', 'students.view_finances',
    'teachers.create', 'teachers.read', 'teachers.update', 'teachers.assign_courses',
    'departments.create', 'departments.read', 'departments.update',
    'programmes.create', 'programmes.read', 'programmes.update',
    'courses.create', 'courses.read', 'courses.update', 'courses.assign_lecturers', 'courses.manage_enrolments',
    'academic_years.create', 'academic_years.read', 'academic_years.update',
    'semesters.create', 'semesters.read', 'semesters.update', 'semesters.delete',
    'timetables.create', 'timetables.read', 'timetables.update', 'timetables.manage_classrooms',
    'attendance.record', 'attendance.read', 'attendance.update', 'attendance.reports',
    'examinations.create', 'examinations.read', 'examinations.update', 'examinations.enter_marks', 'examinations.publish_results',
    'enrolments.create', 'enrolments.read', 'enrolments.update', 'enrolments.delete',
    'finance.create_invoices', 'finance.read', 'finance.record_payments', 'finance.reports',
    'library.manage_books', 'library.read', 'library.issue_books', 'library.reports',
    'announcements.create', 'announcements.read', 'announcements.update', 'announcements.delete',
    'documents.generate', 'documents.read', 'documents.verify',
    'reports.academic', 'reports.financial', 'reports.library', 'reports.export',
    'settings.manage', 'settings.grading_scale', 'settings.attendance_policy',
  ],
  REGISTRAR: [
    'users.read',
    'admissions.create', 'admissions.read', 'admissions.update', 'admissions.review', 'admissions.approve',
    'students.create', 'students.read', 'students.update', 'students.export',
    'teachers.read',
    'departments.read',
    'programmes.read',
    'courses.read', 'courses.manage_enrolments',
    'academic_years.read',
    'semesters.read',
    'timetables.read',
    'attendance.read', 'attendance.reports',
    'examinations.read',
    'enrolments.create', 'enrolments.read', 'enrolments.update', 'enrolments.delete',
    'finance.read',
    'library.read',
    'announcements.create', 'announcements.read', 'announcements.update',
    'documents.generate', 'documents.read',
    'reports.academic', 'reports.export',
  ],
  DEPARTMENT_HEAD: [
    'users.read',
    'students.read', 'students.update',
    'teachers.read', 'teachers.update', 'teachers.assign_courses',
    'departments.read',
    'programmes.create', 'programmes.read', 'programmes.update',
    'courses.create', 'courses.read', 'courses.update', 'courses.assign_lecturers', 'courses.manage_enrolments',
    'academic_years.read',
    'semesters.read', 'semesters.update',
    'timetables.create', 'timetables.read', 'timetables.update',
    'attendance.record', 'attendance.read', 'attendance.update', 'attendance.reports',
    'examinations.create', 'examinations.read', 'examinations.update', 'examinations.enter_marks',
    'enrolments.read', 'enrolments.update',
    'finance.read',
    'library.read',
    'announcements.create', 'announcements.read', 'announcements.update',
    'documents.generate', 'documents.read',
    'reports.academic', 'reports.export',
  ],
  TEACHER: [
    'users.read',
    'students.read',
    'teachers.read',
    'departments.read',
    'programmes.read',
    'courses.read',
    'academic_years.read',
    'semesters.read',
    'timetables.read',
    'attendance.record', 'attendance.read', 'attendance.update',
    'examinations.create', 'examinations.read', 'examinations.update', 'examinations.enter_marks',
    'enrolments.read',
    'finance.read',
    'library.read',
    'announcements.read',
    'documents.read',
  ],
  ACCOUNTANT: [
    'users.read',
    'students.read', 'students.view_finances',
    'teachers.read',
    'departments.read',
    'programmes.read',
    'courses.read',
    'academic_years.read',
    'timetables.read',
    'attendance.read',
    'examinations.read',
    'enrolments.read',
    'finance.create_invoices', 'finance.read', 'finance.record_payments', 'finance.reports',
    'library.read',
    'announcements.read',
    'documents.generate', 'documents.read',
    'reports.financial', 'reports.export',
  ],
  LIBRARIAN: [
    'users.read',
    'students.read',
    'teachers.read',
    'departments.read',
    'programmes.read',
    'courses.read',
    'academic_years.read',
    'timetables.read',
    'attendance.read',
    'examinations.read',
    'enrolments.read',
    'finance.read',
    'library.manage_books', 'library.read', 'library.issue_books', 'library.reports',
    'announcements.read',
    'documents.read',
    'reports.library', 'reports.export',
  ],
  STUDENT: [
    'users.read',
    'students.read', // own only
    'teachers.read',
    'departments.read',
    'programmes.read',
    'courses.read', // enrolled only
    'academic_years.read',
    'timetables.read', // own only
    'attendance.read', // own only
    'examinations.read', // own only
    'enrolments.read', // own only
    'finance.read', // own only
    'library.read', // own loans only
    'announcements.read', // targeted only
    'documents.read', // own only
  ],
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) ?? false
}

export function getPermissionsForRole(role: UserRole): Permission[] {
  return rolePermissions[role] ?? []
}

export function canAccessModule(role: UserRole, module: string): boolean {
  const modulePermissions: Record<string, Permission[]> = {
    users: ['users.read', 'users.create', 'users.update', 'users.delete', 'users.manage_roles'],
    admissions: ['admissions.read', 'admissions.create', 'admissions.update', 'admissions.delete', 'admissions.review', 'admissions.approve'],
    students: ['students.read', 'students.create', 'students.update', 'students.delete', 'students.export', 'students.view_finances'],
    teachers: ['teachers.read', 'teachers.create', 'teachers.update', 'teachers.delete', 'teachers.assign_courses'],
    departments: ['departments.read', 'departments.create', 'departments.update', 'departments.delete'],
    programmes: ['programmes.read', 'programmes.create', 'programmes.update', 'programmes.delete'],
    courses: ['courses.read', 'courses.create', 'courses.update', 'courses.delete', 'courses.assign_lecturers', 'courses.manage_enrolments'],
    academic_years: ['academic_years.read', 'academic_years.create', 'academic_years.update', 'academic_years.delete'],
    semesters: ['semesters.read', 'semesters.create', 'semesters.update', 'semesters.delete'],
    timetables: ['timetables.read', 'timetables.create', 'timetables.update', 'timetables.delete', 'timetables.manage_classrooms'],
    attendance: ['attendance.read', 'attendance.record', 'attendance.update', 'attendance.reports'],
    examinations: ['examinations.read', 'examinations.create', 'examinations.update', 'examinations.delete', 'examinations.enter_marks', 'examinations.publish_results'],
    enrolments: ['enrolments.read', 'enrolments.create', 'enrolments.update', 'enrolments.delete'],
    finance: ['finance.read', 'finance.create_invoices', 'finance.record_payments', 'finance.reports'],
    library: ['library.read', 'library.manage_books', 'library.issue_books', 'library.reports'],
    announcements: ['announcements.read', 'announcements.create', 'announcements.update', 'announcements.delete'],
    documents: ['documents.read', 'documents.generate', 'documents.verify'],
    reports: ['reports.academic', 'reports.financial', 'reports.library', 'reports.export'],
    settings: ['settings.manage', 'settings.grading_scale', 'settings.attendance_policy'],
    audit_logs: ['audit_logs.read'],
  }

  const perms = modulePermissions[module] ?? []
  return perms.some(p => hasPermission(role, p))
}