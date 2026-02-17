import React, { useEffect, useState } from 'react';
import { X, Trash2, ChevronDown } from 'lucide-react';
import type { Node, Edge } from '@xyflow/react';
import type { NodeData, EdgeData, MaterialNodeType, RouteType, RouteConfig, LocationStatus } from '../types';
import { NODE_TYPE_COLORS, NODE_TYPE_LABELS, ROUTE_COLORS, ROUTE_LABELS, ZONE_TYPES } from '../types';

interface Props {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  routes: RouteConfig[];
  onUpdateNode: (id: string, data: Partial<NodeData>) => void;
  onUpdateEdge: (id: string, data: Partial<EdgeData>) => void;
  onDeleteNode: (id: string) => void;
  onDeleteEdge: (id: string) => void;
  onClose: () => void;
}

const inputSt: React.CSSProperties = {
  width: '100%', padding: '6px 9px', borderRadius: 6,
  border: '1px solid #e2e8f0', fontSize: 12, color: '#334155',
  background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif',
  outline: 'none', boxSizing: 'border-box',
};

const labelSt: React.CSSProperties = {
  fontSize: 10, fontWeight: 600, color: '#64748b',
  textTransform: 'uppercase', letterSpacing: '0.06em',
  marginBottom: 4, fontFamily: 'Inter, system-ui, sans-serif',
};

