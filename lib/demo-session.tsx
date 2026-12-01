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

type DemoSessionValue = {
  active: boolean
  enabled: boolean
  ready: boolean
  user: DemoIdentity
  start: (identity?: Partial<DemoIdentity>) => void
  end: () => void
}

const DemoSessionContext = createContext<DemoSessionValue>({
  active: false,
  enabled: false,
  ready: false,
  user: defaultIdentity,
  start: () => {},
  end: () => {},
})

// Demo sessions only change client UI; server routes still require Auth.js.
export function DemoSessionProvider({ children, enabled }: { children: React.ReactNode; enabled: boolean }) {
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState(defaultIdentity)

  useEffect(() => {
    if (enabled && sessionStorage.getItem(sessionKey) === 'active') {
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
  }, [enabled])

  const start = (identity?: Partial<DemoIdentity>) => {
    if (!enabled) return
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

  return <DemoSessionContext.Provider value={{ active, enabled, ready, user, start, end }}>{children}</DemoSessionContext.Provider>
}

export const useDemoSession = () => useContext(DemoSessionContext)
