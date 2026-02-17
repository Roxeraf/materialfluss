import React, { useRef, useState } from 'react';
import { Download, Upload, Trash2, Maximize2, Image, LayoutGrid, Database } from 'lucide-react';
import type { Node, Edge } from '@xyflow/react';
import type { RouteConfig, RouteType } from '../types';
import { ROUTE_COLORS, ROUTE_LABELS } from '../types';

interface ToolbarProps {
  nodes: Node[];
  edges: Edge[];
  routes: RouteConfig[];
  activeRouteId: string | null;
  onClear: () => void;
  onSave: () => void;
  onLoad: (data: { nodes: Node[]; edges: Edge[] }) => void;
  onFitView: () => void;
  onExport: () => void;
  onToggleGrid: () => void;
  showGrid: boolean;
  onOpenImport: () => void;
}

const Btn = ({
  onClick, title, danger, active, children,
}: {
  onClick: () => void; title?: string; danger?: boolean; active?: boolean; children: React.ReactNode;
}) => {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick} title={title}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 5, padding: '5px 11px',
        borderRadius: 6,
        border: `1px solid ${danger ? '#fee2e2' : active ? '#bfdbfe' : '#e2e8f0'}`,
        background: danger ? (hov ? '#fff1f2' : 'white') : active ? '#eff6ff' : (hov ? '#f8fafc' : 'white'),
        color: danger ? '#ef4444' : active ? '#2563eb' : '#475569',
        fontSize: 12, fontWeight: 500, cursor: 'pointer',
        transition: 'all 0.12s', fontFamily: 'Inter, system-ui, sans-serif', flexShrink: 0,
      }}
    >
      {children}
    </button>
  );
};

const Divider = () => (
  <div style={{ width: 1, height: 22, background: '#e2e8f0', flexShrink: 0 }} />
);

export const Toolbar = ({
  nodes, edges, routes, activeRouteId,
  onClear, onSave, onLoad, onFitView, onExport, onToggleGrid, showGrid, onOpenImport,
}: ToolbarProps) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.nodes && data.edges) onLoad(data);
        else alert('Ungültiges Format – erwartet { nodes, edges }');
      } catch { alert('Ungültige JSON-Datei'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Active route info
  const activeRoute = routes.find(r => r.id === activeRouteId);
  const routeColor = activeRoute ? ROUTE_COLORS[activeRoute.type as RouteType] : null;

  return (
    <div style={{
      height: 46, background: 'white', borderBottom: '1px solid #e2e8f0',
      display: 'flex', alignItems: 'center', padding: '0 14px', gap: 6,
      flexShrink: 0, fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 7, marginRight: 4 }}>
        {[
          { label: 'Knoten',  val: nodes.length },
          { label: 'Kanten',  val: edges.length },
          { label: 'Routen',  val: routes.length },
        ].map((s) => (
          <span key={s.label} style={{
            fontSize: 11, fontWeight: 500, color: '#64748b',
            background: '#f1f5f9', padding: '2px 8px', borderRadius: 20,
            border: '1px solid #e2e8f0',
          }}>
            <strong style={{ color: '#334155' }}>{s.val}</strong> {s.label}
          </span>
        ))}
      </div>

      <Divider />

      {/* Active route badge */}
      {activeRoute && routeColor && (
        <>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px',
            background: `${routeColor}12`, border: `1px solid ${routeColor}40`,
            borderRadius: 6, flexShrink: 0,
          }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: routeColor }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: routeColor, whiteSpace: 'nowrap' }}>
              {activeRoute.name}
            </span>
            <span style={{ fontSize: 10, color: routeColor, opacity: 0.7 }}>aktiv</span>
          </div>
          <Divider />
        </>
      )}

      <Btn onClick={onFitView} title="Alles sichtbar"><Maximize2 size={13} />Ansicht</Btn>
      <Btn onClick={onToggleGrid} title="Raster" active={showGrid}><LayoutGrid size={13} />Raster</Btn>

      <Divider />

      <Btn onClick={onOpenImport} title="Stammdaten importieren">
        <Database size={13} />Stammdaten
      </Btn>

      <Divider />

      <Btn onClick={onSave} title="Als JSON speichern"><Download size={13} />Speichern</Btn>
      <Btn onClick={() => fileRef.current?.click()} title="JSON laden"><Upload size={13} />Laden</Btn>
      <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleFileChange} />
      <Btn onClick={onExport} title="PNG exportieren"><Image size={13} />PNG</Btn>

      <div style={{ flex: 1 }} />

      <Btn danger onClick={() => { if (nodes.length === 0 || window.confirm('Alles löschen?')) onClear(); }}
        title="Zeichenfläche leeren">
        <Trash2 size={13} />Leeren
      </Btn>
    </div>
  );
};
