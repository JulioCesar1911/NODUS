"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Navigation } from "@/components/nodus/navigation"
import { fetchNodeData, type NodeDatum } from "@/lib/data"
import { schoolsLight } from "@/lib/graph-data"
import {
  fetchPathWithNodes,
  usePathCatalog,
  type PathWithNodes,
} from "@/hooks/use-active-path"
import { useProgress } from "@/hooks/use-progress"

type Estado = "completado" | "en-progreso" | "bloqueado" | "disponible"

interface RutaNodoView {
  id:      string
  orden:   number
  titulo:  string
  desc:    string
  meta:    string
  estado:  Estado
  opcional: boolean
  schoolColor: string
}

// A node is "disponible" if all its prereqs (that are in the ruta) are done.
// "en-progreso" is the first non-done available node.
function computeEstados(
  path: PathWithNodes,
  nodes: NodeDatum[],
  done: (id: string) => boolean,
): Estado[] {
  const nodeMap = new Map(nodes.map(n => [n.id, n]))
  const inRuta  = new Set(path.node_ids)

  const estados: Estado[] = path.node_ids.map(id => {
    const n = nodeMap.get(id)
    if (!n) return "bloqueado"
    if (done(id)) return "completado"
    // A prereq only matters if it's part of this ruta.
    const pending = n.prereqs.filter(p => inRuta.has(p) && !done(p))
    return pending.length === 0 ? "disponible" : "bloqueado"
  })

  // Mark the first available (non-done) node as en-progreso for visual accent.
  const firstAvailable = estados.findIndex(e => e === "disponible")
  if (firstAvailable !== -1) estados[firstAvailable] = "en-progreso"
  return estados
}

