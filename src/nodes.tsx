import { Handle, Position, NodeProps, Node, NodeResizer } from '@xyflow/react';
import {
  Package,
  PackageCheck,
  Settings2,
  Warehouse,
  Layers,
  Activity,
  GitBranch,
  Truck,
  TrendingDown,
  TrendingUp,
  DoorOpen,
  MapPin,
} from 'lucide-react';
import type { NodeData, LocationStatus } from './types';
import { ZONE_TYPE_COLORS } from './types';

type MFlowNode = Node<NodeData>;

// ─── Shared helpers ───────────────────────────────────────────────────────────
const base: React.CSSProperties = {
  background: 'white',
  borderRadius: 8,
  boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
  minWidth: 168,
  fontFamily: 'Inter, system-ui, sans-serif',
  overflow: 'hidden',
};

const hdr = (bg: string): React.CSSProperties => ({
  background: bg,
  padding: '5px 10px',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
});

const hdrTxt: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  color: 'white',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const bodyPad: React.CSSProperties = { padding: '10px 12px' };

const row: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 3,
};

const lbl: React.CSSProperties = { fontWeight: 600, fontSize: 13, color: '#1e293b' };

const sub: React.CSSProperties = { fontSize: 11, color: '#64748b', paddingLeft: 28 };

const hdl = (color: string): React.CSSProperties => ({
  background: color,
  border: '2px solid white',
  width: 10,
  height: 10,
});

const selBorder = (color: string, sel?: boolean): React.CSSProperties =>
  sel
    ? { border: `2px solid ${color}`, boxShadow: `0 0 0 3px ${color}26` }
    : { border: `1.5px solid ${color}40` };

// ─── STATUS COLORS ────────────────────────────────────────────────────────────
const STATUS_COLOR: Record<LocationStatus, { bg: string; text: string; border: string }> = {
  frei:       { bg: '#f0fdf4', text: '#16a34a', border: '#86efac' },
  belegt:     { bg: '#f0f9ff', text: '#0369a1', border: '#7dd3fc' },
  gesperrt:   { bg: '#fef2f2', text: '#dc2626', border: '#fca5a5' },
  reserviert: { bg: '#fff7ed', text: '#c2410c', border: '#fdba74' },
};

// ─── ZONE NODE (Lagerzone – resizable) ───────────────────────────────────────
export const ZoneNode = ({ data, selected }: NodeProps<MFlowNode>) => {
  const zoneColor = data.color as string || ZONE_TYPE_COLORS[data.zoneType as string] || '#3b82f6';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: `${zoneColor}0e`,
        border: `2px ${selected ? 'solid' : 'dashed'} ${zoneColor}${selected ? 'cc' : '60'}`,
        borderRadius: 10,
        position: 'relative',
        fontFamily: 'Inter, system-ui, sans-serif',
        boxShadow: selected ? `0 0 0 3px ${zoneColor}20, 0 4px 16px ${zoneColor}15` : 'none',
        boxSizing: 'border-box',
      }}
    >
      <NodeResizer
        minWidth={140}
        minHeight={80}
        isVisible={selected}
        lineStyle={{ border: `1.5px solid ${zoneColor}` }}
        handleStyle={{ background: zoneColor, border: '2px solid white', width: 10, height: 10, borderRadius: 3 }}
      />

      {/* Zone header */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '7px 12px 6px',
          background: `${zoneColor}18`,
          borderBottom: `1px solid ${zoneColor}25`,
          borderRadius: '8px 8px 0 0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <MapPin size={13} color={zoneColor} />
          <span style={{ fontSize: 13, fontWeight: 700, color: zoneColor, lineHeight: 1.2 }}>
            {data.label}
          </span>
        </div>
        {data.zoneType && (
          <span
            style={{
              fontSize: 9.5,
              fontWeight: 600,
              color: zoneColor,
              background: `${zoneColor}18`,
              padding: '1px 7px',
              borderRadius: 10,
              border: `1px solid ${zoneColor}30`,
            }}
          >
            {data.zoneType as string}
          </span>
        )}
      </div>

      {/* Handles */}
      <Handle type="target" position={Position.Left}   style={{ ...hdl(zoneColor), top: '50%' }} />
      <Handle type="source" position={Position.Right}  style={{ ...hdl(zoneColor), top: '50%' }} />
      <Handle type="target" position={Position.Top}    style={{ ...hdl(zoneColor), left: '50%' }} />
      <Handle type="source" position={Position.Bottom} style={{ ...hdl(zoneColor), left: '50%' }} />
    </div>
  );
};

