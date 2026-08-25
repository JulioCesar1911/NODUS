"use client"

import { useState, useEffect, useMemo } from "react"
import { KnowledgeGraph } from "./knowledge-graph"
import { fetchNodeData, type NodeDatum } from "@/lib/data"
import { schoolsLight } from "@/lib/graph-data"
import { useActivePathId, fetchPathWithNodes, type PathWithNodes } from "@/hooks/use-active-path"

const SCHOOL_LABELS: Record<string, string> = {
  math:   "MATEMÁTICAS",
  cs:     "COMPUTACIÓN",
  eng:    "INGENIERÍA",
  biz:    "NEGOCIOS",
  health: "SALUD",
  hum:    "HUMANIDADES",
}

const FILTERABLE_SCHOOLS = schoolsLight.filter(s => s.id !== "center")

interface Props {
  compact?: boolean
  showHeader?: boolean
}

export function GraphWithFilters({ compact = false, showHeader = true }: Props) {
  const [activePathId]            = useActivePathId()
  const [path, setPath]           = useState<PathWithNodes | null>(null)
  const [selected, setSelected]   = useState<string[]>([])
  const [nodes, setNodes]         = useState<NodeDatum[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchNodeData().then(data => {
      setNodes(data)
      setIsLoading(false)
    })
  }, [])

  // Load the active path's node list. Whenever the path changes we recompute
  // which schools to highlight by default.
  useEffect(() => {
    let cancelled = false
    fetchPathWithNodes(activePathId).then(p => {
      if (cancelled) return
      setPath(p)
    })
    return () => { cancelled = true }
  }, [activePathId])

  // Default active schools = the schools present in the current path.
  const pathSchools = useMemo(() => {
    if (!path || nodes.length === 0) return [] as string[]
    const nodeMap = new Map(nodes.map(n => [n.id, n]))
    const set = new Set<string>()
    for (const id of path.node_ids) {
      const n = nodeMap.get(id)
      if (n && n.school !== "center") set.add(n.school)
    }
    return [...set]
  }, [path, nodes])

  useEffect(() => {
    setSelected(pathSchools)
  }, [pathSchools])

  function toggle(id: string) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const visibleCount = nodes.filter(n => selected.includes(n.school)).length

  return (
    <div className="space-y-4">
      {showHeader && (
        <div className="flex items-center gap-4">
          <h1 className="bg-accent px-3 py-1 font-sans text-sm font-bold uppercase tracking-wider text-accent-foreground">
            GRAFO DE CONOCIMIENTO
          </h1>
          <span className="font-mono text-sm text-muted-foreground">
            {isLoading
              ? "Cargando..."
              : selected.length === 0
                ? `${nodes.length} nodos totales`
                : `${visibleCount} activos de ${nodes.length}`}
          </span>
        </div>
      )}

      <div className="brutalist-border-2 bg-secondary/40 px-4 py-3">
        <p className="font-sans text-sm">
          {selected.length === 0
            ? <>Ninguna rama activa. Elegí una para enfocar el grafo.</>
            : path && selected.length === pathSchools.length && pathSchools.every(s => selected.includes(s))
              ? <>Foco: escuelas de <strong>{path.name}</strong>. El resto queda atenuado.</>
              : <>Foco: <strong>{selected.length} {selected.length === 1 ? "rama" : "ramas"}</strong> activas. El resto queda atenuado.</>}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERABLE_SCHOOLS.map(school => {
          const isActive = selected.includes(school.id)
          return (
            <button
              key={school.id}
              onClick={() => toggle(school.id)}
              style={isActive
                ? { backgroundColor: school.color, borderColor: school.color, color: "#FFFFFF" }
                : { borderColor: school.color, color: school.color }}
              className={[
                "px-4 py-2 font-mono text-xs font-bold uppercase tracking-wide transition-all cursor-pointer",
                "border-2",
                isActive ? "brutalist-shadow-sm" : "hover:bg-secondary",
              ].join(" ")}
            >
              {isActive && <span className="mr-2">×</span>}
              {SCHOOL_LABELS[school.id] ?? school.name}
            </button>
          )
        })}

        {selected.length > 0 && (
          <button
            onClick={() => setSelected([])}
            className="brutalist-border-2 bg-background px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wide hover:bg-secondary transition-colors cursor-pointer"
          >
            Limpiar
          </button>
        )}
      </div>

      <KnowledgeGraph compact={compact} activeSchools={selected} />
    </div>
  )
}
