import dagre from '@dagrejs/dagre'

export const NODE_WIDTH = 270
const HEADER_HEIGHT = 40
const ROW_HEIGHT = 30

// Turns the backend schema into React Flow nodes and edges.
export function buildGraph(tables) {
  const names = new Set(tables.map((t) => t.name))
  const edges = []

  for (const table of tables) {
    for (const column of table.columns) {
      if (!column.references) continue
      const [parent, parentColumn] = column.references.split('.')
      if (!names.has(parent)) continue
      edges.push({
        id: `${table.name}.${column.name}`,
        source: parent,
        sourceHandle: `out-${parentColumn}`,
        target: table.name,
        targetHandle: `in-${column.name}`,
      })
    }
  }

  // dagre places the tables from left to right so they don't overlap.
  const graph = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}))
  graph.setGraph({ rankdir: 'LR', nodesep: 50, ranksep: 110 })
  const height = (table) => HEADER_HEIGHT + table.columns.length * ROW_HEIGHT
  tables.forEach((t) => graph.setNode(t.name, { width: NODE_WIDTH, height: height(t) }))
  edges.forEach((e) => graph.setEdge(e.source, e.target))
  dagre.layout(graph)

  const nodes = tables.map((table) => {
    const { x, y } = graph.node(table.name)
    return {
      id: table.name,
      type: 'table',
      position: { x: x - NODE_WIDTH / 2, y: y - height(table) / 2 },
      data: table,
    }
  })

  return { nodes, edges }
}
