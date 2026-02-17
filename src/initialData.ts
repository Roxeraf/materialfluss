import { Node, Edge, MarkerType } from '@xyflow/react';
import type { NodeData, EdgeData, RouteConfig } from './types';

// ─── Initial Routes ───────────────────────────────────────────────────────────
export const initialRoutes: RouteConfig[] = [
  { id: 'r-pick-a',  name: 'Pick-Route A',      type: 'kommissionierung', visible: true },
  { id: 'r-pick-b',  name: 'Pick-Route B',      type: 'kommissionierung', visible: true },
  { id: 'r-nach',    name: 'Nachschub HRL→KOM', type: 'nachschub',        visible: true },
  { id: 'r-agv',     name: 'AGV-Route WE→HRL',  type: 'agv',              visible: true },
  { id: 'r-einlag',  name: 'Einlagerung',        type: 'einlagerung',      visible: true },
];

// ─── Initial Nodes ────────────────────────────────────────────────────────────
export const initialNodes: Node<NodeData>[] = [

  // ── Zones (rendered behind, zIndex: -1) ────────────────────────────────────
  {
    id: 'zone-we',
    type: 'zone',
    position: { x: 40, y: 180 },
    zIndex: -1,
    style: { width: 200, height: 220 },
    data: { label: 'Wareneingang', zoneType: 'Wareneingang', color: '#10b981', description: 'WE-Zone' },
  },
  {
    id: 'zone-hrl',
    type: 'zone',
    position: { x: 300, y: 60 },
    zIndex: -1,
    style: { width: 580, height: 380 },
    data: { label: 'Hochregallager (HRL)', zoneType: 'Hochregallager', color: '#3b82f6' },
  },
  {
    id: 'zone-kom',
    type: 'zone',
    position: { x: 300, y: 500 },
    zIndex: -1,
    style: { width: 580, height: 160 },
    data: { label: 'Kommissionierzone', zoneType: 'Kommissionierung', color: '#f97316' },
  },
  {
    id: 'zone-ve',
    type: 'zone',
    position: { x: 940, y: 180 },
    zIndex: -1,
    style: { width: 200, height: 220 },
    data: { label: 'Versandbereich', zoneType: 'Versandbereich', color: '#f43f5e' },
  },

  // ── Tore ────────────────────────────────────────────────────────────────────
  {
    id: 'tor-we',
    type: 'tor',
    position: { x: 72, y: 260 },
    data: { label: 'Tor 1', description: 'Wareneingang' },
  },
  {
    id: 'tor-ve',
    type: 'tor',
    position: { x: 972, y: 260 },
    data: { label: 'Tor 2', description: 'Versand' },
  },

  // ── Lagerplätze Gasse A ─────────────────────────────────────────────────────
  {
    id: 'lp-a-01-01',
    type: 'lagerplatz',
    position: { x: 326, y: 100 },
    data: { label: 'A-01-01', locationCode: 'A-01-01', zone: 'HRL', aisle: 'A', shelf: '01', level: '01',
      locationType: 'Palettenplatz', locationStatus: 'belegt', currentItem: 'Art. 1001', maxCapacity: 2, currentOccupancy: 2 },
  },
  {
    id: 'lp-a-01-02',
    type: 'lagerplatz',
    position: { x: 460, y: 100 },
    data: { label: 'A-01-02', locationCode: 'A-01-02', zone: 'HRL', aisle: 'A', shelf: '01', level: '02',
      locationType: 'Palettenplatz', locationStatus: 'frei', maxCapacity: 2, currentOccupancy: 0 },
  },
  {
    id: 'lp-a-01-03',
    type: 'lagerplatz',
    position: { x: 594, y: 100 },
    data: { label: 'A-01-03', locationCode: 'A-01-03', zone: 'HRL', aisle: 'A', shelf: '01', level: '03',
      locationType: 'Palettenplatz', locationStatus: 'belegt', currentItem: 'Art. 2050', maxCapacity: 2, currentOccupancy: 1 },
  },
  {
    id: 'lp-a-01-04',
    type: 'lagerplatz',
    position: { x: 730, y: 100 },
    data: { label: 'A-01-04', locationCode: 'A-01-04', zone: 'HRL', aisle: 'A', shelf: '01', level: '04',
      locationType: 'Palettenplatz', locationStatus: 'reserviert', maxCapacity: 2, currentOccupancy: 0 },
  },

  // ── Lagerplätze Gasse B ─────────────────────────────────────────────────────
  {
    id: 'lp-b-01-01',
    type: 'lagerplatz',
    position: { x: 326, y: 220 },
    data: { label: 'B-01-01', locationCode: 'B-01-01', zone: 'HRL', aisle: 'B', shelf: '01', level: '01',
      locationType: 'Regalfach', locationStatus: 'belegt', currentItem: 'Art. 3010', maxCapacity: 5, currentOccupancy: 3 },
  },
  {
    id: 'lp-b-01-02',
    type: 'lagerplatz',
    position: { x: 460, y: 220 },
    data: { label: 'B-01-02', locationCode: 'B-01-02', zone: 'HRL', aisle: 'B', shelf: '01', level: '02',
      locationType: 'Regalfach', locationStatus: 'gesperrt', maxCapacity: 5, currentOccupancy: 0 },
  },
  {
    id: 'lp-b-01-03',
    type: 'lagerplatz',
    position: { x: 594, y: 220 },
    data: { label: 'B-01-03', locationCode: 'B-01-03', zone: 'HRL', aisle: 'B', shelf: '01', level: '03',
      locationType: 'Regalfach', locationStatus: 'frei', maxCapacity: 5, currentOccupancy: 0 },
  },
  {
    id: 'lp-b-01-04',
    type: 'lagerplatz',
    position: { x: 730, y: 220 },
    data: { label: 'B-01-04', locationCode: 'B-01-04', zone: 'HRL', aisle: 'B', shelf: '01', level: '04',
      locationType: 'Regalfach', locationStatus: 'belegt', currentItem: 'Art. 4200', maxCapacity: 5, currentOccupancy: 5 },
  },

  // ── Lagerplätze Gasse C (Ebene 2) ──────────────────────────────────────────
  {
    id: 'lp-c-01-01',
    type: 'lagerplatz',
    position: { x: 326, y: 330 },
    data: { label: 'C-01-01', locationCode: 'C-01-01', zone: 'HRL', aisle: 'C', shelf: '01', level: '01',
      locationType: 'Palettenplatz', locationStatus: 'frei', maxCapacity: 2, currentOccupancy: 0 },
  },
  {
    id: 'lp-c-01-02',
    type: 'lagerplatz',
    position: { x: 460, y: 330 },
    data: { label: 'C-01-02', locationCode: 'C-01-02', zone: 'HRL', aisle: 'C', shelf: '01', level: '02',
      locationType: 'Palettenplatz', locationStatus: 'belegt', currentItem: 'Art. 5500', maxCapacity: 2, currentOccupancy: 2 },
  },
  {
    id: 'lp-c-01-03',
    type: 'lagerplatz',
    position: { x: 594, y: 330 },
    data: { label: 'C-01-03', locationCode: 'C-01-03', zone: 'HRL', aisle: 'C', shelf: '01', level: '03',
      locationType: 'Palettenplatz', locationStatus: 'frei', maxCapacity: 2, currentOccupancy: 0 },
  },

  // ── Packstationen (Kommissionierzone) ───────────────────────────────────────
  {
    id: 'pack-01',
    type: 'station',
    position: { x: 360, y: 545 },
    data: { label: 'Packstation 1', cycleTime: 120, capacity: 1, description: 'KOM-P01' },
  },
  {
    id: 'pack-02',
    type: 'station',
    position: { x: 560, y: 545 },
    data: { label: 'Packstation 2', cycleTime: 90, capacity: 1, description: 'KOM-P02' },
  },
  {
    id: 'pack-03',
    type: 'station',
    position: { x: 720, y: 545 },
    data: { label: 'Etikettierung', cycleTime: 30, capacity: 2, description: 'KOM-E01' },
  },
];

