import { PrismaClient, UserRole, UserStatus, StudentStatus, ApplicationStatus, AttendanceStatus, ExamType, ResultStatus, PaymentStatus, PaymentMethod, LoanStatus, AnnouncementPriority, AuditAction } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Hash password for all demo accounts
  const passwordHash = await bcrypt.hash('Admin@123', 12)

  // Create Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@institute.edu' },
    update: {},
    create: {
      email: 'superadmin@institute.edu',
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  // Create Institute Admin
  const instituteAdmin = await prisma.user.upsert({
    where: { email: 'admin@institute.edu' },
    update: {},
    create: {
      email: 'admin@institute.edu',
      passwordHash,
      firstName: 'Institute',
      lastName: 'Admin',
      role: UserRole.INSTITUTE_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  // Create Registrar
  const registrar = await prisma.user.upsert({
    where: { email: 'registrar@institute.edu' },
    update: {},
    create: {
      email: 'registrar@institute.edu',
      passwordHash,
      firstName: 'Registrar',
      lastName: 'Officer',
      role: UserRole.REGISTRAR,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  // Create Department Heads
  const hodCS = await prisma.user.upsert({
    where: { email: 'hod.cs@institute.edu' },
    update: {},
    create: {
      email: 'hod.cs@institute.edu',
      passwordHash,
      firstName: 'Dr. Sarah',
      lastName: 'Johnson',
      role: UserRole.DEPARTMENT_HEAD,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  const hodBusiness = await prisma.user.upsert({
    where: { email: 'hod.business@institute.edu' },
    update: {},
    create: {
      email: 'hod.business@institute.edu',
      passwordHash,
      firstName: 'Prof. Michael',
      lastName: 'Chen',
      role: UserRole.DEPARTMENT_HEAD,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  // Create Teachers
  const teacher1 = await prisma.user.upsert({
    where: { email: 'teacher@institute.edu' },
    update: {},
    create: {
      email: 'teacher@institute.edu',
      passwordHash,
      firstName: 'Dr. Emily',
      lastName: 'Davis',
      role: UserRole.TEACHER,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  const teacher2 = await prisma.user.upsert({
    where: { email: 'teacher2@institute.edu' },
    update: {},
    create: {
      email: 'teacher2@institute.edu',
      passwordHash,
      firstName: 'Prof. James',
      lastName: 'Wilson',
      role: UserRole.TEACHER,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  const teacher3 = await prisma.user.upsert({
    where: { email: 'teacher3@institute.edu' },
    update: {},
    create: {
      email: 'teacher3@institute.edu',
      passwordHash,
      firstName: 'Dr. Lisa',
      lastName: 'Anderson',
      role: UserRole.TEACHER,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  // Create Accountant
  const accountant = await prisma.user.upsert({
    where: { email: 'accountant@institute.edu' },
    update: {},
    create: {
      email: 'accountant@institute.edu',
      passwordHash,
      firstName: 'Robert',
      lastName: 'Taylor',
      role: UserRole.ACCOUNTANT,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  // Create Librarian
  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@institute.edu' },
    update: {},
    create: {
      email: 'librarian@institute.edu',
      passwordHash,
      firstName: 'Jennifer',
      lastName: 'Martinez',
      role: UserRole.LIBRARIAN,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  // Create Students
  const studentUsers = await Promise.all([
    prisma.user.upsert({
      where: { email: 'student@institute.edu' },
      update: {},
      create: {
        email: 'student@institute.edu',
        passwordHash,
        firstName: 'Alex',
        lastName: 'Thompson',
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        emailVerified: new Date(),
      },
    }),
    prisma.user.upsert({
      where: { email: 'student2@institute.edu' },
      update: {},
      create: {
        email: 'student2@institute.edu',
        passwordHash,
        firstName: 'Maria',
        lastName: 'Garcia',
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        emailVerified: new Date(),
      },
    }),
    prisma.user.upsert({
      where: { email: 'student3@institute.edu' },
      update: {},
      create: {
        email: 'student3@institute.edu',
        passwordHash,
        firstName: 'David',
        lastName: 'Lee',
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        emailVerified: new Date(),
      },
    }),
  ])

  // Create Staff
  const staffUser = await prisma.user.upsert({
    where: { email: 'staff@institute.edu' },
    update: {},
    create: {
      email: 'staff@institute.edu',
      passwordHash,
      firstName: 'Admin',
      lastName: 'Staff',
      role: UserRole.INSTITUTE_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  })

  console.log('✅ Users created')

  // Create Departments first (without headId)
  const csDept = await prisma.department.upsert({
    where: { code: 'CS' },
    update: {},
    create: {
      code: 'CS',
      name: 'Computer Science',
      description: 'Department of Computer Science and Information Technology',
      isActive: true,
    },
  })

  const businessDept = await prisma.department.upsert({
    where: { code: 'BUS' },
    update: {},
    create: {
      code: 'BUS',
      name: 'Business Administration',
      description: 'Department of Business and Management Studies',
      isActive: true,
    },
  })

  const engDept = await prisma.department.upsert({
    where: { code: 'ENG' },
    update: {},
    create: {
      code: 'ENG',
      name: 'Engineering',
      description: 'Department of Engineering and Applied Sciences',
      isActive: true,
    },
  })

  const artsDept = await prisma.department.upsert({
    where: { code: 'ART' },
    update: {},
    create: {
      code: 'ART',
      name: 'Arts & Humanities',
      description: 'Department of Arts, Humanities and Social Sciences',
      isActive: true,
    },
  })

  console.log('✅ Departments created')

  // Create Teachers (with valid department IDs)
  const t1 = await prisma.teacher.upsert({
    where: { userId: teacher1.id },
    update: {},
    create: {
      teacherId: 'TCH001',
      userId: teacher1.id,
      employeeId: 'EMP001',
      departmentId: csDept.id,
      specialization: 'Artificial Intelligence & Machine Learning',
      qualifications: 'PhD in Computer Science, Stanford University',
      hireDate: new Date('2020-08-15'),
      employmentStatus: 'ACTIVE',
    },
  })

  const t2 = await prisma.teacher.upsert({
    where: { userId: teacher2.id },
    update: {},
    create: {
      teacherId: 'TCH002',
      userId: teacher2.id,
      employeeId: 'EMP002',
      departmentId: csDept.id,
      specialization: 'Software Engineering & Web Development',
      qualifications: 'MSc in Software Engineering, MIT',
      hireDate: new Date('2019-01-10'),
      employmentStatus: 'ACTIVE',
    },
  })

  const t3 = await prisma.teacher.upsert({
    where: { userId: teacher3.id },
    update: {},
    create: {
      teacherId: 'TCH003',
      userId: teacher3.id,
      employeeId: 'EMP003',
      departmentId: businessDept.id,
      specialization: 'Strategic Management & Entrepreneurship',
      qualifications: 'PhD in Business Administration, Harvard Business School',
      hireDate: new Date('2018-09-01'),
      employmentStatus: 'ACTIVE',
    },
  })

  console.log('✅ Teachers created')

  // Update departments with headId
  await prisma.department.update({ where: { id: csDept.id }, data: { headId: t1.id } })
  await prisma.department.update({ where: { id: businessDept.id }, data: { headId: t3.id } })

  // Create Academic Programmes
  const csProgramme = await prisma.academicProgramme.upsert({
    where: { code: 'BSCS' },
    update: {},
    create: {
      code: 'BSCS',
      name: 'Bachelor of Science in Computer Science',
      description: 'Four-year undergraduate program in Computer Science',
      departmentId: csDept.id,
      durationYears: 4,
      totalCredits: 120,
      isActive: true,
    },
  })

  const seProgramme = await prisma.academicProgramme.upsert({
    where: { code: 'BSSE' },
    update: {},
    create: {
      code: 'BSSE',
      name: 'Bachelor of Science in Software Engineering',
      description: 'Four-year undergraduate program in Software Engineering',
      departmentId: csDept.id,
      durationYears: 4,
      totalCredits: 120,
      isActive: true,
    },
  })

  const bbaProgramme = await prisma.academicProgramme.upsert({
    where: { code: 'BBA' },
    update: {},
    create: {
      code: 'BBA',
      name: 'Bachelor of Business Administration',
      description: 'Four-year undergraduate program in Business Administration',
      departmentId: businessDept.id,
      durationYears: 4,
      totalCredits: 120,
      isActive: true,
    },
  })

  const mbaProgramme = await prisma.academicProgramme.upsert({
    where: { code: 'MBA' },
    update: {},
    create: {
      code: 'MBA',
      name: 'Master of Business Administration',
      description: 'Two-year graduate program in Business Administration',
      departmentId: businessDept.id,
      durationYears: 2,
      totalCredits: 60,
      isActive: true,
    },
  })

  console.log('✅ Academic Programmes created')

  // Create Academic Years
  const currentYear = await prisma.academicYear.upsert({
    where: { name: '2025-2026' },
    update: {},
    create: {
      name: '2025-2026',
      startDate: new Date('2025-09-01'),
      endDate: new Date('2026-06-30'),
      isCurrent: true,
      isActive: true,
    },
  })

  const prevYear = await prisma.academicYear.upsert({
    where: { name: '2024-2025' },
    update: {},
    create: {
      name: '2024-2025',
      startDate: new Date('2024-09-01'),
      endDate: new Date('2025-06-30'),
      isCurrent: false,
      isActive: true,
    },
  })

  console.log('✅ Academic Years created')

  // Create Semesters
  const fall2025 = await prisma.semester.upsert({
    where: { name_academicYearId: { name: 'Fall', academicYearId: currentYear.id } },
    update: {},
    create: {
      name: 'Fall',
      academicYearId: currentYear.id,
      startDate: new Date('2025-09-01'),
      endDate: new Date('2025-12-20'),
      registrationDeadline: new Date('2025-09-15'),
      isCurrent: true,
      isActive: true,
    },
  })

  const spring2026 = await prisma.semester.upsert({
    where: { name_academicYearId: { name: 'Spring', academicYearId: currentYear.id } },
    update: {},
    create: {
      name: 'Spring',
      academicYearId: currentYear.id,
      startDate: new Date('2026-01-15'),
      endDate: new Date('2026-05-15'),
      registrationDeadline: new Date('2026-01-31'),
      isCurrent: false,
      isActive: true,
    },
  })

  console.log('✅ Semesters created')

  // Create Staff
  await prisma.staff.upsert({
    where: { userId: staffUser.id },
    update: {},
    create: {
      staffId: 'STF001',
      userId: staffUser.id,
      employeeId: 'EMP100',
      position: 'Academic Coordinator',
      departmentId: csDept.id,
      hireDate: new Date('2021-03-01'),
      employmentStatus: 'ACTIVE',
    },
  })

  console.log('✅ Staff created')

  // Create Students
  const students = await Promise.all([
    prisma.student.upsert({
      where: { userId: studentUsers[0].id },
      update: {},
      create: {
        studentId: 'STU2025001',
        userId: studentUsers[0].id,
        admissionDate: new Date('2025-09-01'),
        dateOfBirth: new Date('2003-05-15'),
        gender: 'Male',
        address: '123 University Ave, City, State 12345',
        emergencyContact: 'John Thompson',
        emergencyPhone: '+1-555-0101',
        guardianName: 'John Thompson',
        guardianPhone: '+1-555-0101',
        guardianEmail: 'john.thompson@email.com',
        departmentId: csDept.id,
        programmeId: csProgramme.id,
        currentYear: 1,
        currentSemester: 1,
        status: StudentStatus.ACTIVE,
      },
    }),
    prisma.student.upsert({
      where: { userId: studentUsers[1].id },
      update: {},
      create: {
        studentId: 'STU2025002',
        userId: studentUsers[1].id,
        admissionDate: new Date('2025-09-01'),
        dateOfBirth: new Date('2004-08-22'),
        gender: 'Female',
        address: '456 College St, City, State 12345',
        emergencyContact: 'Carlos Garcia',
        emergencyPhone: '+1-555-0102',
        guardianName: 'Carlos Garcia',
        guardianPhone: '+1-555-0102',
        guardianEmail: 'carlos.garcia@email.com',
        departmentId: csDept.id,
        programmeId: seProgramme.id,
        currentYear: 1,
        currentSemester: 1,
        status: StudentStatus.ACTIVE,
      },
    }),
    prisma.student.upsert({
      where: { userId: studentUsers[2].id },
      update: {},
      create: {
        studentId: 'STU2025003',
        userId: studentUsers[2].id,
        admissionDate: new Date('2025-09-01'),
        dateOfBirth: new Date('2003-11-30'),
        gender: 'Male',
        address: '789 Campus Dr, City, State 12345',
        emergencyContact: 'Wei Lee',
        emergencyPhone: '+1-555-0103',
        guardianName: 'Wei Lee',
        guardianPhone: '+1-555-0103',
        guardianEmail: 'wei.lee@email.com',
        departmentId: businessDept.id,
        programmeId: bbaProgramme.id,
        currentYear: 1,
        currentSemester: 1,
        status: StudentStatus.ACTIVE,
      },
    }),
  ])

  console.log('✅ Students created')

  // Create Courses
  const courses = await Promise.all([
    prisma.course.upsert({
      where: { code_academicYearId_semesterId: { code: 'CS101', academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        code: 'CS101',
        name: 'Introduction to Computer Science',
        description: 'Fundamentals of computer science and programming',
        departmentId: csDept.id,
        programmeId: csProgramme.id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        credits: 3,
        maxEnrolment: 50,
        teacherId: t1.id,
        isActive: true,
      },
    }),
    prisma.course.upsert({
      where: { code_academicYearId_semesterId: { code: 'CS102', academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        code: 'CS102',
        name: 'Programming Fundamentals',
        description: 'Introduction to programming concepts using Python',
        departmentId: csDept.id,
        programmeId: csProgramme.id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        credits: 4,
        maxEnrolment: 40,
        teacherId: t2.id,
        isActive: true,
      },
    }),
    prisma.course.upsert({
      where: { code_academicYearId_semesterId: { code: 'CS201', academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        code: 'CS201',
        name: 'Data Structures and Algorithms',
        description: 'Core data structures and algorithmic techniques',
        departmentId: csDept.id,
        programmeId: csProgramme.id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        credits: 4,
        maxEnrolment: 35,
        teacherId: t1.id,
        isActive: true,
      },
    }),
    prisma.course.upsert({
      where: { code_academicYearId_semesterId: { code: 'BUS101', academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        code: 'BUS101',
        name: 'Introduction to Business',
        description: 'Overview of business principles and practices',
        departmentId: businessDept.id,
        programmeId: bbaProgramme.id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        credits: 3,
        maxEnrolment: 60,
        teacherId: t3.id,
        isActive: true,
      },
    }),
    prisma.course.upsert({
      where: { code_academicYearId_semesterId: { code: 'MATH101', academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        code: 'MATH101',
        name: 'Calculus I',
        description: 'Differential and integral calculus',
        departmentId: csDept.id,
        programmeId: csProgramme.id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        credits: 4,
        maxEnrolment: 50,
        teacherId: t2.id,
        isActive: true,
      },
    }),
  ])

  console.log('✅ Courses created')

  // Create Enrolments
  await Promise.all([
    prisma.enrolment.upsert({
      where: { studentId_courseId_academicYearId_semesterId: { studentId: students[0].id, courseId: courses[0].id, academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        studentId: students[0].id,
        courseId: courses[0].id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        programmeId: csProgramme.id,
        status: 'ACTIVE',
      },
    }),
    prisma.enrolment.upsert({
      where: { studentId_courseId_academicYearId_semesterId: { studentId: students[0].id, courseId: courses[1].id, academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        studentId: students[0].id,
        courseId: courses[1].id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        programmeId: csProgramme.id,
        status: 'ACTIVE',
      },
    }),
    prisma.enrolment.upsert({
      where: { studentId_courseId_academicYearId_semesterId: { studentId: students[1].id, courseId: courses[0].id, academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        studentId: students[1].id,
        courseId: courses[0].id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        programmeId: seProgramme.id,
        status: 'ACTIVE',
      },
    }),
    prisma.enrolment.upsert({
      where: { studentId_courseId_academicYearId_semesterId: { studentId: students[1].id, courseId: courses[1].id, academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        studentId: students[1].id,
        courseId: courses[1].id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        programmeId: seProgramme.id,
        status: 'ACTIVE',
      },
    }),
    prisma.enrolment.upsert({
      where: { studentId_courseId_academicYearId_semesterId: { studentId: students[2].id, courseId: courses[3].id, academicYearId: currentYear.id, semesterId: fall2025.id } },
      update: {},
      create: {
        studentId: students[2].id,
        courseId: courses[3].id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        programmeId: bbaProgramme.id,
        status: 'ACTIVE',
      },
    }),
  ])

  console.log('✅ Enrolments created')

  // Create Classrooms
  const classrooms = await Promise.all([
    prisma.classroom.upsert({
      where: { roomNumber: 'CS-101' },
      update: {},
      create: {
        roomNumber: 'CS-101',
        name: 'Computer Lab 1',
        building: 'Computer Science Building',
        capacity: 40,
        roomType: 'LAB',
        isActive: true,
        departmentId: csDept.id,
      },
    }),
    prisma.classroom.upsert({
      where: { roomNumber: 'CS-102' },
      update: {},
      create: {
        roomNumber: 'CS-102',
        name: 'Lecture Hall A',
        building: 'Computer Science Building',
        capacity: 60,
        roomType: 'LECTURE',
        isActive: true,
        departmentId: csDept.id,
      },
    }),
    prisma.classroom.upsert({
      where: { roomNumber: 'BUS-101' },
      update: {},
      create: {
        roomNumber: 'BUS-101',
        name: 'Business Lecture Hall',
        building: 'Business Building',
        capacity: 80,
        roomType: 'LECTURE',
        isActive: true,
        departmentId: businessDept.id,
      },
    }),
  ])

  console.log('✅ Classrooms created')

  // Create Timetables
  await Promise.all([
    prisma.timetable.upsert({
      where: { id: 'tt1' },
      update: {},
      create: {
        id: 'tt1',
        courseId: courses[0].id,
        teacherId: t1.id,
        classroomId: classrooms[1].id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        dayOfWeek: 1, // Monday
        startTime: '09:00',
        endTime: '10:30',
        groupName: 'Group A',
        isActive: true,
      },
    }),
    prisma.timetable.upsert({
      where: { id: 'tt2' },
      update: {},
      create: {
        id: 'tt2',
        courseId: courses[1].id,
        teacherId: t2.id,
        classroomId: classrooms[0].id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        dayOfWeek: 2, // Tuesday
        startTime: '10:00',
        endTime: '12:00',
        groupName: 'Group A',
        isActive: true,
      },
    }),
    prisma.timetable.upsert({
      where: { id: 'tt3' },
      update: {},
      create: {
        id: 'tt3',
        courseId: courses[3].id,
        teacherId: t3.id,
        classroomId: classrooms[2].id,
        academicYearId: currentYear.id,
        semesterId: fall2025.id,
        dayOfWeek: 1, // Monday
        startTime: '11:00',
        endTime: '12:30',
        groupName: 'Group A',
        isActive: true,
      },
    }),
  ])

  console.log('✅ Timetables created')

  // Create Class Sessions
  const sessions = await Promise.all([
    prisma.classSession.upsert({
      where: { timetableId_sessionDate: { timetableId: 'tt1', sessionDate: new Date('2025-09-08') } },
      update: {},
      create: {
        timetableId: 'tt1',
        sessionDate: new Date('2025-09-08'),
        startTime: '09:00',
        endTime: '10:30',
        topic: 'Course Introduction & Syllabus',
      },
    }),
    prisma.classSession.upsert({
      where: { timetableId_sessionDate: { timetableId: 'tt1', sessionDate: new Date('2025-09-15') } },
      update: {},
      create: {
        timetableId: 'tt1',
        sessionDate: new Date('2025-09-15'),
        startTime: '09:00',
        endTime: '10:30',
        topic: 'Variables and Data Types',
      },
    }),
    prisma.classSession.upsert({
      where: { timetableId_sessionDate: { timetableId: 'tt2', sessionDate: new Date('2025-09-09') } },
      update: {},
      create: {
        timetableId: 'tt2',
        sessionDate: new Date('2025-09-09'),
        startTime: '10:00',
        endTime: '12:00',
        topic: 'Python Basics - Hello World',
      },
    }),
  ])

  console.log('✅ Class Sessions created')

  // Create Attendance Records
  await Promise.all([
    prisma.attendance.upsert({
      where: { studentId_classSessionId: { studentId: students[0].id, classSessionId: sessions[0].id } },
      update: {},
      create: {
        studentId: students[0].id,
        classSessionId: sessions[0].id,
        courseId: courses[0].id,
        teacherId: t1.id,
        status: AttendanceStatus.PRESENT,
        markedById: teacher1.id,
      },
    }),
    prisma.attendance.upsert({
      where: { studentId_classSessionId: { studentId: students[1].id, classSessionId: sessions[0].id } },
      update: {},
      create: {
        studentId: students[1].id,
        classSessionId: sessions[0].id,
        courseId: courses[0].id,
        teacherId: t1.id,
        status: AttendanceStatus.PRESENT,
        markedById: teacher1.id,
      },
    }),
    prisma.attendance.upsert({
      where: { studentId_classSessionId: { studentId: students[0].id, classSessionId: sessions[1].id } },
      update: {},
      create: {
        studentId: students[0].id,
        classSessionId: sessions[1].id,
        courseId: courses[0].id,
        teacherId: t1.id,
        status: AttendanceStatus.PRESENT,
        markedById: teacher1.id,
      },
    }),
    prisma.attendance.upsert({
      where: { studentId_classSessionId: { studentId: students[1].id, classSessionId: sessions[1].id } },
      update: {},
      create: {
        studentId: students[1].id,
        classSessionId: sessions[1].id,
        courseId: courses[0].id,
        teacherId: t1.id,
        status: AttendanceStatus.LATE,
        markedById: teacher1.id,
      },
    }),
  ])

  console.log('✅ Attendance records created')

  // Create Examinations
  const midtermCS101 = await prisma.examination.upsert({
    where: { code: 'MID-CS101-F2025' },
    update: {},
    create: {
      code: 'MID-CS101-F2025',
      name: 'CS101 Midterm Examination',
      courseId: courses[0].id,
      academicYearId: currentYear.id,
      semesterId: fall2025.id,
      examType: ExamType.MIDTERM,
      examDate: new Date('2025-10-20'),
      maxMarks: 100,
      durationMinutes: 120,
      teacherId: t1.id,
      instructions: 'Answer all questions. Show your work for partial credit.',
      status: ResultStatus.PUBLISHED,
    },
  })

  const finalCS101 = await prisma.examination.upsert({
    where: { code: 'FIN-CS101-F2025' },
    update: {},
    create: {
      code: 'FIN-CS101-F2025',
      name: 'CS101 Final Examination',
      courseId: courses[0].id,
      academicYearId: currentYear.id,
      semesterId: fall2025.id,
      examType: ExamType.FINAL,
      examDate: new Date('2025-12-15'),
      maxMarks: 100,
      durationMinutes: 180,
      teacherId: t1.id,
      instructions: 'Answer all questions. This is a comprehensive final exam.',
      status: ResultStatus.DRAFT,
    },
  })

  const midtermCS102 = await prisma.examination.upsert({
    where: { code: 'MID-CS102-F2025' },
    update: {},
    create: {
      code: 'MID-CS102-F2025',
      name: 'CS102 Midterm Examination',
      courseId: courses[1].id,
      academicYearId: currentYear.id,
      semesterId: fall2025.id,
      examType: ExamType.MIDTERM,
      examDate: new Date('2025-10-22'),
      maxMarks: 100,
      durationMinutes: 120,
      teacherId: t2.id,
      instructions: 'Write code for all programming questions.',
      status: ResultStatus.PUBLISHED,
    },
  })

  console.log('✅ Examinations created')

  // Create Results
  await Promise.all([
    prisma.result.upsert({
      where: { studentId_examinationId: { studentId: students[0].id, examinationId: midtermCS101.id } },
      update: {},
      create: {
        studentId: students[0].id,
        examinationId: midtermCS101.id,
        courseId: courses[0].id,
        obtainedMarks: 85,
        maxMarks: 100,
        percentage: 85,
        grade: 'A',
        status: ResultStatus.PUBLISHED,
        gradedAt: new Date('2025-10-25'),
        gradedById: teacher1.id,
      },
    }),
    prisma.result.upsert({
      where: { studentId_examinationId: { studentId: students[1].id, examinationId: midtermCS101.id } },
      update: {},
      create: {
        studentId: students[1].id,
        examinationId: midtermCS101.id,
        courseId: courses[0].id,
        obtainedMarks: 78,
        maxMarks: 100,
        percentage: 78,
        grade: 'B+',
        status: ResultStatus.PUBLISHED,
        gradedAt: new Date('2025-10-25'),
        gradedById: teacher1.id,
      },
    }),
    prisma.result.upsert({
      where: { studentId_examinationId: { studentId: students[0].id, examinationId: midtermCS102.id } },
      update: {},
      create: {
        studentId: students[0].id,
        examinationId: midtermCS102.id,
        courseId: courses[1].id,
        obtainedMarks: 92,
        maxMarks: 100,
        percentage: 92,
        grade: 'A+',
        status: ResultStatus.PUBLISHED,
        gradedAt: new Date('2025-10-27'),
        gradedById: teacher2.id,
      },
    }),
  ])

  console.log('✅ Results created')

  // Create Fee Categories
  const tuitionFee = await prisma.feeCategory.upsert({
    where: { code: 'TUITION' },
    update: {},
    create: {
      code: 'TUITION',
      name: 'Tuition Fee',
      description: 'Per semester tuition fee',
      isRecurring: true,
      isActive: true,
    },
  })

  const labFee = await prisma.feeCategory.upsert({
    where: { code: 'LAB' },
    update: {},
    create: {
      code: 'LAB',
      name: 'Laboratory Fee',
      description: 'Computer lab usage fee',
      isRecurring: true,
      isActive: true,
    },
  })

  const libraryFee = await prisma.feeCategory.upsert({
    where: { code: 'LIBRARY' },
    update: {},
    create: {
      code: 'LIBRARY',
      name: 'Library Fee',
      description: 'Annual library access fee',
      isRecurring: true,
      isActive: true,
    },
  })

  console.log('✅ Fee Categories created')

  // Create Invoices
  const invoice1 = await prisma.invoice.upsert({
    where: { invoiceNumber: 'INV-2025-001' },
    update: {},
    create: {
      invoiceNumber: 'INV-2025-001',
      studentId: students[0].id,
      feeCategoryId: tuitionFee.id,
      academicYearId: currentYear.id,
      semesterId: fall2025.id,
      amountDue: 5000,
      discount: 0,
      additionalCharges: 0,
      outstandingAmount: 2000,
      dueDate: new Date('2025-10-01'),
      status: PaymentStatus.PARTIAL,
      description: 'Fall 2025 Tuition Fee',
    },
  })

  const invoice2 = await prisma.invoice.upsert({
    where: { invoiceNumber: 'INV-2025-002' },
    update: {},
    create: {
      invoiceNumber: 'INV-2025-002',
      studentId: students[1].id,
      feeCategoryId: tuitionFee.id,
      academicYearId: currentYear.id,
      semesterId: fall2025.id,
      amountDue: 5000,
      discount: 500,
      additionalCharges: 0,
      outstandingAmount: 0,
      dueDate: new Date('2025-10-01'),
      status: PaymentStatus.COMPLETED,
      description: 'Fall 2025 Tuition Fee (with scholarship discount)',
    },
  })

  const invoice3 = await prisma.invoice.upsert({
    where: { invoiceNumber: 'INV-2025-003' },
    update: {},
    create: {
      invoiceNumber: 'INV-2025-003',
      studentId: students[2].id,
      feeCategoryId: tuitionFee.id,
      academicYearId: currentYear.id,
      semesterId: fall2025.id,
      amountDue: 4500,
      discount: 0,
      additionalCharges: 0,
      outstandingAmount: 4500,
      dueDate: new Date('2025-10-01'),
      status: PaymentStatus.PENDING,
      description: 'Fall 2025 Tuition Fee',
    },
  })

  console.log('✅ Invoices created')

  // Create Payments
  await Promise.all([
    prisma.payment.upsert({
      where: { paymentNumber: 'PAY-2025-001' },
      update: {},
      create: {
        paymentNumber: 'PAY-2025-001',
        studentId: students[0].id,
        invoiceId: invoice1.id,
        amount: 3000,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        transactionRef: 'TXN123456',
        paymentDate: new Date('2025-09-25'),
        recordedById: accountant.id,
        status: PaymentStatus.COMPLETED,
      },
    }),
    prisma.payment.upsert({
      where: { paymentNumber: 'PAY-2025-002' },
      update: {},
      create: {
        paymentNumber: 'PAY-2025-002',
        studentId: students[1].id,
        invoiceId: invoice2.id,
        amount: 4500,
        paymentMethod: PaymentMethod.CARD,
        transactionRef: 'TXN123457',
        paymentDate: new Date('2025-09-28'),
        recordedById: accountant.id,
        status: PaymentStatus.COMPLETED,
      },
    }),
  ])

  console.log('✅ Payments created')

  // Create Books
  const books = await Promise.all([
    prisma.book.upsert({
      where: { isbn: '978-0134686097' },
      update: {},
      create: {
        isbn: '978-0134686097',
        title: 'Introduction to Algorithms',
        author: 'Thomas H. Cormen',
        publisher: 'MIT Press',
        publicationYear: 2022,
        category: 'Computer Science',
        totalCopies: 5,
        availableCopies: 3,
        shelfLocation: 'CS-ALG-001',
        isActive: true,
      },
    }),
    prisma.book.upsert({
      where: { isbn: '978-0134494166' },
      update: {},
      create: {
        isbn: '978-0134494166',
        title: 'Operating System Concepts',
        author: 'Abraham Silberschatz',
        publisher: 'Wiley',
        publicationYear: 2021,
        category: 'Computer Science',
        totalCopies: 4,
        availableCopies: 2,
        shelfLocation: 'CS-OS-001',
        isActive: true,
      },
    }),
    prisma.book.upsert({
      where: { isbn: '978-1260454814' },
      update: {},
      create: {
        isbn: '978-1260454814',
        title: 'Business Analytics',
        author: 'James Evans',
        publisher: 'McGraw-Hill',
        publicationYear: 2020,
        category: 'Business',
        totalCopies: 6,
        availableCopies: 4,
        shelfLocation: 'BUS-BA-001',
        isActive: true,
      },
    }),
  ])

  console.log('✅ Books created')

  // Create Book Copies
  await Promise.all([
    prisma.bookCopy.upsert({
      where: { bookId_copyNumber: { bookId: books[0].id, copyNumber: 'COPY-001' } },
      update: {},
      create: {
        bookId: books[0].id,
        copyNumber: 'COPY-001',
        condition: 'GOOD',
        status: 'AVAILABLE',
      },
    }),
    prisma.bookCopy.upsert({
      where: { bookId_copyNumber: { bookId: books[0].id, copyNumber: 'COPY-002' } },
      update: {},
      create: {
        bookId: books[0].id,
        copyNumber: 'COPY-002',
        condition: 'GOOD',
        status: 'AVAILABLE',
      },
    }),
    prisma.bookCopy.upsert({
      where: { bookId_copyNumber: { bookId: books[1].id, copyNumber: 'COPY-001' } },
      update: {},
      create: {
        bookId: books[1].id,
        copyNumber: 'COPY-001',
        condition: 'EXCELLENT',
        status: 'AVAILABLE',
      },
    }),
  ])

  console.log('✅ Book Copies created')

  // Create Library Loans
  const bookCopies = await prisma.bookCopy.findMany({ take: 2 })
  if (bookCopies.length >= 2) {
    await prisma.libraryLoan.upsert({
      where: { id: 'loan1' },
      update: {},
      create: {
        id: 'loan1',
        studentId: students[0].id,
        bookCopyId: bookCopies[0].id,
        loanDate: new Date('2025-09-10'),
        dueDate: new Date('2025-09-24'),
        status: LoanStatus.ACTIVE,
        issuedById: librarian.id,
      },
    })

    await prisma.libraryLoan.upsert({
      where: { id: 'loan2' },
      update: {},
      create: {
        id: 'loan2',
        studentId: students[1].id,
        bookCopyId: bookCopies[1].id,
        loanDate: new Date('2025-09-12'),
        dueDate: new Date('2025-09-26'),
        status: LoanStatus.ACTIVE,
        issuedById: librarian.id,
      },
    })
  }

  console.log('✅ Library Loans created')

  // Create Announcements
  await Promise.all([
    prisma.announcement.upsert({
      where: { id: 'ann1' },
      update: {},
      create: {
        id: 'ann1',
        title: 'Fall 2025 Semester Begins',
        content: 'Welcome to the Fall 2025 semester! Classes begin on September 8th. Please check your timetables and ensure you have completed registration.',
        priority: AnnouncementPriority.HIGH,
        targetAudience: 'ALL',
        publishedAt: new Date('2025-09-01'),
        authorId: instituteAdmin.id,
        isPublished: true,
      },
    }),
    prisma.announcement.upsert({
      where: { id: 'ann2' },
      update: {},
      create: {
        id: 'ann2',
        title: 'Midterm Examination Schedule',
        content: 'Midterm examinations will be held from October 20-24. Please check the examination timetable for your specific dates and times.',
        priority: AnnouncementPriority.HIGH,
        targetAudience: 'STUDENTS',
        publishedAt: new Date('2025-10-01'),
        authorId: registrar.id,
        isPublished: true,
      },
    }),
    prisma.announcement.upsert({
      where: { id: 'ann3' },
      update: {},
      create: {
        id: 'ann3',
        title: 'Library Extended Hours During Exams',
        content: 'The library will be open 24/7 during the examination period (Dec 10-20). Additional study spaces will be available.',
        priority: AnnouncementPriority.NORMAL,
        targetAudience: 'STUDENTS',
        publishedAt: new Date('2025-12-01'),
        authorId: librarian.id,
        isPublished: true,
      },
    }),
  ])

  console.log('✅ Announcements created')

  // Create Grading Scale
  await Promise.all([
    prisma.gradingScale.upsert({
      where: { id: 'gs1' },
      update: {},
      create: {
        id: 'gs1',
        name: 'Standard Grading Scale',
        minPercent: 90,
        maxPercent: 100,
        grade: 'A+',
        gradePoint: 4.0,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs2' },
      update: {},
      create: {
        id: 'gs2',
        name: 'Standard Grading Scale',
        minPercent: 85,
        maxPercent: 89.99,
        grade: 'A',
        gradePoint: 4.0,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs3' },
      update: {},
      create: {
        id: 'gs3',
        name: 'Standard Grading Scale',
        minPercent: 80,
        maxPercent: 84.99,
        grade: 'A-',
        gradePoint: 3.7,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs4' },
      update: {},
      create: {
        id: 'gs4',
        name: 'Standard Grading Scale',
        minPercent: 77,
        maxPercent: 79.99,
        grade: 'B+',
        gradePoint: 3.3,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs5' },
      update: {},
      create: {
        id: 'gs5',
        name: 'Standard Grading Scale',
        minPercent: 73,
        maxPercent: 76.99,
        grade: 'B',
        gradePoint: 3.0,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs6' },
      update: {},
      create: {
        id: 'gs6',
        name: 'Standard Grading Scale',
        minPercent: 70,
        maxPercent: 72.99,
        grade: 'B-',
        gradePoint: 2.7,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs7' },
      update: {},
      create: {
        id: 'gs7',
        name: 'Standard Grading Scale',
        minPercent: 67,
        maxPercent: 69.99,
        grade: 'C+',
        gradePoint: 2.3,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs8' },
      update: {},
      create: {
        id: 'gs8',
        name: 'Standard Grading Scale',
        minPercent: 63,
        maxPercent: 66.99,
        grade: 'C',
        gradePoint: 2.0,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs9' },
      update: {},
      create: {
        id: 'gs9',
        name: 'Standard Grading Scale',
        minPercent: 60,
        maxPercent: 62.99,
        grade: 'C-',
        gradePoint: 1.7,
        isDefault: true,
        isActive: true,
      },
    }),
    prisma.gradingScale.upsert({
      where: { id: 'gs10' },
      update: {},
      create: {
        id: 'gs10',
        name: 'Standard Grading Scale',
        minPercent: 0,
        maxPercent: 59.99,
        grade: 'F',
        gradePoint: 0.0,
        isDefault: true,
        isActive: true,
      },
    }),
  ])

  console.log('✅ Grading Scale created')

  // Create Attendance Policy
  await prisma.attendancePolicy.upsert({
    where: { id: 'ap1' },
    update: {},
    create: {
      id: 'ap1',
      name: 'Standard Attendance Policy',
      description: 'Students must maintain at least 75% attendance to be eligible for examinations',
      minAttendancePercent: 75,
      countExcusedAbsences: false,
      countCancelledSessions: false,
      isDefault: true,
      isActive: true,
    },
  })

  console.log('✅ Attendance Policy created')

  // Create System Settings
  await Promise.all([
    prisma.systemSetting.upsert({
      where: { key: 'institute_name' },
      update: {},
      create: {
        key: 'institute_name',
        value: 'Institute of Technology & Management',
        description: 'Official institute name',
        category: 'general',
        isPublic: true,
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: 'institute_address' },
      update: {},
      create: {
        key: 'institute_address',
        value: '123 Education Boulevard, Knowledge City, KC 12345',
        description: 'Institute physical address',
        category: 'general',
        isPublic: true,
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: 'institute_phone' },
      update: {},
      create: {
        key: 'institute_phone',
        value: '+1-555-UNIVERSITY',
        description: 'Institute contact phone',
        category: 'general',
        isPublic: true,
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: 'institute_email' },
      update: {},
      create: {
        key: 'institute_email',
        value: 'info@institute.edu',
        description: 'Institute contact email',
        category: 'general',
        isPublic: true,
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: 'currency' },
      update: {},
      create: {
        key: 'currency',
        value: 'USD',
        description: 'Default currency for financial transactions',
        category: 'finance',
        isPublic: true,
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: 'academic_year_format' },
      update: {},
      create: {
        key: 'academic_year_format',
        value: 'YYYY-YYYY',
        description: 'Format for academic year display',
        category: 'academic',
        isPublic: true,
      },
    }),
  ])

  console.log('✅ System Settings created')

  console.log('🎉 Database seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })