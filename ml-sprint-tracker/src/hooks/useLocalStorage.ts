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
  return crypto.randomUUID()
}
