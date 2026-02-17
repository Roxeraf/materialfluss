import React, { useState, useCallback, useRef, useMemo } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  MarkerType,
  type Node,
  type Edge,
  type Connection,
  type OnConnect,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { nodeTypes } from './nodes';
import { edgeTypes } from './edges';
import { initialNodes, initialEdges, initialRoutes } from './initialData';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ImportDialog } from './components/ImportDialog';
import type { NodeData, EdgeData, MaterialNodeType, RouteConfig, RouteType } from './types';
import { DEFAULT_NODE_DATA, ROUTE_COLORS } from './types';

let _id = 300;
const nextId = () => `n${++_id}`;
let _rid = 10;
const nextRid = () => `r-${++_rid}`;

// ── Inner canvas ──────────────────────────────────────────────────────────────
function FlowCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView, toObject } = useReactFlow();

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes as Node[]);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges as Edge[]);
  const [routes, setRoutes] = useState<RouteConfig[]>(initialRoutes);
  const [activeRouteId, setActiveRouteId] = useState<string | null>('r-pick-a');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showImport, setShowImport] = useState(false);

  // Derive current selection from state (always fresh data)
  const selectedNode = useMemo(
    () => (selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) ?? null : null),
    [selectedNodeId, nodes]
  );
  const selectedEdge = useMemo(
    () => (selectedEdgeId ? edges.find((e) => e.id === selectedEdgeId) ?? null : null),
    [selectedEdgeId, edges]
  );

  // ── Connect ──────────────────────────────────────────────────────────────────
  const onConnect: OnConnect = useCallback(
    (params: Connection) => {
      const activeRoute = routes.find((r) => r.id === activeRouteId);
      if (activeRoute) {
        // Route-aware connection
        const color = ROUTE_COLORS[activeRoute.type];
        // Get next sequence for this route
        const existingSeq = edges
          .filter((e) => (e.data as EdgeData)?.routeId === activeRouteId)
          .map((e) => (e.data as EdgeData)?.sequence as number)
          .filter(Boolean);
        const nextSeq = existingSeq.length > 0 ? Math.max(...existingSeq) + 1 : 1;

        setEdges((eds) =>
          addEdge(
            {
              ...params,
              type: 'route',
              markerEnd: { type: MarkerType.ArrowClosed, color },
              data: {
                routeId: activeRouteId,
                routeType: activeRoute.type,
                sequence: nextSeq,
              } as EdgeData,
            },
            eds
          )
        );
      } else {
        // Generic flow connection
        setEdges((eds) =>
          addEdge(
            {
              ...params,
              type: 'flow',
              markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
              data: { unit: 'Stk/h' } as EdgeData,
            },
            eds
          )
        );
      }
    },
    [setEdges, routes, activeRouteId, edges]
  );

  // ── Drag & Drop ──────────────────────────────────────────────────────────────
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow') as MaterialNodeType;
      if (!type) return;
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });

      const isZone = type === 'zone';
      const newNode: Node = {
        id: nextId(),
        type,
        position,
        ...(isZone ? { zIndex: -1, style: { width: 280, height: 180 } } : {}),
        data: { ...DEFAULT_NODE_DATA[type] },
      };
      setNodes((nds) => nds.concat(newNode));
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
    },
    [screenToFlowPosition, setNodes]
  );

  // ── Selection ────────────────────────────────────────────────────────────────
  const onNodeClick = useCallback((_e: React.MouseEvent, node: { id: string }) => {
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
  }, []);

  const onEdgeClick = useCallback((_e: React.MouseEvent, edge: { id: string }) => {
    setSelectedEdgeId(edge.id);
    setSelectedNodeId(null);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  // ── Updates ──────────────────────────────────────────────────────────────────
  const handleUpdateNode = useCallback(
    (id: string, data: Partial<NodeData>) => {
      setNodes((nds) => nds.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...data } } : n)));
    },
    [setNodes]
  );

  const handleUpdateEdge = useCallback(
    (id: string, data: Partial<EdgeData>) => {
      setEdges((eds) =>
        eds.map((e) => {
          if (e.id !== id) return e;
          const newData = { ...e.data, ...data };
          // Update edge color when routeType changes
          if (data.routeType) {
            const color = ROUTE_COLORS[data.routeType as RouteType];
            return { ...e, data: newData, markerEnd: { type: MarkerType.ArrowClosed, color } };
          }
          return { ...e, data: newData };
        })
      );
    },
    [setEdges]
  );

  const handleDeleteNode = useCallback(
    (id: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
      setSelectedNodeId(null);
    },
    [setNodes, setEdges]
  );

  const handleDeleteEdge = useCallback(
    (id: string) => {
      setEdges((eds) => eds.filter((e) => e.id !== id));
      setSelectedEdgeId(null);
    },
    [setEdges]
  );

  // ── Route management ─────────────────────────────────────────────────────────
  const handleAddRoute = useCallback((name: string, type: RouteType) => {
    const newRoute: RouteConfig = { id: nextRid(), name, type, visible: true };
    setRoutes((rs) => [...rs, newRoute]);
    setActiveRouteId(newRoute.id);
  }, []);

  const handleDeleteRoute = useCallback(
    (id: string) => {
      if (!window.confirm('Route und alle zugehörigen Verbindungen löschen?')) return;
      setRoutes((rs) => rs.filter((r) => r.id !== id));
      setEdges((eds) => eds.filter((e) => (e.data as EdgeData)?.routeId !== id));
      if (activeRouteId === id) setActiveRouteId(null);
    },
    [setEdges, activeRouteId]
  );

  const handleToggleRouteVisible = useCallback((id: string) => {
    setRoutes((rs) => rs.map((r) => (r.id === id ? { ...r, visible: !r.visible } : r)));
  }, []);

  // ── Import Stammdaten ─────────────────────────────────────────────────────────
  const handleImportNodes = useCallback(
    (importedNodes: Node<NodeData>[]) => {
      setNodes((nds) => [...nds, ...(importedNodes as Node[])]);
      setTimeout(() => fitView({ padding: 0.08, duration: 500 }), 80);
    },
    [setNodes, fitView]
  );

  // ── Toolbar actions ───────────────────────────────────────────────────────────
  const handleClear = useCallback(() => {
    setNodes([]); setEdges([]);
    setSelectedNodeId(null); setSelectedEdgeId(null);
  }, [setNodes, setEdges]);

  const handleSave = useCallback(() => {
    const data = { ...toObject(), routes };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lager-layout-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [toObject, routes]);

  const handleLoad = useCallback(
    (data: { nodes: Node[]; edges: Edge[]; routes?: RouteConfig[] }) => {
      setNodes(data.nodes);
      setEdges(data.edges);
      if (data.routes) setRoutes(data.routes);
      setSelectedNodeId(null); setSelectedEdgeId(null);
      setTimeout(() => fitView({ padding: 0.1, duration: 400 }), 60);
    },
    [setNodes, setEdges, fitView]
  );

  const handleExport = useCallback(async () => {
    if (!wrapperRef.current) return;
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(wrapperRef.current, {
        backgroundColor: '#f8fafc',
        filter: (node) => {
          const el = node as Element;
          if (el.classList?.contains('react-flow__minimap')) return false;
          if (el.classList?.contains('react-flow__controls')) return false;
          if (el.classList?.contains('react-flow__attribution')) return false;
          return true;
        },
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `lager-layout-${new Date().toISOString().slice(0, 10)}.png`;
      a.click();
    } catch (err) {
      console.error(err);
      alert('PNG-Export fehlgeschlagen');
    }
  }, []);

  // ── Filter invisible route edges ─────────────────────────────────────────────
  const visibleEdges = useMemo(() => {
    const hiddenRouteIds = new Set(routes.filter((r) => !r.visible).map((r) => r.id));
    if (hiddenRouteIds.size === 0) return edges;
    return edges.map((e) => {
      const routeId = (e.data as EdgeData)?.routeId;
      if (routeId && hiddenRouteIds.has(routeId)) {
        return { ...e, hidden: true };
      }
      return { ...e, hidden: false };
    });
  }, [edges, routes]);

  // ── MiniMap color ─────────────────────────────────────────────────────────────
  const miniMapColor = useCallback((node: Node) => {
    const map: Record<string, string> = {
      zone: '#3b82f640', lagerplatz: '#0ea5e9', tor: '#64748b',
      quelle: '#10b981', senke: '#f43f5e', station: '#3b82f6',
      lager: '#f97316', puffer: '#f59e0b', prozess: '#8b5cf6',
      gateway: '#06b6d4', transport: '#64748b',
    };
    return map[node.type ?? ''] ?? '#94a3b8';
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Sidebar
        routes={routes}
        activeRouteId={activeRouteId}
        onSetActiveRoute={(id) => setActiveRouteId(id)}
        onAddRoute={handleAddRoute}
        onDeleteRoute={handleDeleteRoute}
        onToggleRouteVisible={handleToggleRouteVisible}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Toolbar
          nodes={nodes}
          edges={edges}
          routes={routes}
          activeRouteId={activeRouteId}
          onClear={handleClear}
          onSave={handleSave}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onLoad={handleLoad as any}
          onFitView={() => fitView({ padding: 0.1, duration: 400 })}
          onExport={handleExport}
          onToggleGrid={() => setShowGrid((v) => !v)}
          showGrid={showGrid}
          onOpenImport={() => setShowImport(true)}
        />

        <div ref={wrapperRef} style={{ flex: 1, minHeight: 0 }}>
          <ReactFlow
            nodes={nodes}
            edges={visibleEdges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onNodeClick={onNodeClick as any}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onEdgeClick={onEdgeClick as any}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            deleteKeyCode="Delete"
            fitView
            fitViewOptions={{ padding: 0.1 }}
            defaultEdgeOptions={{
              type: 'flow',
              markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
            }}
            style={{ background: '#f1f5f9' }}
          >
            {showGrid && (
              <Background
                variant={BackgroundVariant.Lines}
                gap={40}
                size={1}
                color="#e2e8f0"
              />
            )}
            <Controls style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: 8,
              border: '1px solid #e2e8f0', overflow: 'hidden' }} />
            <MiniMap
              nodeColor={miniMapColor}
              maskColor="rgba(241,245,249,0.8)"
              style={{ border: '1px solid #e2e8f0', borderRadius: 8,
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden' }}
            />
          </ReactFlow>
        </div>
      </div>

      {(selectedNode || selectedEdge) && (
        <PropertiesPanel
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          routes={routes}
          onUpdateNode={handleUpdateNode}
          onUpdateEdge={handleUpdateEdge}
          onDeleteNode={handleDeleteNode}
          onDeleteEdge={handleDeleteEdge}
          onClose={() => { setSelectedNodeId(null); setSelectedEdgeId(null); }}
        />
      )}

      {showImport && (
        <ImportDialog
          onClose={() => setShowImport(false)}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onImport={handleImportNodes as any}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowCanvas />
    </ReactFlowProvider>
  );
}
