"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export interface Path {
  id:          string
  name:        string
  description: string | null
  lens_id:     string | null
  hours:       number | null
}

export interface PathWithNodes extends Path {
  node_ids: string[]   // in order (asc by `orden`)
  opcional_ids: Set<string>
}

const STORAGE_KEY  = "nodus-ruta-activa"
const EVENT_NAME   = "nodus-active-path-change"
const DEFAULT_PATH = "ciencia-datos"

let cachedCatalog: Path[] | null                    = null
let cachedFullPaths: Map<string, PathWithNodes>     = new Map()

export async function fetchPathCatalog(): Promise<Path[]> {
  if (cachedCatalog) return cachedCatalog
  const { data, error } = await supabase.from("paths").select("*").order("name")
  if (error) {
    console.error("fetchPathCatalog:", error.message ?? JSON.stringify(error))
    return []
  }
  cachedCatalog = (data ?? []) as Path[]
  return cachedCatalog
}

export async function fetchPathWithNodes(pathId: string): Promise<PathWithNodes | null> {
  const cached = cachedFullPaths.get(pathId)
  if (cached) return cached

  const [{ data: path, error: pathErr }, { data: rows, error: rowsErr }] = await Promise.all([
    supabase.from("paths").select("*").eq("id", pathId).single(),
    supabase.from("path_nodes").select("*").eq("path_id", pathId).order("orden", { ascending: true }),
  ])
  if (pathErr || !path) {
    console.error("fetchPathWithNodes(path):", pathErr?.message ?? JSON.stringify(pathErr))
    return null
  }
  if (rowsErr) {
    console.error("fetchPathWithNodes(rows):", rowsErr.message ?? JSON.stringify(rowsErr))
  }

  const node_ids     = (rows ?? []).map((r: any) => r.node_id as string)
  const opcional_ids = new Set<string>((rows ?? []).filter((r: any) => r.opcional).map((r: any) => r.node_id))
  const full: PathWithNodes = { ...(path as Path), node_ids, opcional_ids }
  cachedFullPaths.set(pathId, full)
  return full
}

export function useActivePathId(): [string, (id: string) => void] {
  const [id, setIdState] = useState<string>(DEFAULT_PATH)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) setIdState(stored)

    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      if (detail) setIdState(detail)
    }
    window.addEventListener(EVENT_NAME, handler)
    return () => window.removeEventListener(EVENT_NAME, handler)
  }, [])

  function setId(newId: string) {
    localStorage.setItem(STORAGE_KEY, newId)
    setIdState(newId)
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: newId }))
  }

  return [id, setId]
}

// Convenience hook: returns the catalog + current active path + setter.
export function usePathCatalog() {
  const [catalog, setCatalog]       = useState<Path[]>([])
  const [isLoading, setIsLoading]   = useState(true)
  const [activeId, setActiveId]     = useActivePathId()

  useEffect(() => {
    fetchPathCatalog().then(data => {
      setCatalog(data)
      setIsLoading(false)
    })
  }, [])

  const active = catalog.find(p => p.id === activeId) ?? null

  return { catalog, active, activeId, setActiveId, isLoading }
}
