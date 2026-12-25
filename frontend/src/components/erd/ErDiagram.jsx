import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  getViewportForBounds,
  useNodesState,
  useReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { toPng } from 'html-to-image'
import { useMemo, useState } from 'react'
import useIsDark from '../../hooks/useIsDark'
import { buildGraph } from './buildGraph'
import TableNode from './TableNode'

const nodeTypes = { table: TableNode }

function Diagram({ tables }) {
  const graph = useMemo(() => buildGraph(tables), [tables])
  const [nodes, , onNodesChange] = useNodesState(graph.nodes)
  const [hovered, setHovered] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const { fitView, getNodes, getNodesBounds } = useReactFlow()
  const dark = useIsDark()

  // Which tables should stand out? null means "all of them".
  const query = search.trim().toLowerCase()
  let focus = null
  if (hovered) {
    focus = new Set([hovered])
    graph.edges.forEach((e) => {
      if (e.source === hovered) focus.add(e.target)
      if (e.target === hovered) focus.add(e.source)
    })
  } else if (query) {
    const matches = tables.filter(
      (t) => t.name.toLowerCase().includes(query) || t.columns.some((c) => c.name.toLowerCase().includes(query)),
    )
    focus = new Set(matches.map((t) => t.name))
  }

  const shownNodes = nodes.map((n) => ({
    ...n,
    style: { opacity: !focus || focus.has(n.id) ? 1 : 0.25 },
  }))

  const shownEdges = graph.edges.map((e) => {
    const active = hovered && (e.source === hovered || e.target === hovered)
    const color = active ? '#f59e0b' : dark ? '#64748b' : '#94a3b8'
    return {
      ...e,
      type: 'smoothstep',
      animated: Boolean(active),
      style: { stroke: color, strokeWidth: active ? 2.5 : 1.5, opacity: hovered && !active ? 0.15 : 1 },
      markerEnd: { type: MarkerType.ArrowClosed, color },
    }
  })

  function zoomToSearch(event) {
    event.preventDefault()
    if (focus?.size) fitView({ nodes: [...focus].map((id) => ({ id })), duration: 500, maxZoom: 1.2 })
  }

  async function download() {
    setError('')
    const bounds = getNodesBounds(getNodes())
    const width = Math.ceil(bounds.width) + 100
    const height = Math.ceil(bounds.height) + 100
    const view = getViewportForBounds(bounds, width, height, 0.5, 2, 0.04)
    try {
      const url = await toPng(document.querySelector('.react-flow__viewport'), {
        backgroundColor: dark ? '#020617' : '#ffffff',
        width,
        height,
        style: {
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
        },
      })
      const link = document.createElement('a')
      link.download = 'er-diagram.png'
      link.href = url
      link.click()
    } catch {
      setError('Could not create the image.')
    }
  }

  const button = 'rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <form onSubmit={zoomToSearch}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search table or column"
            aria-label="Search table or column"
            className="rounded-lg border border-slate-300 bg-transparent px-3 py-1.5 text-sm dark:border-slate-700"
          />
        </form>
        <button type="button" onClick={() => fitView({ duration: 500 })} className={button}>
          Fit to screen
        </button>
        <button type="button" onClick={download} className={button}>
          Download image
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>

      <div className="h-[calc(100vh-250px)] min-h-[480px] overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <ReactFlow
          nodes={shownNodes}
          edges={shownEdges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onNodeMouseEnter={(_, node) => setHovered(node.id)}
          onNodeMouseLeave={() => setHovered(null)}
          nodesConnectable={false}
          deleteKeyCode={null}
          forceColorMode={dark ? 'dark' : 'light'}
          minZoom={0.2}
          fitView
          fitViewOptions={{ padding: 0.15 }}
        >
          <Background />
          <Controls showInteractive={false} />
          <MiniMap pannable zoomable style={{ width: 130, height: 90 }} />
        </ReactFlow>
      </div>
    </>
  )
}

export default function ErDiagram({ tables }) {
  return (
    <ReactFlowProvider>
      <Diagram tables={tables} />
    </ReactFlowProvider>
  )
}
