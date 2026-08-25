import { Navigation } from "@/components/nodus/navigation"
import { GraphWithFilters } from "@/components/nodus/graph-with-filters"

export default function GrafoPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="px-6 py-10">
        <div className="mx-auto max-w-7xl">
          <GraphWithFilters compact={false} />
        </div>
      </main>
    </div>
  )
}
