'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/db/supabase-client'
import { toast } from 'sonner'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  applyNodeChanges, applyEdgeChanges,
  OnNodesChange,
  OnEdgesChange,
  NodeChange,
  EdgeChange,
  Node,
  Edge,
  Connection,
  addEdge
} from 'reactflow'
import 'reactflow/dist/style.css'

export function KnowledgeGraph() {
  const supabase = createClient()
  const [nodes, setNodes] = useState<Node[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchGraph() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: nodesData, error: nodesError } = await supabase
          .from('knowledge_nodes')
          .select('*')
          .eq('user_id', user.id)

        if (nodesError) throw nodesError

        const edgesResult = await supabase
          .from('knowledge_edges')
          .select('*')
          .in('from_node', nodesData?.map(n => n.id) || [])

        if (edgesResult.error) throw edgesResult.error

        const mappedNodes: Node[] = nodesData?.map((node) => ({
          id: node.id,
          data: { label: node.label },
          position: {
            x: Math.random() * 800,
            y: Math.random() * 600
          },
          style: {
            backgroundColor: node.status === 'mastered' ? '#8b5cf6' : (node.status === 'struggling' ? '#ef4444' : '#bfdbfe'),
            color: node.status === 'mastered' ? '#fff' : '#1e3a8a',
            borderRadius: '8px',
            padding: '10px'
          }
        })) || []

        const mappedEdges: Edge[] = edgesResult.data?.map(edge => ({
          id: edge.id,
          source: edge.from_node,
          target: edge.to_node,
          label: edge.relation_type,
          animated: edge.strength > 0.8,
        })) || []

        setNodes(mappedNodes)
        setEdges(mappedEdges)
      } catch (err: any) {
        console.error('Error fetching graph:', err)
        toast.error('Failed to load knowledge graph')
      } finally {
        setIsLoading(false)
      }
    }

    fetchGraph()
  }, [])

  const onNodesChange: OnNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  if (isLoading) {
    return <div className="h-150 w-full flex items-center justify-center">Loading Knowledge Graph...</div>
  }

  return (
    <div className="h-150 w-full border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-950">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      >
        <Background color="#ccc" gap={20} />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  )
}