export function RutaPage() {
  const { catalog, active, activeId, setActiveId, isLoading: catLoading } = usePathCatalog()
  const [path, setPath]       = useState<PathWithNodes | null>(null)
  const [nodes, setNodes]     = useState<NodeDatum[]>([])
  const [loading, setLoading] = useState(true)
  const { isDone, progressFor } = useProgress()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([fetchPathWithNodes(activeId), fetchNodeData()]).then(([p, n]) => {
      if (cancelled) return
      setPath(p)
      setNodes(n)
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [activeId])

  const view = useMemo<RutaNodoView[]>(() => {
    if (!path || nodes.length === 0) return []
    const nodeMap = new Map(nodes.map(n => [n.id, n]))
    const estados = computeEstados(path, nodes, isDone)
    return path.node_ids.map((id, i) => {
      const n = nodeMap.get(id)
      const school = n ? schoolsLight.find(s => s.id === n.school) : null
      return {
        id,
        orden: i + 1,
        titulo: n?.label ?? id,
        desc: n?.desc ?? "",
        meta: n ? `${id} · Dif. ${n.diff}/5` : id,
        estado: estados[i],
        opcional: path.opcional_ids.has(id),
        schoolColor: school?.color ?? "#0A0A0A",
      }
    })
  }, [path, nodes, isDone])

  const progress = path ? progressFor(path.node_ids) : { done: 0, total: 0, pct: 0 }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="px-6 pb-24 pt-8">
        <div className="mx-auto max-w-7xl">

          {/* Route header */}
          <header className="brutalist-border brutalist-shadow mb-8 bg-background p-8">
            <div className="mb-4">
              <span className="bg-accent px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent-foreground">
                MI RUTA
              </span>
            </div>
            <h1 className="font-serif text-5xl font-medium tracking-tight">
              {loading ? "Cargando…" : active?.name ?? "Sin ruta"}
            </h1>
            {active?.description && (
              <p className="mt-3 font-sans text-base text-muted-foreground max-w-3xl">
                {active.description}
              </p>
            )}
            <p className="mt-3 font-mono text-xs text-muted-foreground">
              {progress.total} nodos
              {active?.hours ? ` · ~${active.hours}h estimadas` : ""}
            </p>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  PROGRESO
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {progress.done}/{progress.total} nodos
                </span>
              </div>
              <div className="brutalist-border relative h-7 overflow-hidden bg-secondary">
                <div
                  className="h-full bg-accent transition-all duration-500"
                  style={{ width: `${progress.pct}%` }}
                />
                <span className="absolute inset-0 flex items-center px-3 font-mono text-xs font-bold">
                  {progress.pct}% completado
                </span>
              </div>
            </div>
          </header>

          <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">

            {/* Left: Timeline */}
            <section>
              <h2 className="mb-6 inline-block bg-accent px-3 py-1 font-sans text-sm font-bold uppercase tracking-wider text-accent-foreground">
                SECUENCIA DE NODOS
              </h2>

              <div className="relative">
                <div
                  className="absolute inset-y-0 w-[2px] bg-foreground"
                  style={{ left: "19px" }}
                />

                <div className="space-y-6">
                  {view.map((nodo) => (
                    <div
                      key={nodo.id}
                      className={[
                        "relative flex items-start gap-5",
                        nodo.estado === "bloqueado" ? "opacity-50" : "",
                      ].join(" ")}
                    >
                      <CirculoOrden orden={nodo.orden} estado={nodo.estado} />

                      <div
                        className={[
                          "flex-1 bg-background p-5 transition-all duration-200",
                          nodo.estado === "bloqueado"
                            ? "brutalist-border-2"
                            : nodo.estado === "en-progreso"
                              ? "brutalist-border brutalist-shadow"
                              : "brutalist-border brutalist-shadow-sm",
                          nodo.estado !== "bloqueado"
                            ? "hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0_#0A0A0A]"
                            : "",
                        ].join(" ")}
                        style={nodo.opcional ? { borderStyle: "dashed", borderWidth: "2px" } : {}}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <BadgeEstado estado={nodo.estado} />
                            {nodo.opcional && (
                              <span className="brutalist-border-2 bg-secondary px-2 py-0.5 font-mono text-xs uppercase tracking-wide text-muted-foreground">
                                OPCIONAL
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-xs text-muted-foreground">
                            {nodo.orden}/{view.length}
                          </span>
                        </div>

                        <h3 className="mt-3 font-serif text-xl font-medium leading-tight">
                          {nodo.titulo}
                        </h3>
                        <p className="mt-1.5 font-sans text-sm leading-relaxed text-muted-foreground">
                          {nodo.desc}
                        </p>

                        <p className="mt-3 font-mono text-xs text-muted-foreground">
                          {nodo.meta}
                        </p>

                        <div className="mt-4">
                          <BotonAccion estado={nodo.estado} id={nodo.id} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Right: Sidebar */}
            <aside className="space-y-0">

              {/* Ruta activa selector */}
              <div className="brutalist-border bg-background p-5">
                <h3 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider">
                  RUTA ACTIVA
                </h3>
                <div className="flex flex-col gap-0">
                  {catalog.map((p, i) => (
                    <button
                      key={p.id}
                      onClick={() => setActiveId(p.id)}
                      className={[
                        "brutalist-border-2 py-2.5 px-3 font-sans text-sm font-semibold text-left transition-colors",
                        i !== 0 ? "-mt-[2px]" : "",
                        activeId === p.id
                          ? "bg-accent text-accent-foreground"
                          : "bg-background text-foreground hover:bg-secondary",
                      ].join(" ")}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progreso */}
              <div className="brutalist-border -mt-[3px] bg-background p-5">
                <h3 className="mb-4 font-mono text-xs font-bold uppercase tracking-wider">
                  TU PROGRESO
                </h3>
                <div className="grid grid-cols-2 gap-[2px]">
                  <ProgressStat label="Nodos completados" value={`${progress.done}/${progress.total}`} accent />
                  <ProgressStat label="Porcentaje" value={`${progress.pct}%`} />
                  <ProgressStat label="Disponibles" value={String(view.filter(v => v.estado === "disponible" || v.estado === "en-progreso").length)} />
                  <ProgressStat label="Bloqueados" value={String(view.filter(v => v.estado === "bloqueado").length)} />
                </div>
              </div>

              {/* Mini list */}
              <div className="brutalist-border -mt-[3px] bg-secondary p-5">
                <h3 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider">
                  NODOS DE ESTA RUTA
                </h3>
                <div className="space-y-1.5">
                  {view.map((nodo) => (
                    <Link
                      key={nodo.id}
                      href={`/nodo/${nodo.id}`}
                      className="flex items-center gap-2 hover:opacity-80"
                    >
                      <span
                        className={[
                          "brutalist-border-2 flex h-5 w-5 shrink-0 items-center justify-center font-mono text-[10px] font-bold",
                          nodo.estado === "completado"
                            ? "bg-accent text-accent-foreground"
                            : nodo.estado === "en-progreso"
                              ? "bg-foreground text-background"
                              : "bg-background text-muted-foreground",
                        ].join(" ")}
                      >
                        {nodo.estado === "completado" ? "✓" : nodo.orden}
                      </span>
                      <span
                        className={[
                          "font-sans text-xs truncate",
                          nodo.estado === "bloqueado" ? "text-muted-foreground" : "text-foreground font-semibold",
                        ].join(" ")}
                      >
                        {nodo.titulo}
                      </span>
                      {nodo.opcional && (
                        <span className="ml-auto font-mono text-[10px] text-muted-foreground">opt.</span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>

            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}

function ProgressStat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={["brutalist-border-2 p-4 text-center", accent ? "bg-accent" : "bg-secondary"].join(" ")}>
      <div className={["font-mono text-2xl font-bold leading-none", accent ? "text-accent-foreground" : ""].join(" ")}>
        {value}
      </div>
      <div className={["mt-1.5 font-sans text-xs leading-tight", accent ? "text-accent-foreground" : "text-muted-foreground"].join(" ")}>
        {label}
      </div>
    </div>
  )
}

function CirculoOrden({ orden, estado }: { orden: number; estado: Estado }) {
  const completado  = estado === "completado"
  const enProgreso  = estado === "en-progreso"

  return (
    <div
      className={[
        "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center font-mono text-sm font-bold brutalist-border",
        completado ? "bg-accent text-accent-foreground" : "bg-foreground text-background",
        enProgreso ? "ring-2 ring-offset-1 ring-accent" : "",
      ].join(" ")}
    >
      {completado ? "✓" : orden}
    </div>
  )
}

function BadgeEstado({ estado }: { estado: Estado }) {
  if (estado === "completado")
    return (
      <span className="bg-foreground px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wide text-background">
        ✓ COMPLETADO
      </span>
    )
  if (estado === "en-progreso")
    return (
      <span className="bg-accent px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wide text-accent-foreground">
        SIGUIENTE
      </span>
    )
  if (estado === "disponible")
    return (
      <span className="brutalist-border-2 px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wide">
        DISPONIBLE
      </span>
    )
  return (
    <span className="brutalist-border-2 bg-secondary px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wide text-muted-foreground">
      BLOQUEADO
    </span>
  )
}

function BotonAccion({ estado, id }: { estado: Estado; id: string }) {
  if (estado === "bloqueado")
    return (
      <button
        disabled
        className="brutalist-border-2 w-full cursor-not-allowed bg-secondary py-2 font-sans text-sm font-semibold text-muted-foreground opacity-50"
      >
        Requiere prereq
      </button>
    )
  if (estado === "en-progreso")
    return (
      <a
        href={`/nodo/${id}`}
        className="brutalist-border block w-full bg-accent py-2 text-center font-sans text-sm font-bold transition-opacity hover:opacity-90"
      >
        Empezar →
      </a>
    )
  if (estado === "completado")
    return (
      <a
        href={`/nodo/${id}`}
        className="brutalist-border block w-full bg-secondary py-2 text-center font-sans text-sm font-semibold transition-colors hover:bg-background"
      >
        Repasar nodo →
      </a>
    )
  return (
    <a
      href={`/nodo/${id}`}
      className="brutalist-border block w-full bg-background py-2 text-center font-sans text-sm font-semibold transition-colors hover:bg-secondary"
    >
      Ver nodo →
    </a>
  )
}
