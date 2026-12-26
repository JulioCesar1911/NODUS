import type { NodeDatum } from "./data"

export interface NodeRow {
  id: string
  label: string
  description: string
  school: string
  ring: number
  angle: number
  difficulty: number | null
  careers: string[] | null
}

export interface EdgeRow {
  from_node: string
  to_node: string
}

export function mapNodes(nodes: NodeRow[], edges: EdgeRow[]): NodeDatum[] {
  const prereqMap = new Map<string, string[]>()
  edges.forEach((edge) => {
    if (!prereqMap.has(edge.to_node)) {
      prereqMap.set(edge.to_node, [])
    }
    prereqMap.get(edge.to_node)!.push(edge.from_node)
  })

  return nodes.map((n) => ({
    id: n.id,
    label: n.label,
    desc: n.description,
    school: n.school,
    ring: n.ring,
    angle: n.angle,
    diff: n.difficulty || 0,
    prereqs: prereqMap.get(n.id) || [],
    careers: n.careers || [],
  }))
}
