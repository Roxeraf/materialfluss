import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  getBezierPath,
  EdgeProps,
  Edge,
} from '@xyflow/react';
import type { EdgeData, RouteType } from './types';
import { ROUTE_COLORS, ROUTE_LABELS } from './types';

const TRANSPORT_EMOJI: Record<string, string> = {
  truck:    '🚛',
  forklift: '🏗',
  agv:      '🤖',
  conveyor: '↔',
  manual:   '👷',
};

// ─── Flow Edge (Material Flow) ────────────────────────────────────────────────
type FlowEdgeType = Edge<EdgeData>;

export const FlowEdge = ({
  id,
  sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition,
  data, selected, markerEnd, style,
}: EdgeProps<FlowEdgeType>) => {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX, sourceY, sourcePosition,
    targetX, targetY, targetPosition,
  });

  const hasLabel = data?.material || data?.quantity || data?.transportType;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: selected ? '#3b82f6' : '#94a3b8',
          strokeWidth: selected ? 2.5 : 1.8,
          ...style,
        }}
      />
      {hasLabel && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan"
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              background: 'white',
              border: `1px solid ${selected ? '#3b82f6' : '#e2e8f0'}`,
              borderRadius: 6,
              padding: '3px 8px',
              fontSize: 10,
              fontWeight: 500,
              color: '#475569',
              boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            {data?.transportType && (
              <span style={{ fontSize: 12 }}>{TRANSPORT_EMOJI[data.transportType]}</span>
            )}
            {data?.material && (
              <span style={{ fontWeight: 600, color: '#334155' }}>{data.material}</span>
            )}
            {data?.quantity && (
              <span style={{ color: '#64748b' }}>
                {data.quantity} {data?.unit || 'Stk'}
              </span>
            )}
            {data?.frequency && (
              <span style={{ color: '#94a3b8', fontSize: 9, background: '#f8fafc',
                padding: '1px 4px', borderRadius: 4 }}>
                {data.frequency}
              </span>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

// ─── Route Edge (Warehouse Route) ─────────────────────────────────────────────
export const RouteEdge = ({
  id,
  sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition,
  data, selected, markerEnd,
}: EdgeProps<FlowEdgeType>) => {
  const routeType = data?.routeType as RouteType | undefined;
  const routeColor = routeType ? ROUTE_COLORS[routeType] : '#64748b';
  const seq = data?.sequence as number | undefined;

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX, sourceY, sourcePosition,
    targetX, targetY, targetPosition,
    borderRadius: 12,
  });

  return (
    <>
      {/* Shadow / glow for selection */}
      {selected && (
        <BaseEdge
          id={`${id}-glow`}
          path={edgePath}
          style={{
            stroke: routeColor,
            strokeWidth: 10,
            opacity: 0.15,
          }}
        />
      )}

      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: routeColor,
          strokeWidth: selected ? 3 : 2.5,
          strokeDasharray: data?.animated ? '8 4' : undefined,
        }}
      />

      {/* Sequence badge */}
      {seq != null && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan"
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              background: routeColor,
              color: 'white',
              width: 20,
              height: 20,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 10,
              fontWeight: 700,
              boxShadow: `0 0 0 2px white, 0 0 0 4px ${routeColor}40`,
              fontFamily: 'Inter, system-ui, sans-serif',
              cursor: 'pointer',
            }}
          >
            {seq}
          </div>
        </EdgeLabelRenderer>
      )}

      {/* Route type label (shown when no sequence) */}
      {seq == null && routeType && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan"
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              background: `${routeColor}18`,
              border: `1px solid ${routeColor}40`,
              borderRadius: 12,
              padding: '2px 8px',
              fontSize: 9,
              fontWeight: 700,
              color: routeColor,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              fontFamily: 'Inter, system-ui, sans-serif',
              letterSpacing: '0.04em',
            }}
          >
            {ROUTE_LABELS[routeType]}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

export const edgeTypes = {
  flow:  FlowEdge,
  route: RouteEdge,
};
