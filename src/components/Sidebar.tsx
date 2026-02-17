import React, { useState } from 'react';
import {
  Package, PackageCheck, Settings2, Warehouse, Layers, Activity,
  GitBranch, Truck, MapPin, Grid3x3, DoorOpen, Plus, Trash2, Eye, EyeOff,
} from 'lucide-react';
import type { MaterialNodeType, RouteConfig, RouteType } from '../types';
import { ROUTE_COLORS, ROUTE_LABELS } from '../types';

// ─── Palette config ───────────────────────────────────────────────────────────
interface PaletteItem {
  type: MaterialNodeType;
  label: string;
  description: string;
  color: string;
  icon: React.ReactNode;
}

const LAGER_PALETTE: PaletteItem[] = [
  { type: 'zone',       label: 'Lagerzone',   description: 'Zonenbereich (resizable)',  color: '#3b82f6', icon: <Grid3x3 size={15} /> },
  { type: 'lagerplatz', label: 'Lagerplatz',  description: 'Einzel-Stellplatz',         color: '#0ea5e9', icon: <MapPin size={15} /> },
  { type: 'tor',        label: 'Tor / Rampe', description: 'Laderampe / Gate',          color: '#64748b', icon: <DoorOpen size={15} /> },
];

const FLOW_PALETTE: PaletteItem[] = [
  { type: 'quelle',    label: 'Quelle',    description: 'Materialursprung',     color: '#10b981', icon: <Package size={15} /> },
  { type: 'senke',     label: 'Senke',     description: 'Materialziel',         color: '#f43f5e', icon: <PackageCheck size={15} /> },
  { type: 'station',   label: 'Station',   description: 'Arbeitsstation',       color: '#3b82f6', icon: <Settings2 size={15} /> },
  { type: 'lager',     label: 'Lager',     description: 'Supermarkt / Lager',   color: '#f97316', icon: <Warehouse size={15} /> },
  { type: 'puffer',    label: 'Puffer',    description: 'WIP / Zwischenpuffer', color: '#f59e0b', icon: <Layers size={15} /> },
  { type: 'prozess',   label: 'Prozess',   description: 'BPMN-Prozessschritt',  color: '#8b5cf6', icon: <Activity size={15} /> },
  { type: 'gateway',   label: 'Gateway',   description: 'Entscheidung / Weiche',color: '#06b6d4', icon: <GitBranch size={15} /> },
  { type: 'transport', label: 'Transport', description: 'AGV / Fahrzeug',       color: '#64748b', icon: <Truck size={15} /> },
];

