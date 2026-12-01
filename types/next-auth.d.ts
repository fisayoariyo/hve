import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string | null
      image: string | null
      role: 'FAN' | 'ARTISTE' | 'ADMIN'
      slug: string | null
    }
  }
  interface User {
    role: 'FAN' | 'ARTISTE' | 'ADMIN'
    slug: string | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: 'FAN' | 'ARTISTE' | 'ADMIN'
    slug: string | null
  }
}
