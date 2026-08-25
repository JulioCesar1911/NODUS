import { createClient } from "@supabase/supabase-js"
import { nodeData } from "../lib/graph-data"

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY

if (!url || !key) {
  console.error("SUPABASE_URL and SUPABASE_SECRET_KEY are required")
  process.exit(1)
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
})

async function run() {
  let ok = 0
  let fail = 0
  for (const node of nodeData) {
    if (node.id === "center") continue
    const { error } = await supabase
      .from("nodes")
      .update({ careers: node.careers ?? [] })
      .eq("id", node.id)
    if (error) {
      console.error(`✗ ${node.id}: ${error.message}`)
      fail++
    } else {
      ok++
    }
  }
  console.log(`Done. ${ok} updated, ${fail} failed.`)
}

run()
