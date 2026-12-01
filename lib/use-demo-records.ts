'use client'

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

export function useDemoList<T>(name: string, initial: T[]): [T[], Dispatch<SetStateAction<T[]>>] {
  const [records, setRecords] = useState(initial)
  const key = `nectrr-hive.admin.${name}.v1`
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null')
      if (Array.isArray(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRecords(saved)
      }
    } catch { /* Fresh demo data remains available. */ }
  }, [key])
  const update: Dispatch<SetStateAction<T[]>> = value => setRecords(previous => {
    const next = typeof value === 'function' ? (value as (previous: T[]) => T[])(previous) : value
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* Memory still works. */ }
    return next
  })
  return [records, update]
}

export function useDemoRecords<T extends { id: string; status?: string }>(name: string, initial: T[]) {
  const [records, setRecords] = useState(initial)
  const key = `nectrr-hive.admin.${name}.v1`
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null')
      if (Array.isArray(saved) && saved.length === initial.length && saved.every(row => typeof row?.id === 'string')) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRecords(saved)
      }
    } catch { /* Fresh demo data remains available. */ }
  }, [key, initial])
  const change = (id: string, status: string) => {
    setRecords(previous => {
      const updated = previous.map(row => row.id === id ? { ...row, status } : row)
      try { localStorage.setItem(key, JSON.stringify(updated)) } catch { /* Memory still works. */ }
      return updated
    })
  }
  return { records, change }
}
