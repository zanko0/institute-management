import 'next-auth'
import { UserRole } from '@prisma/client'

declare module 'next-auth' {
  interface User {
    role: UserRole
    firstName: string
    lastName: string
    avatar?: string
  }

  interface Session {
    user: {
      id: string
      name: string
      email: string
      image?: string
      role: UserRole
      firstName: string
      lastName: string
      avatar?: string
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: UserRole
    firstName: string
    lastName: string
    avatar?: string
  }
}