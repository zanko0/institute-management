import { NextResponse } from 'next/server'
import { auth } from './lib/auth'
import { UserRole } from '@prisma/client'

// Define role-based route access (routes are at root level due to (dashboard) route group, except /dashboard itself)
const roleRoutes: Record<UserRole, string[]> = {
  SUPER_ADMIN: ['/dashboard', '/admissions', '/students', '/teachers', '/staff', '/departments', '/programmes', '/courses', '/academic-years', '/enrolments', '/classrooms', '/timetables', '/attendance', '/examinations', '/finance', '/library', '/announcements', '/documents', '/reports', '/users', '/settings', '/audit-logs'],
  INSTITUTE_ADMIN: ['/dashboard', '/admissions', '/students', '/teachers', '/staff', '/departments', '/programmes', '/courses', '/academic-years', '/enrolments', '/classrooms', '/timetables', '/attendance', '/examinations', '/finance', '/library', '/announcements', '/documents', '/reports'],
  REGISTRAR: ['/dashboard', '/admissions', '/students', '/teachers', '/departments', '/programmes', '/courses', '/academic-years', '/enrolments', '/timetables', '/attendance', '/examinations', '/announcements', '/documents', '/reports'],
  DEPARTMENT_HEAD: ['/dashboard', '/students', '/teachers', '/departments', '/programmes', '/courses', '/enrolments', '/timetables', '/attendance', '/examinations', '/announcements', '/documents', '/reports'],
  TEACHER: ['/dashboard', '/courses', '/timetables', '/attendance', '/examinations', '/announcements', '/documents'],
  ACCOUNTANT: ['/dashboard', '/students', '/finance', '/reports', '/documents', '/announcements'],
  LIBRARIAN: ['/dashboard', '/students', '/library', '/reports', '/announcements'],
  STUDENT: ['/dashboard', '/courses', '/timetables', '/attendance', '/examinations', '/finance', '/library', '/announcements', '/documents'],
}

export default async function middleware(req: any) {
  const session = await auth()
  const path = req.nextUrl.pathname

  // Allow access to login page, API routes, and static assets
  if (path === '/login' || path.startsWith('/api/') || path.startsWith('/_next/') || path.startsWith('/_static/')) {
    return NextResponse.next()
  }

  // Require authentication for all other routes
  if (!session?.user) {
    console.log('Middleware: No session, redirecting to /login')
    return NextResponse.redirect(new URL('/login', req.url))
  }

  console.log('Middleware: Session found for user', session.user.email)

  const userRole = session.user.role as UserRole
  const allowedRoutes = roleRoutes[userRole] || []

  // Check if the path is allowed for this role
  const isAllowed = allowedRoutes.some(route => path.startsWith(route))

  if (!isAllowed && path !== '/dashboard') {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/dashboard',
    '/dashboard/:path*',
    '/admissions/:path*',
    '/students/:path*',
    '/teachers/:path*',
    '/staff/:path*',
    '/departments/:path*',
    '/programmes/:path*',
    '/courses/:path*',
    '/academic-years/:path*',
    '/enrolments/:path*',
    '/classrooms/:path*',
    '/timetables/:path*',
    '/attendance/:path*',
    '/examinations/:path*',
    '/finance/:path*',
    '/library/:path*',
    '/announcements/:path*',
    '/documents/:path*',
    '/reports/:path*',
    '/users/:path*',
    '/settings/:path*',
    '/audit-logs/:path*',
  ],
}