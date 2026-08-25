"use client"

import { useEffect, useState, useCallback } from "react"

const STORAGE_KEY = "nodus-listo"
const EVENT_NAME  = "nodus-progress-change"

function readSet(): Set<string> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return new Set()
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? new Set(arr) : new Set()
  } catch {
    return new Set()
  }
}

function writeSet(set: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]))
  window.dispatchEvent(new CustomEvent(EVENT_NAME))
}

export function useProgress() {
  const [done, setDone] = useState<Set<string>>(new Set())

  useEffect(() => {
    setDone(readSet())
    const handler = () => setDone(readSet())
    window.addEventListener(EVENT_NAME, handler)
    // Also react to changes from other tabs.
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) setDone(readSet())
    })
    return () => window.removeEventListener(EVENT_NAME, handler)
  }, [])

  const isDone = useCallback((id: string) => done.has(id), [done])

  const toggle = useCallback((id: string) => {
    const next = new Set(done)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    writeSet(next)
    setDone(next)
  }, [done])

  const setStatus = useCallback((id: string, value: boolean) => {
    const next = new Set(done)
    if (value) next.add(id)
    else next.delete(id)
    writeSet(next)
    setDone(next)
  }, [done])

  // Count of done nodes within a given list. Used by rutas for progress bars.
  const progressFor = useCallback((nodeIds: string[]) => {
    if (nodeIds.length === 0) return { done: 0, total: 0, pct: 0 }
    const d = nodeIds.filter(id => done.has(id)).length
    return { done: d, total: nodeIds.length, pct: Math.round((d / nodeIds.length) * 100) }
  }, [done])

  return { isDone, toggle, setStatus, progressFor, done }
}
