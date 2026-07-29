import { useState, useEffect, useCallback } from 'react'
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
    return { ...defaultData, ...JSON.parse(raw) }
  } catch {
    return defaultData
  }
}

export function useLocalStorage() {
  const [data, setData] = useState<AppData>(loadData)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const update = useCallback((updater: (prev: AppData) => AppData) => {
    setData(updater)
  }, [])

  return { data, update }
}

export function generateId(): string {
  return crypto.randomUUID()
}
