import { useState, useEffect, useCallback, useRef } from 'react'
import type { AppData } from '../types'

const STORAGE_KEY = 'ml-sprint-tracker-data'

const defaultData: AppData = {
  competitions: [],
  models: [],
  skillLabs: [],
}

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultData
    const saved = JSON.parse(raw) as Partial<AppData> | null
    return {
      competitions: Array.isArray(saved?.competitions) ? saved.competitions.filter(Boolean) : [],
      models: Array.isArray(saved?.models) ? saved.models.filter(Boolean) : [],
      skillLabs: Array.isArray(saved?.skillLabs) ? saved.skillLabs.filter(Boolean) : [],
    }
  } catch {
    return defaultData
  }
}

export function useLocalStorage() {
  const [data, setData] = useState<AppData>(loadData)
  const [storageError, setStorageError] = useState(false)

  const hasEdits = useRef(false)

  useEffect(() => {
    if (!hasEdits.current) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [data])

  const update = useCallback((updater: (prev: AppData) => AppData) => {
    hasEdits.current = true
    setData(updater)
  }, [])

  return { data, update, storageError }
}

export function generateId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}
