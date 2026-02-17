// ─── Node Types ───────────────────────────────────────────────────────────────
export type MaterialNodeType =
  // Warehouse-specific
  | 'zone'
  | 'lagerplatz'
  | 'tor'
  // General flow
  | 'quelle'
  | 'senke'
  | 'station'
  | 'lager'
  | 'puffer'
  | 'prozess'
  | 'gateway'
  | 'transport';

// ─── Route Types ──────────────────────────────────────────────────────────────
export type RouteType =
  | 'kommissionierung'
  | 'nachschub'
  | 'einlagerung'
  | 'auslagerung'
  | 'agv'
  | 'inventur';

export interface RouteConfig {
  id: string;
  name: string;
  type: RouteType;
  description?: string;
  visible: boolean;
}

// ─── Location Status ──────────────────────────────────────────────────────────
export type LocationStatus = 'frei' | 'belegt' | 'gesperrt' | 'reserviert';

// ─── Node Data ────────────────────────────────────────────────────────────────
export interface NodeData extends Record<string, unknown> {
  label: string;
  description?: string;

  // Station / Prozess
  cycleTime?: number;
  capacity?: number;

  // Lager / Puffer
  maxCapacity?: number;
  currentStock?: number;
  unit?: string;

  // Quelle / Senke
  outputRate?: number;
  inputRate?: number;

  // Transport
  distance?: number;
  speed?: number;

  // ── Lagerzone ──
  color?: string;         // zone accent color
  zoneType?: string;      // 'Palettenlager', 'Kleinteilelager', 'Kommissionierung', …

  // ── Lagerplatz ──
  locationCode?: string;  // e.g. "A-01-01-01"
  zone?: string;          // zone id / name
  aisle?: string;         // Gasse
  shelf?: string;         // Regal
  level?: string;         // Ebene
  slot?: string;          // Platz
  locationType?: string;  // 'Palettenplatz', 'Regalfach', …
  locationStatus?: LocationStatus;
  currentItem?: string;
  currentOccupancy?: number;
}

// ─── Edge Data ────────────────────────────────────────────────────────────────
export interface EdgeData extends Record<string, unknown> {
  // Material flow
  material?: string;
  quantity?: number;
  unit?: string;
  frequency?: string;
  transportType?: 'conveyor' | 'forklift' | 'agv' | 'manual' | 'truck';
  notes?: string;

  // Route
  routeId?: string;
  routeType?: RouteType;
  sequence?: number;
  animated?: boolean;
}

// ─── Labels & Colors ──────────────────────────────────────────────────────────
export const NODE_TYPE_LABELS: Record<MaterialNodeType, string> = {
  zone:      'Lagerzone',
  lagerplatz:'Lagerplatz',
  tor:       'Tor / Rampe',
  quelle:    'Quelle',
  senke:     'Senke',
  station:   'Station',
  lager:     'Lager',
  puffer:    'Puffer',
  prozess:   'Prozess',
  gateway:   'Gateway',
  transport: 'Transport',
};

export const NODE_TYPE_COLORS: Record<MaterialNodeType, string> = {
  zone:      '#3b82f6',
  lagerplatz:'#0ea5e9',
  tor:       '#64748b',
  quelle:    '#10b981',
  senke:     '#f43f5e',
  station:   '#3b82f6',
  lager:     '#f97316',
  puffer:    '#f59e0b',
  prozess:   '#8b5cf6',
  gateway:   '#06b6d4',
  transport: '#64748b',
};

export const ROUTE_COLORS: Record<RouteType, string> = {
  kommissionierung: '#3b82f6',
  nachschub:        '#f97316',
  einlagerung:      '#10b981',
  auslagerung:      '#f43f5e',
  agv:              '#8b5cf6',
  inventur:         '#06b6d4',
};

export const ROUTE_LABELS: Record<RouteType, string> = {
  kommissionierung: 'Kommissionierung',
  nachschub:        'Nachschub',
  einlagerung:      'Einlagerung',
  auslagerung:      'Auslagerung',
  agv:              'AGV-Route',
  inventur:         'Inventur',
};

// ─── Zone types for palette ───────────────────────────────────────────────────
export const ZONE_TYPES = [
  { value: 'Wareneingang',      color: '#10b981' },
  { value: 'Palettenlager',     color: '#3b82f6' },
  { value: 'Kleinteilelager',   color: '#6366f1' },
  { value: 'Hochregallager',    color: '#2563eb' },
  { value: 'Kommissionierung',  color: '#f97316' },
  { value: 'Versandbereich',    color: '#f43f5e' },
  { value: 'Sperrlager',        color: '#ef4444' },
  { value: 'Kühlbereich',       color: '#06b6d4' },
  { value: 'Gefahrgutlager',    color: '#dc2626' },
  { value: 'Sonstiges',         color: '#64748b' },
];

export const ZONE_TYPE_COLORS: Record<string, string> = Object.fromEntries(
  ZONE_TYPES.map((z) => [z.value, z.color])
);

// ─── Default node data ────────────────────────────────────────────────────────
export const DEFAULT_NODE_DATA: Record<MaterialNodeType, NodeData> = {
  zone:      { label: 'Neue Zone', zoneType: 'Palettenlager', color: '#3b82f6' },
  lagerplatz:{ label: 'LP-001', locationCode: 'A-01-01-01', locationType: 'Regalfach', locationStatus: 'frei' },
  tor:       { label: 'Tor 01', description: 'Laderampe' },
  quelle:    { label: 'Neue Quelle',    outputRate: 100, unit: 'Stk/h' },
  senke:     { label: 'Neue Senke',     inputRate: 100,  unit: 'Stk/h' },
  station:   { label: 'Neue Station',   cycleTime: 60,   capacity: 1 },
  lager:     { label: 'Neues Lager',    maxCapacity: 500, currentStock: 0, unit: 'Stk' },
  puffer:    { label: 'Neuer Puffer',   maxCapacity: 50,  currentStock: 0, unit: 'Stk' },
  prozess:   { label: 'Neuer Prozess',  description: 'Prozessschritt' },
  gateway:   { label: 'Entscheidung' },
  transport: { label: 'Transport',      distance: 50, speed: 30 },
};