const SelectWrap = ({ children }: { children: React.ReactNode }) => (
  <div style={{ position: 'relative' }}>
    {children}
    <ChevronDown size={11} style={{ position: 'absolute', right: 8, top: '50%',
      transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
  </div>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div style={{ marginBottom: 11 }}>
    <div style={labelSt}>{label}</div>
    {children}
  </div>
);

const STATUS_OPTIONS: { value: LocationStatus; label: string; color: string }[] = [
  { value: 'frei',       label: 'Frei',       color: '#16a34a' },
  { value: 'belegt',     label: 'Belegt',     color: '#0369a1' },
  { value: 'gesperrt',   label: 'Gesperrt',   color: '#dc2626' },
  { value: 'reserviert', label: 'Reserviert', color: '#c2410c' },
];

export const PropertiesPanel = ({
  selectedNode, selectedEdge, routes,
  onUpdateNode, onUpdateEdge, onDeleteNode, onDeleteEdge, onClose,
}: Props) => {
  const [nd, setNd] = useState<NodeData | null>(null);
  const [ed, setEd] = useState<EdgeData | null>(null);

  useEffect(() => {
    if (selectedNode) {
      setNd({ ...(selectedNode.data as NodeData) });
      setEd(null);
    } else if (selectedEdge) {
      setEd({ ...((selectedEdge.data as EdgeData) || {}) });
      setNd(null);
    } else {
      setNd(null); setEd(null);
    }
  }, [selectedNode?.id, selectedEdge?.id]); // eslint-disable-line

  const setN = <K extends keyof NodeData>(field: K, value: NodeData[K]) => {
    if (!selectedNode || !nd) return;
    setNd({ ...nd, [field]: value });
    onUpdateNode(selectedNode.id, { [field]: value });
  };

  const setE = <K extends keyof EdgeData>(field: K, value: EdgeData[K]) => {
    if (!selectedEdge || !ed) return;
    setEd({ ...ed, [field]: value });
    onUpdateEdge(selectedEdge.id, { [field]: value });
  };

  if (!selectedNode && !selectedEdge) return null;

  const nodeType = selectedNode?.type as MaterialNodeType | undefined;
  const accentColor = nodeType ? NODE_TYPE_COLORS[nodeType] : '#3b82f6';
  const isRoute = selectedEdge?.type === 'route';
  const routeType = ed?.routeType as RouteType | undefined;

  return (
    <div style={{
      width: 260, background: 'white', borderLeft: '1px solid #e2e8f0',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      flexShrink: 0, fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        padding: '10px 14px', borderBottom: '1px solid #f1f5f9',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: '#f8fafc',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 9, height: 9, borderRadius: '50%', background: accentColor, flexShrink: 0 }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>
            {nodeType ? NODE_TYPE_LABELS[nodeType] : isRoute ? 'Route' : 'Verbindung'}
          </span>
          <span style={{ fontSize: 9.5, color: '#94a3b8', background: '#f1f5f9',
            padding: '1px 6px', borderRadius: 4, border: '1px solid #e2e8f0' }}>
            {selectedNode?.id ?? selectedEdge?.id}
          </span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer',
          color: '#94a3b8', padding: 2, borderRadius: 4, display: 'flex' }}>
          <X size={14} />
        </button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflow: 'auto', padding: '14px 14px 0' }}>

        {/* ── NODE FIELDS ── */}
        {nd && selectedNode && (
          <>
            <Field label="Name">
              <input style={inputSt} value={nd.label ?? ''} onChange={(e) => setN('label', e.target.value)} placeholder="Name …" />
            </Field>

            <Field label="Beschreibung">
              <textarea style={{ ...inputSt, minHeight: 48, resize: 'vertical' }}
                value={nd.description ?? ''}
                onChange={(e) => setN('description', e.target.value || undefined)}
                placeholder="Optionale Notizen …" />
            </Field>

            {/* ── ZONE ── */}
            {nodeType === 'zone' && (
              <>
                <Field label="Zonentyp">
                  <SelectWrap>
                    <select style={{ ...inputSt, appearance: 'none', paddingRight: 28 }}
                      value={(nd.zoneType as string) ?? ''}
                      onChange={(e) => {
                        const zt = e.target.value;
                        const color = ZONE_TYPES.find(z => z.value === zt)?.color;
                        setN('zoneType', zt || undefined);
                        if (color) setN('color', color);
                      }}>
                      <option value="">— Sonstiges —</option>
                      {ZONE_TYPES.map(z => <option key={z.value} value={z.value}>{z.value}</option>)}
                    </select>
                  </SelectWrap>
                </Field>
                <Field label="Akzentfarbe">
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="color" value={(nd.color as string) || '#3b82f6'}
                      onChange={(e) => setN('color', e.target.value)}
                      style={{ width: 32, height: 32, border: 'none', padding: 0, cursor: 'pointer', borderRadius: 4 }} />
                    <input style={{ ...inputSt, flex: 1 }} value={(nd.color as string) || '#3b82f6'}
                      onChange={(e) => setN('color', e.target.value)} placeholder="#3b82f6" />
                  </div>
                </Field>
              </>
            )}

            {/* ── LAGERPLATZ ── */}
            {nodeType === 'lagerplatz' && (
              <>
                <Field label="Platz-ID">
                  <input style={inputSt} value={(nd.locationCode as string) ?? ''}
                    onChange={(e) => { setN('locationCode', e.target.value); setN('label', e.target.value); }}
                    placeholder="z. B. A-01-01-01" />
                </Field>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Field label="Gasse">
                    <input style={{ ...inputSt, width: 50 }} value={(nd.aisle as string) ?? ''}
                      onChange={(e) => setN('aisle', e.target.value || undefined)} placeholder="A" />
                  </Field>
                  <Field label="Regal">
                    <input style={{ ...inputSt, width: 50 }} value={(nd.shelf as string) ?? ''}
                      onChange={(e) => setN('shelf', e.target.value || undefined)} placeholder="01" />
                  </Field>
                  <Field label="Ebene">
                    <input style={{ ...inputSt, width: 50 }} value={(nd.level as string) ?? ''}
                      onChange={(e) => setN('level', e.target.value || undefined)} placeholder="01" />
                  </Field>
                  <Field label="Platz">
                    <input style={{ ...inputSt, width: 50 }} value={(nd.slot as string) ?? ''}
                      onChange={(e) => setN('slot', e.target.value || undefined)} placeholder="01" />
                  </Field>
                </div>
                <Field label="Platztyp">
                  <input style={inputSt} value={(nd.locationType as string) ?? ''}
                    onChange={(e) => setN('locationType', e.target.value || undefined)}
                    placeholder="Palettenplatz, Regalfach …" />
                </Field>
                <Field label="Status">
                  <div style={{ display: 'flex', gap: 5 }}>
                    {STATUS_OPTIONS.map(s => (
                      <button key={s.value}
                        onClick={() => setN('locationStatus', s.value)}
                        style={{
                          flex: 1, padding: '5px 2px', borderRadius: 6, border: `1.5px solid`,
                          borderColor: nd.locationStatus === s.value ? s.color : '#e2e8f0',
                          background: nd.locationStatus === s.value ? `${s.color}12` : 'white',
                          color: nd.locationStatus === s.value ? s.color : '#94a3b8',
                          fontSize: 9, fontWeight: 700, cursor: 'pointer',
                          fontFamily: 'Inter, system-ui, sans-serif',
                        }}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Aktueller Artikel">
                  <input style={inputSt} value={(nd.currentItem as string) ?? ''}
                    onChange={(e) => setN('currentItem', e.target.value || undefined)}
                    placeholder="Art.-Nr. oder Bezeichnung" />
                </Field>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Field label="Max. Kap.">
                    <input style={inputSt} type="number" min={0} value={nd.maxCapacity ?? ''}
                      onChange={(e) => setN('maxCapacity', e.target.value ? Number(e.target.value) : undefined)}
                      placeholder="2" />
                  </Field>
                  <Field label="Belegt">
                    <input style={inputSt} type="number" min={0} value={nd.currentOccupancy ?? ''}
                      onChange={(e) => setN('currentOccupancy', e.target.value ? Number(e.target.value) : undefined)}
                      placeholder="0" />
                  </Field>
                </div>
              </>
            )}

            {/* ── STATION / PROZESS ── */}
            {(nodeType === 'station' || nodeType === 'prozess') && (
              <>
                <Field label="Taktzeit (s)">
                  <input style={inputSt} type="number" min={0} value={nd.cycleTime ?? ''}
                    onChange={(e) => setN('cycleTime', e.target.value ? Number(e.target.value) : undefined)} placeholder="45" />
                </Field>
                <Field label="Kapazität">
                  <input style={inputSt} type="number" min={1} value={nd.capacity ?? ''}
                    onChange={(e) => setN('capacity', e.target.value ? Number(e.target.value) : undefined)} placeholder="1" />
                </Field>
              </>
            )}

            {/* ── LAGER / PUFFER ── */}
            {(nodeType === 'lager' || nodeType === 'puffer') && (
              <>
                <Field label="Max. Kapazität">
                  <input style={inputSt} type="number" min={0} value={nd.maxCapacity ?? ''}
                    onChange={(e) => setN('maxCapacity', e.target.value ? Number(e.target.value) : undefined)} placeholder="500" />
                </Field>
                <Field label="Aktueller Bestand">
                  <input style={inputSt} type="number" min={0} value={nd.currentStock ?? ''}
                    onChange={(e) => setN('currentStock', e.target.value ? Number(e.target.value) : undefined)} placeholder="0" />
                </Field>
              </>
            )}

            {nodeType === 'quelle' && (
              <Field label="Ausgaberate">
                <input style={inputSt} type="number" min={0} value={nd.outputRate ?? ''}
                  onChange={(e) => setN('outputRate', e.target.value ? Number(e.target.value) : undefined)} placeholder="100" />
              </Field>
            )}

            {nodeType === 'senke' && (
              <Field label="Eingaberate">
                <input style={inputSt} type="number" min={0} value={nd.inputRate ?? ''}
                  onChange={(e) => setN('inputRate', e.target.value ? Number(e.target.value) : undefined)} placeholder="80" />
              </Field>
            )}

            {nodeType === 'transport' && (
              <>
                <Field label="Distanz (m)">
                  <input style={inputSt} type="number" min={0} value={nd.distance ?? ''}
                    onChange={(e) => setN('distance', e.target.value ? Number(e.target.value) : undefined)} placeholder="50" />
                </Field>
                <Field label="Geschwindigkeit (m/min)">
                  <input style={inputSt} type="number" min={0} value={nd.speed ?? ''}
                    onChange={(e) => setN('speed', e.target.value ? Number(e.target.value) : undefined)} placeholder="30" />
                </Field>
              </>
            )}

            {nodeType !== 'gateway' && nodeType !== 'zone' && nodeType !== 'lagerplatz' && nodeType !== 'tor' && (
              <Field label="Einheit">
                <input style={inputSt} value={nd.unit ?? ''}
                  onChange={(e) => setN('unit', e.target.value || undefined)} placeholder="Stk, kg, Pal. …" />
              </Field>
            )}
          </>
        )}

        {/* ── EDGE FIELDS ── */}
        {ed && selectedEdge && (
          <>
            {/* Route edge */}
            {isRoute && (
              <>
                <Field label="Route zuordnen">
                  <SelectWrap>
                    <select style={{ ...inputSt, appearance: 'none', paddingRight: 28 }}
                      value={ed.routeId ?? ''}
                      onChange={(e) => {
                        const route = routes.find(r => r.id === e.target.value);
                        setE('routeId', e.target.value || undefined);
                        if (route) setE('routeType', route.type);
                      }}>
                      <option value="">— Keine Route —</option>
                      {routes.map(r => (
                        <option key={r.id} value={r.id}>● {r.name} ({ROUTE_LABELS[r.type]})</option>
                      ))}
                    </select>
                  </SelectWrap>
                </Field>
                {routeType && (
                  <div style={{ marginBottom: 11, padding: '7px 10px',
                    background: `${ROUTE_COLORS[routeType]}12`, border: `1px solid ${ROUTE_COLORS[routeType]}30`,
                    borderRadius: 7, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: ROUTE_COLORS[routeType] }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: ROUTE_COLORS[routeType] }}>
                      {ROUTE_LABELS[routeType]}
                    </span>
                  </div>
                )}
                <Field label="Sequenznummer">
                  <input style={inputSt} type="number" min={1}
                    value={ed.sequence ?? ''}
                    onChange={(e) => setE('sequence', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="1, 2, 3 …" />
                </Field>
                <Field label="Notizen">
                  <textarea style={{ ...inputSt, minHeight: 48, resize: 'vertical' }}
                    value={ed.notes ?? ''}
                    onChange={(e) => setE('notes', e.target.value || undefined)}
                    placeholder="Optionale Anmerkungen …" />
                </Field>
              </>
            )}

            {/* Flow edge */}
            {!isRoute && (
              <>
                <Field label="Material / Produkt">
                  <input style={inputSt} value={ed.material ?? ''}
                    onChange={(e) => setE('material', e.target.value || undefined)} placeholder="Rohmaterial A" />
                </Field>
                <Field label="Menge">
                  <input style={inputSt} type="number" min={0} value={ed.quantity ?? ''}
                    onChange={(e) => setE('quantity', e.target.value ? Number(e.target.value) : undefined)} placeholder="100" />
                </Field>
                <Field label="Einheit">
                  <input style={inputSt} value={ed.unit ?? ''}
                    onChange={(e) => setE('unit', e.target.value || undefined)} placeholder="Stk/h, kg/Tag" />
                </Field>
                <Field label="Frequenz / Takt">
                  <input style={inputSt} value={ed.frequency ?? ''}
                    onChange={(e) => setE('frequency', e.target.value || undefined)} placeholder="alle 2 h, 3× tägl." />
                </Field>
                <Field label="Transportmittel">
                  <SelectWrap>
                    <select style={{ ...inputSt, appearance: 'none', paddingRight: 28 }}
                      value={ed.transportType ?? ''}
                      onChange={(e) => setE('transportType', (e.target.value || undefined) as EdgeData['transportType'])}>
                      <option value="">— Kein —</option>
                      <option value="conveyor">Förderband</option>
                      <option value="forklift">Gabelstapler</option>
                      <option value="agv">AGV / Fahrerloses FZ</option>
                      <option value="manual">Manuell</option>
                      <option value="truck">LKW</option>
                    </select>
                  </SelectWrap>
                </Field>
                <Field label="Notizen">
                  <textarea style={{ ...inputSt, minHeight: 48, resize: 'vertical' }}
                    value={ed.notes ?? ''}
                    onChange={(e) => setE('notes', e.target.value || undefined)}
                    placeholder="Optionale Anmerkungen …" />
                </Field>
              </>
            )}
          </>
        )}
      </div>

      {/* Delete */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid #f1f5f9' }}>
        <button
          onClick={() => {
            if (selectedNode) {
              if (window.confirm(`„${(selectedNode.data as NodeData).label}" löschen?`)) onDeleteNode(selectedNode.id);
            } else if (selectedEdge) {
              if (window.confirm('Verbindung löschen?')) onDeleteEdge(selectedEdge.id);
            }
          }}
          style={{
            width: '100%', padding: '7px', background: '#fff1f2',
            border: '1px solid #fecdd3', borderRadius: 7, color: '#e11d48',
            fontSize: 12, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 6, fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          <Trash2 size={12} />
          {selectedNode ? 'Element löschen' : 'Verbindung löschen'}
        </button>
      </div>
    </div>
  );
};
