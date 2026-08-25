"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { fetchPathWithNodes, useActivePathId, type PathWithNodes } from "@/hooks/use-active-path"
import { useProgress } from "@/hooks/use-progress"

export function LearningPaths() {
  const [activePathId]        = useActivePathId()
  const [path, setPath]       = useState<PathWithNodes | null>(null)
  const [loading, setLoading] = useState(true)
  const { progressFor }       = useProgress()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchPathWithNodes(activePathId).then(p => {
      if (cancelled) return
      setPath(p)
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [activePathId])

  return (
    <aside className="brutalist-border brutalist-shadow bg-background p-6">
      <h2 className="mb-6 bg-accent px-3 py-1 font-sans text-sm font-bold uppercase tracking-wider text-accent-foreground inline-block">
        MI RUTA
      </h2>

      {loading ? (
        <p className="font-mono text-sm text-muted-foreground">Cargando…</p>
      ) : !path ? (
        <p className="font-mono text-sm text-muted-foreground">
          No hay ruta activa. Elegí una en el menú.
        </p>
      ) : (
        <PathCard path={path} progress={progressFor(path.node_ids)} />
      )}

      <Link
        href="/ruta"
        className="mt-8 block w-full brutalist-border-2 bg-background px-4 py-3 text-center font-sans text-sm font-bold hover:bg-secondary transition-colors"
      >
        Ver detalle de la ruta →
      </Link>
    </aside>
  )
}

function PathCard({
  path,
  progress,
}: {
  path: PathWithNodes
  progress: { done: number; total: number; pct: number }
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-sans font-semibold text-foreground">{path.name}</h3>
        <span className="font-mono text-xs text-muted-foreground">
          {progress.pct}%
        </span>
      </div>

      <div className="flex-1 h-3 bg-secondary brutalist-border-2">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${progress.pct}%` }}
        />
      </div>

      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {progress.done}/{progress.total} nodos completados
        {path.hours ? ` · ~${path.hours}h estimadas` : ""}
      </p>

      {path.description && (
        <p className="mt-3 font-sans text-sm text-muted-foreground leading-relaxed">
          {path.description}
        </p>
      )}
    </div>
  )
}