// ─── LAGERPLATZ NODE (Storage Location) ──────────────────────────────────────
export const LagerplatzNode = ({ data, selected }: NodeProps<MFlowNode>) => {
  const status = (data.locationStatus as LocationStatus) || 'frei';
  const sc = STATUS_COLOR[status];
  const code = (data.locationCode as string) || data.label;
  const fillPct =
    data.maxCapacity && data.currentOccupancy != null
      ? Math.min(100, Math.round(((data.currentOccupancy as number) / (data.maxCapacity as number)) * 100))
      : null;

  return (
    <div
      style={{
        background: selected ? sc.bg : 'white',
        borderRadius: 6,
        border: `1.5px solid ${selected ? sc.border : '#e2e8f0'}`,
        boxShadow: selected
          ? `0 0 0 2px ${sc.border}80, 0 2px 8px rgba(0,0,0,0.06)`
          : '0 1px 4px rgba(0,0,0,0.06)',
        width: 116,
        fontFamily: 'Inter, system-ui, sans-serif',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Location code header */}
      <div
        style={{
          padding: '5px 8px 4px',
          background: sc.bg,
          borderBottom: `1px solid ${sc.border}50`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 4,
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: '#1e293b',
            letterSpacing: '0.03em',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {code}
        </span>
        <span
          style={{
            fontSize: 8.5,
            fontWeight: 700,
            color: sc.text,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          {status}
        </span>
      </div>

      {/* Body */}
      <div style={{ padding: '5px 8px 6px' }}>
        {data.locationType && (
          <div style={{ fontSize: 10, color: '#64748b', marginBottom: 3 }}>
            {data.locationType as string}
          </div>
        )}
        {data.currentItem && (
          <div
            style={{
              fontSize: 10,
              color: '#334155',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {data.currentItem as string}
          </div>
        )}
        {fillPct !== null && (
          <div style={{ marginTop: 4 }}>
            <div
              style={{
                height: 4,
                background: '#e2e8f0',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${fillPct}%`,
                  background: fillPct > 85 ? '#ef4444' : fillPct > 55 ? '#f59e0b' : '#22c55e',
                  borderRadius: 2,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle type="target" position={Position.Left}   style={{ ...hdl('#0ea5e9'), top: '50%' }} />
      <Handle type="source" position={Position.Right}  style={{ ...hdl('#0ea5e9'), top: '50%' }} />
      <Handle type="target" position={Position.Top}    style={{ ...hdl('#0ea5e9'), left: '50%' }} />
      <Handle type="source" position={Position.Bottom} style={{ ...hdl('#0ea5e9'), left: '50%' }} />
    </div>
  );
};

// ─── TOR NODE (Gate / Loading Dock) ──────────────────────────────────────────
export const TorNode = ({ data, selected }: NodeProps<MFlowNode>) => (
  <div
    style={{
      background: 'white',
      border: `${selected ? '2' : '1.5'}px ${selected ? 'solid' : 'dashed'} ${selected ? '#475569' : '#94a3b8'}`,
      borderRadius: 8,
      padding: '8px 14px',
      minWidth: 100,
      fontFamily: 'Inter, system-ui, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 4,
      boxShadow: selected ? '0 0 0 3px #47556926' : '0 1px 4px rgba(0,0,0,0.06)',
    }}
  >
    <DoorOpen size={22} color={selected ? '#334155' : '#64748b'} />
    <div style={{ fontSize: 11, fontWeight: 700, color: '#334155', textAlign: 'center' }}>
      {data.label}
    </div>
    {data.description && (
      <div style={{ fontSize: 9.5, color: '#94a3b8', textAlign: 'center' }}>
        {data.description as string}
      </div>
    )}
    <Handle type="target" position={Position.Left}  style={hdl('#64748b')} />
    <Handle type="source" position={Position.Right} style={hdl('#64748b')} />
  </div>
);

// ─── SOURCE NODE (Quelle) ─────────────────────────────────────────────────────
export const SourceNode = ({ data, selected }: NodeProps<MFlowNode>) => (
  <div style={{ ...base, ...selBorder('#10b981', selected) }}>
    <div style={hdr('#10b981')}>
      <TrendingDown size={11} color="white" />
      <span style={hdrTxt}>Quelle</span>
    </div>
    <div style={bodyPad}>
      <div style={row}>
        <Package size={18} color="#10b981" />
        <span style={lbl}>{data.label}</span>
      </div>
      {(data.outputRate || data.description) && (
        <div style={sub}>
          {data.outputRate ? `⇒ ${data.outputRate} ${data.unit || 'Stk/h'}` : (data.description as string)}
        </div>
      )}
    </div>
    <Handle type="source" position={Position.Right} style={hdl('#10b981')} />
    <Handle type="source" position={Position.Bottom} style={hdl('#10b981')} />
  </div>
);

// ─── SINK NODE (Senke) ────────────────────────────────────────────────────────
export const SinkNode = ({ data, selected }: NodeProps<MFlowNode>) => (
  <div style={{ ...base, ...selBorder('#f43f5e', selected) }}>
    <div style={hdr('#f43f5e')}>
      <TrendingUp size={11} color="white" />
      <span style={hdrTxt}>Senke</span>
    </div>
    <div style={bodyPad}>
      <div style={row}>
        <PackageCheck size={18} color="#f43f5e" />
        <span style={lbl}>{data.label}</span>
      </div>
      {(data.inputRate || data.description) && (
        <div style={sub}>
          {data.inputRate ? `⇒ ${data.inputRate} ${data.unit || 'Stk/h'}` : (data.description as string)}
        </div>
      )}
    </div>
    <Handle type="target" position={Position.Left} style={hdl('#f43f5e')} />
    <Handle type="target" position={Position.Top}  style={hdl('#f43f5e')} />
  </div>
);

// ─── STATION NODE ─────────────────────────────────────────────────────────────
export const StationNode = ({ data, selected }: NodeProps<MFlowNode>) => (
  <div style={{ ...base, ...selBorder('#3b82f6', selected) }}>
    <div style={hdr('#3b82f6')}>
      <Settings2 size={11} color="white" />
      <span style={hdrTxt}>Station</span>
    </div>
    <div style={bodyPad}>
      <div style={row}>
        <Settings2 size={18} color="#3b82f6" />
        <span style={lbl}>{data.label}</span>
      </div>
      {(data.cycleTime || data.capacity) && (
        <div style={sub}>
          {[data.cycleTime && `Takt: ${data.cycleTime}s`, data.capacity && `Kap: ${data.capacity}`]
            .filter(Boolean).join(' · ')}
        </div>
      )}
    </div>
    <Handle type="target" position={Position.Left}  style={hdl('#3b82f6')} />
    <Handle type="source" position={Position.Right} style={hdl('#3b82f6')} />
  </div>
);

// ─── STORAGE NODE (Lager) ─────────────────────────────────────────────────────
export const StorageNode = ({ data, selected }: NodeProps<MFlowNode>) => {
  const fill =
    data.maxCapacity && data.currentStock != null
      ? Math.min(100, Math.round(((data.currentStock as number) / (data.maxCapacity as number)) * 100))
      : null;

  return (
    <div style={{ ...base, ...selBorder('#f97316', selected) }}>
      <div style={hdr('#f97316')}>
        <Warehouse size={11} color="white" />
        <span style={hdrTxt}>Lager</span>
      </div>
      <div style={bodyPad}>
        <div style={row}>
          <Warehouse size={18} color="#f97316" />
          <span style={lbl}>{data.label}</span>
        </div>
        {fill !== null && (
          <>
            <div style={{ ...sub, paddingLeft: 0, marginBottom: 5 }}>
              {data.currentStock} / {data.maxCapacity} {data.unit || 'Stk'}
            </div>
            <div style={{ height: 5, background: '#fed7aa', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${fill}%`, borderRadius: 3, transition: 'width 0.3s',
                background: fill > 85 ? '#ef4444' : fill > 55 ? '#f97316' : '#22c55e' }} />
            </div>
          </>
        )}
      </div>
      <Handle type="target" position={Position.Left}  style={hdl('#f97316')} />
      <Handle type="source" position={Position.Right} style={hdl('#f97316')} />
    </div>
  );
};

// ─── BUFFER NODE ──────────────────────────────────────────────────────────────
export const BufferNode = ({ data, selected }: NodeProps<MFlowNode>) => {
  const fill =
    data.maxCapacity && data.currentStock != null
      ? Math.min(100, Math.round(((data.currentStock as number) / (data.maxCapacity as number)) * 100))
      : null;

  return (
    <div style={{ ...base, ...selBorder('#f59e0b', selected) }}>
      <div style={hdr('#f59e0b')}>
        <Layers size={11} color="white" />
        <span style={hdrTxt}>Puffer</span>
      </div>
      <div style={bodyPad}>
        <div style={row}>
          <Layers size={18} color="#f59e0b" />
          <span style={lbl}>{data.label}</span>
        </div>
        {fill !== null ? (
          <>
            <div style={{ ...sub, paddingLeft: 0, marginBottom: 5 }}>
              {data.currentStock} / {data.maxCapacity} {data.unit || 'Stk'}
            </div>
            <div style={{ height: 5, background: '#fde68a', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${fill}%`, borderRadius: 3,
                background: fill > 85 ? '#ef4444' : '#f59e0b' }} />
            </div>
          </>
        ) : data.maxCapacity ? (
          <div style={sub}>Max: {data.maxCapacity} {data.unit || 'Stk'}</div>
        ) : null}
      </div>
      <Handle type="target" position={Position.Left}  style={hdl('#f59e0b')} />
      <Handle type="source" position={Position.Right} style={hdl('#f59e0b')} />
    </div>
  );
};

// ─── PROCESS NODE ─────────────────────────────────────────────────────────────
export const ProcessNode = ({ data, selected }: NodeProps<MFlowNode>) => (
  <div style={{ ...base, borderRadius: 14,
    ...(selected ? { border: '2px solid #8b5cf6', boxShadow: '0 0 0 3px #8b5cf626' }
                 : { border: '1.5px solid #ddd6fe' }) }}>
    <div style={{ ...hdr('#8b5cf6'), borderRadius: '12px 12px 0 0' }}>
      <Activity size={11} color="white" />
      <span style={hdrTxt}>Prozess</span>
    </div>
    <div style={bodyPad}>
      <div style={row}>
        <Activity size={18} color="#8b5cf6" />
        <span style={lbl}>{data.label}</span>
      </div>
      {data.description && <div style={sub}>{data.description as string}</div>}
      {data.cycleTime && <div style={sub}>Takt: {data.cycleTime}s</div>}
    </div>
    <Handle type="target" position={Position.Left}  style={hdl('#8b5cf6')} />
    <Handle type="source" position={Position.Right} style={hdl('#8b5cf6')} />
  </div>
);

// ─── GATEWAY NODE (BPMN Diamond) ─────────────────────────────────────────────
export const GatewayNode = ({ data, selected }: NodeProps<MFlowNode>) => (
  <div style={{ width: 110, height: 110, position: 'relative', cursor: 'default' }}>
    <svg width="110" height="110" style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
      <polygon points="55,6 104,55 55,104 6,55"
        fill={selected ? '#e0f9ff' : 'white'}
        stroke={selected ? '#0891b2' : '#06b6d4'}
        strokeWidth={selected ? 2.5 : 2}
        filter="drop-shadow(0 2px 6px rgba(0,0,0,0.10))" />
    </svg>
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 3, pointerEvents: 'none',
      fontFamily: 'Inter, system-ui, sans-serif' }}>
      <GitBranch size={18} color="#0891b2" />
      <span style={{ fontSize: 9, fontWeight: 700, color: '#0e7490', textAlign: 'center',
        maxWidth: 72, lineHeight: 1.3, wordBreak: 'break-word' }}>
        {data.label}
      </span>
    </div>
    <Handle type="target" position={Position.Left}   id="left"   style={{ ...hdl('#06b6d4'), top: '50%', left: 1, transform: 'translateY(-50%)' }} />
    <Handle type="source" position={Position.Right}  id="right"  style={{ ...hdl('#06b6d4'), top: '50%', right: 1, transform: 'translateY(-50%)' }} />
    <Handle type="source" position={Position.Top}    id="top"    style={{ ...hdl('#06b6d4'), top: 1, left: '50%', transform: 'translateX(-50%)' }} />
    <Handle type="source" position={Position.Bottom} id="bottom" style={{ ...hdl('#06b6d4'), bottom: 1, left: '50%', transform: 'translateX(-50%)' }} />
  </div>
);

// ─── TRANSPORT NODE ───────────────────────────────────────────────────────────
export const TransportNode = ({ data, selected }: NodeProps<MFlowNode>) => (
  <div style={{ ...base, ...selBorder('#64748b', selected) }}>
    <div style={hdr('#64748b')}>
      <Truck size={11} color="white" />
      <span style={hdrTxt}>Transport</span>
    </div>
    <div style={bodyPad}>
      <div style={row}>
        <Truck size={18} color="#64748b" />
        <span style={lbl}>{data.label}</span>
      </div>
      {(data.distance || data.speed) && (
        <div style={sub}>
          {[data.distance && `${data.distance} m`, data.speed && `${data.speed} m/min`]
            .filter(Boolean).join(' · ')}
        </div>
      )}
    </div>
    <Handle type="target" position={Position.Left}  style={hdl('#64748b')} />
    <Handle type="source" position={Position.Right} style={hdl('#64748b')} />
  </div>
);

// ─── Registry ─────────────────────────────────────────────────────────────────
export const nodeTypes = {
  zone:      ZoneNode,
  lagerplatz:LagerplatzNode,
  tor:       TorNode,
  quelle:    SourceNode,
  senke:     SinkNode,
  station:   StationNode,
  lager:     StorageNode,
  puffer:    BufferNode,
  prozess:   ProcessNode,
  gateway:   GatewayNode,
  transport: TransportNode,
};