const ROUTE_TYPES: { type: RouteType; label: string }[] = [
  { type: 'kommissionierung', label: 'Kommissionierung' },
  { type: 'nachschub',        label: 'Nachschub' },
  { type: 'einlagerung',      label: 'Einlagerung' },
  { type: 'auslagerung',      label: 'Auslagerung' },
  { type: 'agv',              label: 'AGV-Route' },
  { type: 'inventur',         label: 'Inventur' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────
const PaletteRow = ({
  item,
  hovered,
  onHover,
  onDrag,
}: {
  item: PaletteItem;
  hovered: boolean;
  onHover: (t: MaterialNodeType | null) => void;
  onDrag: (e: React.DragEvent, t: MaterialNodeType) => void;
}) => (
  <div
    draggable
    onDragStart={(e) => onDrag(e, item.type)}
    onMouseEnter={() => onHover(item.type)}
    onMouseLeave={() => onHover(null)}
    style={{
      display: 'flex', alignItems: 'center', gap: 9,
      padding: '7px 8px', borderRadius: 7,
      background: hovered ? '#f1f5f9' : '#f8fafc',
      border: `1px solid ${hovered ? '#e2e8f0' : '#f1f5f9'}`,
      cursor: 'grab', userSelect: 'none',
      transition: 'all 0.1s ease',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}
  >
    <div style={{
      width: 30, height: 30, borderRadius: 6,
      background: `${item.color}18`, border: `1.5px solid ${item.color}35`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: item.color, flexShrink: 0,
    }}>
      {item.icon}
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b', lineHeight: 1.3 }}>{item.label}</div>
      <div style={{ fontSize: 9.5, color: '#94a3b8', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {item.description}
      </div>
    </div>
  </div>
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.1em',
    textTransform: 'uppercase', marginBottom: 6, marginTop: 10, paddingLeft: 2,
    fontFamily: 'Inter, system-ui, sans-serif' }}>
    {children}
  </div>
);

// ─── Main Sidebar ─────────────────────────────────────────────────────────────
interface SidebarProps {
  routes: RouteConfig[];
  activeRouteId: string | null;
  onSetActiveRoute: (id: string | null) => void;
  onAddRoute: (name: string, type: RouteType) => void;
  onDeleteRoute: (id: string) => void;
  onToggleRouteVisible: (id: string) => void;
}

type Tab = 'lager' | 'fluss' | 'routen';

export const Sidebar = ({
  routes,
  activeRouteId,
  onSetActiveRoute,
  onAddRoute,
  onDeleteRoute,
  onToggleRouteVisible,
}: SidebarProps) => {
  const [tab, setTab] = useState<Tab>('lager');
  const [hovered, setHovered] = useState<MaterialNodeType | null>(null);
  const [newRouteName, setNewRouteName] = useState('');
  const [newRouteType, setNewRouteType] = useState<RouteType>('kommissionierung');
  const [showNewRoute, setShowNewRoute] = useState(false);

  const onDragStart = (e: React.DragEvent, type: MaterialNodeType) => {
    e.dataTransfer.setData('application/reactflow', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleAddRoute = () => {
    if (!newRouteName.trim()) return;
    onAddRoute(newRouteName.trim(), newRouteType);
    setNewRouteName('');
    setShowNewRoute(false);
  };

  const tabBtnStyle = (active: boolean): React.CSSProperties => ({
    flex: 1, padding: '7px 4px', fontSize: 11, fontWeight: active ? 700 : 500,
    color: active ? '#1e293b' : '#64748b',
    background: active ? 'white' : 'transparent',
    border: 'none', borderBottom: `2px solid ${active ? '#3b82f6' : 'transparent'}`,
    cursor: 'pointer', fontFamily: 'Inter, system-ui, sans-serif',
    transition: 'all 0.12s',
  });

  return (
    <div style={{
      width: 220, background: 'white', borderRight: '1px solid #e2e8f0',
      display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0,
    }}>
      {/* ── Logo ── */}
      <div style={{
        padding: '13px 14px',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{
            width: 30, height: 30,
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>⬡</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'white', lineHeight: 1.2, fontFamily: 'Inter, system-ui, sans-serif' }}>
              Materialfluss
            </div>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>Warehouse Designer</div>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{
        display: 'flex', borderBottom: '1px solid #e2e8f0',
        background: '#f8fafc', flexShrink: 0,
      }}>
        <button style={tabBtnStyle(tab === 'lager')}  onClick={() => setTab('lager')}>Lager</button>
        <button style={tabBtnStyle(tab === 'fluss')}  onClick={() => setTab('fluss')}>Fluss</button>
        <button style={tabBtnStyle(tab === 'routen')} onClick={() => setTab('routen')}>
          Routen {routes.length > 0 && (
            <span style={{
              background: activeRouteId ? '#3b82f6' : '#94a3b8',
              color: 'white', borderRadius: 10, padding: '0 5px', fontSize: 9, marginLeft: 3,
            }}>{routes.length}</span>
          )}
        </button>
      </div>

      {/* ── Tab content ── */}
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 10px 8px' }}>

        {/* ══ LAGER TAB ══ */}
        {tab === 'lager' && (
          <>
            <SectionLabel>Lagerelemente</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {LAGER_PALETTE.map((item) => (
                <PaletteRow
                  key={item.type} item={item}
                  hovered={hovered === item.type}
                  onHover={setHovered}
                  onDrag={onDragStart}
                />
              ))}
            </div>

            {/* Hint for Zone */}
            <div style={{
              marginTop: 12, padding: '8px 10px',
              background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe',
            }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: '#1d4ed8', marginBottom: 3 }}>
                💡 Lagerzone
              </div>
              <div style={{ fontSize: 10, color: '#3b82f6', lineHeight: 1.5 }}>
                Zonen sind <strong>skalierbar</strong> – nach dem Ablegen an den Ecken ziehen. Lagerplätze darauf platzieren.
              </div>
            </div>
          </>
        )}

        {/* ══ FLUSS TAB ══ */}
        {tab === 'fluss' && (
          <>
            <SectionLabel>Materialfluss</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {FLOW_PALETTE.map((item) => (
                <PaletteRow
                  key={item.type} item={item}
                  hovered={hovered === item.type}
                  onHover={setHovered}
                  onDrag={onDragStart}
                />
              ))}
            </div>
          </>
        )}

        {/* ══ ROUTEN TAB ══ */}
        {tab === 'routen' && (
          <>
            {/* Active route indicator */}
            {activeRouteId && (() => {
              const ar = routes.find(r => r.id === activeRouteId);
              if (!ar) return null;
              const color = ROUTE_COLORS[ar.type];
              return (
                <div style={{
                  margin: '0 0 10px',
                  padding: '8px 10px',
                  background: `${color}12`,
                  border: `1.5px solid ${color}40`,
                  borderRadius: 8,
                }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: color, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>
                    Aktive Route
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                    {ar.name}
                  </div>
                  <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>
                    {ROUTE_LABELS[ar.type]} · Neue Verb. werden dieser Route zugeordnet
                  </div>
                </div>
              );
            })()}

            {/* Route list */}
            <SectionLabel>Routen</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {routes.map((route) => {
                const color = ROUTE_COLORS[route.type];
                const isActive = route.id === activeRouteId;
                return (
                  <div
                    key={route.id}
                    onClick={() => onSetActiveRoute(isActive ? null : route.id)}
                    style={{
                      padding: '8px 10px', borderRadius: 8,
                      background: isActive ? `${color}12` : '#f8fafc',
                      border: `1.5px solid ${isActive ? color + '50' : '#f1f5f9'}`,
                      cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 8,
                      transition: 'all 0.12s',
                    }}
                  >
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b', lineHeight: 1.3,
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {route.name}
                      </div>
                      <div style={{ fontSize: 9.5, color: color, fontWeight: 600 }}>
                        {ROUTE_LABELS[route.type]}
                      </div>
                    </div>
                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 2 }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); onToggleRouteVisible(route.id); }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 2 }}
                        title={route.visible ? 'Route ausblenden' : 'Route einblenden'}
                      >
                        {route.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteRoute(route.id); }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f43f5e', padding: 2 }}
                        title="Route löschen"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* New route form */}
            {showNewRoute ? (
              <div style={{
                marginTop: 10, padding: 10,
                background: '#f8fafc', border: '1px solid #e2e8f0',
                borderRadius: 8,
              }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Neue Route
                </div>
                <input
                  style={{
                    width: '100%', padding: '5px 8px', borderRadius: 6,
                    border: '1px solid #e2e8f0', fontSize: 12, color: '#1e293b',
                    background: 'white', fontFamily: 'Inter, system-ui, sans-serif',
                    marginBottom: 6, boxSizing: 'border-box',
                  }}
                  placeholder="Routenname …"
                  value={newRouteName}
                  onChange={(e) => setNewRouteName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddRoute(); }}
                  autoFocus
                />
                <select
                  style={{
                    width: '100%', padding: '5px 8px', borderRadius: 6,
                    border: '1px solid #e2e8f0', fontSize: 12, color: '#1e293b',
                    background: 'white', fontFamily: 'Inter, system-ui, sans-serif',
                    marginBottom: 8, boxSizing: 'border-box',
                  }}
                  value={newRouteType}
                  onChange={(e) => setNewRouteType(e.target.value as RouteType)}
                >
                  {ROUTE_TYPES.map((rt) => (
                    <option key={rt.type} value={rt.type}>{rt.label}</option>
                  ))}
                </select>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={handleAddRoute}
                    style={{
                      flex: 1, padding: '5px 0', borderRadius: 6,
                      background: ROUTE_COLORS[newRouteType], border: 'none',
                      color: 'white', fontSize: 11, fontWeight: 700,
                      cursor: 'pointer', fontFamily: 'Inter, system-ui, sans-serif',
                    }}
                  >
                    Erstellen
                  </button>
                  <button
                    onClick={() => setShowNewRoute(false)}
                    style={{
                      padding: '5px 10px', borderRadius: 6,
                      background: '#f1f5f9', border: '1px solid #e2e8f0',
                      color: '#64748b', fontSize: 11, cursor: 'pointer',
                      fontFamily: 'Inter, system-ui, sans-serif',
                    }}
                  >
                    Abbrechen
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowNewRoute(true)}
                style={{
                  width: '100%', marginTop: 10, padding: '7px',
                  borderRadius: 7, border: '1.5px dashed #cbd5e1',
                  background: 'transparent', color: '#64748b', fontSize: 12,
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: 6, fontFamily: 'Inter, system-ui, sans-serif',
                  fontWeight: 500, transition: 'all 0.12s',
                }}
              >
                <Plus size={13} /> Neue Route
              </button>
            )}

            {/* Legend */}
            <SectionLabel>Legende</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {ROUTE_TYPES.map((rt) => (
                <div key={rt.type} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 24, height: 3, borderRadius: 2, background: ROUTE_COLORS[rt.type] }} />
                  <span style={{ fontSize: 10.5, color: '#475569', fontFamily: 'Inter, system-ui, sans-serif' }}>
                    {rt.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── Tip ── */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid #f1f5f9', background: '#fafbfc', flexShrink: 0 }}>
        <div style={{ fontSize: 10, color: '#94a3b8', lineHeight: 1.6, fontFamily: 'Inter, system-ui, sans-serif' }}>
          {tab === 'routen' ? (
            <>Route <strong style={{ color: '#64748b' }}>auswählen</strong> → dann Verbindungen ziehen</>
          ) : (
            <><strong style={{ color: '#64748b' }}>Ziehen</strong> → Fläche · <strong style={{ color: '#64748b' }}>Entf</strong> → Löschen</>
          )}
        </div>
      </div>
    </div>
  );
};