// ─── Initial Edges ────────────────────────────────────────────────────────────
const mk = { type: MarkerType.ArrowClosed };

export const initialEdges: Edge<EdgeData>[] = [

  // ── Pick-Route A (Kommissionierung) – blau ─────────────────────────────────
  {
    id: 'r-pick-a-1',
    source: 'tor-we', target: 'lp-a-01-01',
    type: 'route',
    data: { routeId: 'r-pick-a', routeType: 'kommissionierung', sequence: 1 },
    markerEnd: { ...mk, color: '#3b82f6' },
  },
  {
    id: 'r-pick-a-2',
    source: 'lp-a-01-01', target: 'lp-b-01-03',
    type: 'route',
    data: { routeId: 'r-pick-a', routeType: 'kommissionierung', sequence: 2 },
    markerEnd: { ...mk, color: '#3b82f6' },
  },
  {
    id: 'r-pick-a-3',
    source: 'lp-b-01-03', target: 'lp-c-01-02',
    type: 'route',
    data: { routeId: 'r-pick-a', routeType: 'kommissionierung', sequence: 3 },
    markerEnd: { ...mk, color: '#3b82f6' },
  },
  {
    id: 'r-pick-a-4',
    source: 'lp-c-01-02', target: 'pack-01',
    type: 'route',
    data: { routeId: 'r-pick-a', routeType: 'kommissionierung', sequence: 4 },
    markerEnd: { ...mk, color: '#3b82f6' },
  },
  {
    id: 'r-pick-a-5',
    source: 'pack-01', target: 'pack-03',
    type: 'route',
    data: { routeId: 'r-pick-a', routeType: 'kommissionierung', sequence: 5 },
    markerEnd: { ...mk, color: '#3b82f6' },
  },
  {
    id: 'r-pick-a-6',
    source: 'pack-03', target: 'tor-ve',
    type: 'route',
    data: { routeId: 'r-pick-a', routeType: 'kommissionierung', sequence: 6 },
    markerEnd: { ...mk, color: '#3b82f6' },
  },

  // ── AGV-Route (WE → HRL Einlagerung) – lila ───────────────────────────────
  {
    id: 'r-agv-1',
    source: 'tor-we', target: 'lp-a-01-02',
    type: 'route',
    data: { routeId: 'r-agv', routeType: 'agv', sequence: 1, animated: true },
    markerEnd: { ...mk, color: '#8b5cf6' },
  },
  {
    id: 'r-agv-2',
    source: 'lp-a-01-02', target: 'lp-c-01-01',
    type: 'route',
    data: { routeId: 'r-agv', routeType: 'agv', sequence: 2, animated: true },
    markerEnd: { ...mk, color: '#8b5cf6' },
  },

  // ── Nachschub (HRL → KOM) – orange ────────────────────────────────────────
  {
    id: 'r-nach-1',
    source: 'lp-b-01-04', target: 'pack-02',
    type: 'route',
    data: { routeId: 'r-nach', routeType: 'nachschub', sequence: 1 },
    markerEnd: { ...mk, color: '#f97316' },
  },
  {
    id: 'r-nach-2',
    source: 'lp-a-01-03', target: 'pack-02',
    type: 'route',
    data: { routeId: 'r-nach', routeType: 'nachschub', sequence: 2 },
    markerEnd: { ...mk, color: '#f97316' },
  },
];
