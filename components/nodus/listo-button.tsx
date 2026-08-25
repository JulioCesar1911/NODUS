"use client"

import { useProgress } from "@/hooks/use-progress"

interface Props {
  nodeId: string
}

export function ListoButton({ nodeId }: Props) {
  const { isDone, toggle } = useProgress()
  const done = isDone(nodeId)

  return (
    <button
      onClick={() => toggle(nodeId)}
      className={[
        "w-full brutalist-border py-3 font-sans text-sm font-bold uppercase tracking-wide transition-all cursor-pointer",
        done
          ? "bg-foreground text-background hover:opacity-80"
          : "brutalist-shadow bg-accent text-accent-foreground hover:opacity-90",
      ].join(" ")}
    >
      {done ? "✓ Marcado como LISTO — desmarcar" : "Marcar como LISTO"}
    </button>
  )
}
