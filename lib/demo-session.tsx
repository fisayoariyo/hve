'use client'

import { createContext, useContext, useEffect, useState } from 'react'

type DemoIdentity = {
  name: string
  role: 'FAN' | 'ARTISTE'
}

const defaultIdentity: DemoIdentity = { name: 'Tobi', role: 'FAN' }
const sessionKey = 'hive-demo-session'
const nameKey = 'hive-demo-name'
const roleKey = 'hive-demo-role'

// Demo sessions change client UI only; server routes still require Auth.js.
export const mockAuthEnabled = process.env.NODE_ENV === 'development'

type DemoSessionValue = {
  active: boolean
  ready: boolean
  user: DemoIdentity
  start: (identity?: Partial<DemoIdentity>) => void
  end: () => void
}

const DemoSessionContext = createContext<DemoSessionValue>({
  active: false,
  ready: false,
  user: defaultIdentity,
  start: () => {},
  end: () => {},
})

export function DemoSessionProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState(defaultIdentity)

  useEffect(() => {
    if (mockAuthEnabled && sessionStorage.getItem(sessionKey) === 'active') {
      const name = sessionStorage.getItem(nameKey)?.trim()
      const role = sessionStorage.getItem(roleKey)
      // Hydrate the client-only preview identity from sessionStorage after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser({
        name: name || defaultIdentity.name,
        role: role === 'ARTISTE' ? 'ARTISTE' : 'FAN',
      })
      setActive(true)
    }
    setReady(true)
  }, [])

  const start = (identity?: Partial<DemoIdentity>) => {
    if (!mockAuthEnabled) return
    const nextUser: DemoIdentity = {
      name: identity?.name?.trim().slice(0, 80) || defaultIdentity.name,
      role: identity?.role === 'ARTISTE' ? 'ARTISTE' : 'FAN',
    }
    sessionStorage.setItem(sessionKey, 'active')
    sessionStorage.setItem(nameKey, nextUser.name)
    sessionStorage.setItem(roleKey, nextUser.role)
    setUser(nextUser)
    setActive(true)
  }

  const end = () => {
    sessionStorage.removeItem(sessionKey)
    sessionStorage.removeItem(nameKey)
    sessionStorage.removeItem(roleKey)
    setUser(defaultIdentity)
    setActive(false)
  }

  return <DemoSessionContext.Provider value={{ active, ready, user, start, end }}>{children}</DemoSessionContext.Provider>
}

export const useDemoSession = () => useContext(DemoSessionContext)
