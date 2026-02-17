import React, { useState, useRef } from 'react';
import { X, Upload, FileText, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { Node } from '@xyflow/react';
import type { NodeData, LocationStatus } from '../types';

interface ImportDialogProps {
  onClose: () => void;
  onImport: (nodes: Node<NodeData>[]) => void;
}

interface ParsedLocation {
  locationCode: string;
  zone: string;
  aisle?: string;
  shelf?: string;
  level?: string;
  slot?: string;
  locationType?: string;
  locationStatus?: LocationStatus;
  currentItem?: string;
  maxCapacity?: number;
  currentOccupancy?: number;
}

// ─── CSV Parser ───────────────────────────────────────────────────────────────
const detectSeparator = (line: string): string => {
  const counts = { ';': (line.match(/;/g) || []).length, ',': (line.match(/,/g) || []).length };
  return counts[';'] >= counts[','] ? ';' : ',';
};

const parseCSV = (text: string): ParsedLocation[] => {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];

  const sep = detectSeparator(lines[0]);
  const rawHeaders = lines[0].split(sep).map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));

  // Flexible header mapping
  const alias: Record<string, string[]> = {
    locationCode: ['platz_id', 'lagerplatz', 'location_id', 'loc_id', 'platz', 'lp_nr', 'id', 'platz-id'],
    zone:         ['zone', 'lagerzone', 'bereich', 'zone_id'],
    aisle:        ['gasse', 'gang', 'aisle'],
    shelf:        ['regal', 'shelf'],
    level:        ['ebene', 'level', 'etage'],
    slot:         ['platz_nr', 'slot', 'fach'],
    locationType: ['typ', 'type', 'platztyp', 'loc_type'],
    locationStatus:['status', 'loc_status'],
    currentItem:  ['artikel', 'item', 'material', 'current_item'],
    maxCapacity:  ['max_kap', 'max_capacity', 'kapazität', 'kapazitaet', 'kap'],
    currentOccupancy:['bestand', 'besetzt', 'current', 'current_occupancy', 'fuellstand'],
  };

  const colMap: Record<string, number> = {};
  for (const [field, names] of Object.entries(alias)) {
    for (const name of names) {
      const idx = rawHeaders.indexOf(name);
      if (idx >= 0) { colMap[field] = idx; break; }
    }
  }

  const results: ParsedLocation[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(sep).map((c) => c.trim().replace(/^["']|["']$/g, ''));
    const get = (field: string) => colMap[field] != null ? cols[colMap[field]] || '' : '';

    const locCode = get('locationCode') || get('aisle') + '-' + get('shelf') + '-' + get('level') + '-' + get('slot');
    if (!locCode.replace(/-/g, '')) continue;

    const rawStatus = get('locationStatus').toLowerCase();
    const statusMap: Record<string, LocationStatus> = {
      frei: 'frei', free: 'frei', empty: 'frei',
      belegt: 'belegt', occupied: 'belegt', voll: 'belegt',
      gesperrt: 'gesperrt', blocked: 'gesperrt', locked: 'gesperrt',
      reserviert: 'reserviert', reserved: 'reserviert',
    };

    results.push({
      locationCode: locCode,
      zone:         get('zone') || 'Unbekannt',
      aisle:        get('aisle') || undefined,
      shelf:        get('shelf') || undefined,
      level:        get('level') || undefined,
      slot:         get('slot') || undefined,
      locationType: get('locationType') || undefined,
      locationStatus: statusMap[rawStatus] || 'frei',
      currentItem:  get('currentItem') || undefined,
      maxCapacity:  get('maxCapacity') ? Number(get('maxCapacity')) : undefined,
      currentOccupancy: get('currentOccupancy') ? Number(get('currentOccupancy')) : undefined,
    });
  }
  return results;
};

// ─── Auto-layout: group by zone, arrange in grid ──────────────────────────────
const buildNodes = (locations: ParsedLocation[], startX = 80, startY = 100): Node<NodeData>[] => {
  const byZone: Record<string, ParsedLocation[]> = {};
  for (const loc of locations) {
    if (!byZone[loc.zone]) byZone[loc.zone] = [];
    byZone[loc.zone].push(loc);
  }

  const nodes: Node<NodeData>[] = [];
  let zoneOffsetX = startX;
  const NODE_W = 128, NODE_H = 68, GAP_X = 12, GAP_Y = 10;
  const COLS = 6;
  const ZONE_PAD = 40;
  const ZONE_HEADER = 40;

  const zoneColors = [
    '#3b82f6', '#8b5cf6', '#10b981', '#f97316', '#06b6d4', '#f43f5e', '#64748b',
  ];

  let colorIdx = 0;

  for (const [zoneName, locs] of Object.entries(byZone)) {
    const rows = Math.ceil(locs.length / COLS);
    const cols = Math.min(locs.length, COLS);
    const zoneW = cols * NODE_W + (cols - 1) * GAP_X + ZONE_PAD * 2;
    const zoneH = rows * NODE_H + (rows - 1) * GAP_Y + ZONE_PAD * 2 + ZONE_HEADER;
    const color = zoneColors[colorIdx++ % zoneColors.length];

    // Zone node
    const zoneId = `zone-import-${zoneName.replace(/\s+/g, '-').toLowerCase()}`;
    nodes.push({
      id: zoneId,
      type: 'zone',
      position: { x: zoneOffsetX, y: startY },
      zIndex: -1,
      style: { width: zoneW, height: zoneH },
      data: { label: zoneName, zoneType: 'Palettenlager', color },
    });

    // Location nodes
    locs.forEach((loc, idx) => {
      const col = idx % COLS;
      const row = Math.floor(idx / COLS);
      const x = zoneOffsetX + ZONE_PAD + col * (NODE_W + GAP_X);
      const y = startY + ZONE_HEADER + ZONE_PAD + row * (NODE_H + GAP_Y);

      nodes.push({
        id: `lp-${loc.locationCode.replace(/[^a-z0-9]/gi, '-')}`,
        type: 'lagerplatz',
        position: { x, y },
        data: {
          label: loc.locationCode,
          locationCode: loc.locationCode,
          zone: loc.zone,
          aisle: loc.aisle,
          shelf: loc.shelf,
          level: loc.level,
          slot: loc.slot,
          locationType: loc.locationType,
          locationStatus: loc.locationStatus,
          currentItem: loc.currentItem,
          maxCapacity: loc.maxCapacity,
          currentOccupancy: loc.currentOccupancy,
        },
      });
    });

    zoneOffsetX += zoneW + 40;
  }

  return nodes;
};

// ─── Dialog Component ─────────────────────────────────────────────────────────
export const ImportDialog = ({ onClose, onImport }: ImportDialogProps) => {
  const [text, setText] = useState('');
  const [parsed, setParsed] = useState<ParsedLocation[] | null>(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'csv' | 'json'>('csv');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleParse = () => {
    setError('');
    setParsed(null);
    if (!text.trim()) { setError('Kein Inhalt eingegeben.'); return; }
    try {
      if (mode === 'json') {
        const data = JSON.parse(text);
        const arr = Array.isArray(data) ? data : data.lagerplaetze || data.locations || [];
        if (!arr.length) { setError('JSON enthält kein Array (erwartet: Array oder { lagerplaetze: [...] })'); return; }
        // Map JSON to ParsedLocation
        const locs: ParsedLocation[] = arr.map((item: Record<string, string | number>) => ({
          locationCode: String(item.locationCode || item.platz_id || item.id || '?'),
          zone:         String(item.zone || item.lagerzone || 'Unbekannt'),
          aisle:        item.aisle ? String(item.aisle) : item.gasse ? String(item.gasse) : undefined,
          shelf:        item.shelf ? String(item.shelf) : item.regal ? String(item.regal) : undefined,
          level:        item.level ? String(item.level) : item.ebene ? String(item.ebene) : undefined,
          slot:         item.slot ? String(item.slot) : undefined,
          locationType: item.locationType ? String(item.locationType) : item.typ ? String(item.typ) : undefined,
          locationStatus: (item.locationStatus || item.status || 'frei') as LocationStatus,
          currentItem:  item.currentItem ? String(item.currentItem) : item.artikel ? String(item.artikel) : undefined,
          maxCapacity:  item.maxCapacity ? Number(item.maxCapacity) : undefined,
          currentOccupancy: item.currentOccupancy ? Number(item.currentOccupancy) : undefined,
        }));
        setParsed(locs);
      } else {
        const locs = parseCSV(text);
        if (!locs.length) { setError('Keine gültigen Zeilen gefunden. Prüfe Trennzeichen (;  oder ,) und Spaltenköpfe.'); return; }
        setParsed(locs);
      }
    } catch (e) {
      setError(`Parse-Fehler: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const handleImport = () => {
    if (!parsed?.length) return;
    const nodes = buildNodes(parsed);
    onImport(nodes);
    onClose();
  };

  const loadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setMode(f.name.endsWith('.json') ? 'json' : 'csv');
    const reader = new FileReader();
    reader.onload = (ev) => setText(ev.target?.result as string);
    reader.readAsText(f);
    e.target.value = '';
  };

  const inputSt: React.CSSProperties = {
    width: '100%', padding: '6px 9px', borderRadius: 6,
    border: '1px solid #e2e8f0', fontSize: 12, color: '#334155',
    background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif',
    boxSizing: 'border-box',
  };

  const CSV_EXAMPLE = `Platz-ID;Zone;Gasse;Regal;Ebene;Platz;Typ;Status;Max-Kap
A-01-01-01;HRL;A;01;01;01;Palettenplatz;belegt;2
A-01-01-02;HRL;A;01;01;02;Palettenplatz;frei;2
B-02-03-01;HRL;B;02;03;01;Regalfach;belegt;5
K-01-01-01;KOM;K;01;01;01;Kommissionierplatz;frei;10`;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <div style={{
        background: 'white', borderRadius: 14,
        boxShadow: '0 24px 64px rgba(0,0,0,0.2)',
        width: 640, maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid #f1f5f9',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #0f172a, #1e3a5f)',
        }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'white' }}>Stammdaten Import</div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
              Lagerzonen & Lagerplätze aus CSV oder JSON importieren
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4, borderRadius: 6 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
          {/* Mode + File */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 14, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>
                Format
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['csv', 'json'] as const).map((m) => (
                  <button key={m} onClick={() => setMode(m)} style={{
                    padding: '5px 14px', borderRadius: 6, border: `1px solid ${mode === m ? '#3b82f6' : '#e2e8f0'}`,
                    background: mode === m ? '#eff6ff' : 'white', color: mode === m ? '#2563eb' : '#64748b',
                    fontSize: 12, fontWeight: mode === m ? 700 : 400, cursor: 'pointer',
                    fontFamily: 'Inter, system-ui, sans-serif',
                  }}>
                    {m.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={() => fileRef.current?.click()} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
              borderRadius: 7, border: '1px solid #e2e8f0', background: '#f8fafc',
              color: '#475569', fontSize: 12, cursor: 'pointer', fontWeight: 500,
              fontFamily: 'Inter, system-ui, sans-serif',
            }}>
              <Upload size={13} /> Datei laden
            </button>
            <input ref={fileRef} type="file" accept=".csv,.json,.txt" style={{ display: 'none' }} onChange={loadFile} />
          </div>

          {/* Example */}
          {mode === 'csv' && !text && (
            <div style={{
              marginBottom: 12, padding: '10px 12px',
              background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <Info size={13} color="#16a34a" />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#15803d' }}>Beispielformat (CSV)</span>
              </div>
              <pre style={{ margin: 0, fontSize: 10, color: '#166534', lineHeight: 1.5, overflowX: 'auto' }}>
                {CSV_EXAMPLE}
              </pre>
              <button onClick={() => { setText(CSV_EXAMPLE); }} style={{
                marginTop: 8, padding: '4px 10px', borderRadius: 5,
                border: '1px solid #86efac', background: 'white', color: '#16a34a',
                fontSize: 10, cursor: 'pointer', fontWeight: 600, fontFamily: 'Inter, system-ui, sans-serif',
              }}>
                Beispiel übernehmen
              </button>
            </div>
          )}

          {/* Text area */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>
              <FileText size={11} style={{ display: 'inline', marginRight: 4 }} />
              Inhalt einfügen
            </div>
            <textarea
              style={{ ...inputSt, minHeight: 160, resize: 'vertical', lineHeight: 1.5 }}
              value={text}
              onChange={(e) => { setText(e.target.value); setParsed(null); setError(''); }}
              placeholder={mode === 'csv'
                ? 'CSV einfügen (Spalten: Platz-ID, Zone, Gasse, Regal, Ebene, Platz, Typ, Status …)'
                : 'JSON Array: [{"platz_id":"A-01-01","zone":"HRL",...}]'}
              spellCheck={false}
            />
          </div>

          {/* Parse button */}
          <button onClick={handleParse} style={{
            width: '100%', padding: '8px', borderRadius: 8,
            background: '#1e293b', border: 'none', color: 'white',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'Inter, system-ui, sans-serif', marginBottom: 10,
          }}>
            Vorschau generieren
          </button>

          {/* Error */}
          {error && (
            <div style={{
              padding: '10px 12px', background: '#fff1f2', border: '1px solid #fecdd3',
              borderRadius: 8, display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 10,
            }}>
              <AlertCircle size={14} color="#e11d48" style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 12, color: '#e11d48' }}>{error}</span>
            </div>
          )}

          {/* Preview */}
          {parsed && parsed.length > 0 && (
            <div style={{
              padding: '12px', background: '#f0fdf4', border: '1px solid #bbf7d0',
              borderRadius: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <CheckCircle2 size={15} color="#16a34a" />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#15803d' }}>
                  {parsed.length} Lagerplätze erkannt · {[...new Set(parsed.map(l => l.zone))].length} Zone(n)
                </span>
              </div>

              {/* Zone summary */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {[...new Set(parsed.map(l => l.zone))].map(z => {
                  const cnt = parsed.filter(l => l.zone === z).length;
                  return (
                    <span key={z} style={{
                      padding: '2px 10px', borderRadius: 10,
                      background: 'white', border: '1px solid #86efac',
                      fontSize: 11, color: '#166534', fontWeight: 600,
                    }}>
                      {z} ({cnt})
                    </span>
                  );
                })}
              </div>

              {/* Preview table */}
              <div style={{ overflow: 'auto', maxHeight: 120 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
                  <thead>
                    <tr style={{ background: '#dcfce7' }}>
                      {['Platz-ID', 'Zone', 'Gasse', 'Regal', 'Typ', 'Status'].map(h => (
                        <th key={h} style={{ padding: '4px 8px', textAlign: 'left', fontWeight: 700, color: '#15803d', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.slice(0, 8).map((loc, i) => (
                      <tr key={i} style={{ borderTop: '1px solid #dcfce7' }}>
                        <td style={{ padding: '3px 8px', fontWeight: 600, color: '#1e293b' }}>{loc.locationCode}</td>
                        <td style={{ padding: '3px 8px', color: '#334155' }}>{loc.zone}</td>
                        <td style={{ padding: '3px 8px', color: '#64748b' }}>{loc.aisle || '–'}</td>
                        <td style={{ padding: '3px 8px', color: '#64748b' }}>{loc.shelf || '–'}</td>
                        <td style={{ padding: '3px 8px', color: '#64748b' }}>{loc.locationType || '–'}</td>
                        <td style={{ padding: '3px 8px' }}>
                          <span style={{
                            padding: '1px 6px', borderRadius: 8, fontSize: 9, fontWeight: 700,
                            background: loc.locationStatus === 'frei' ? '#f0fdf4' : loc.locationStatus === 'belegt' ? '#f0f9ff' : '#fef2f2',
                            color: loc.locationStatus === 'frei' ? '#16a34a' : loc.locationStatus === 'belegt' ? '#0369a1' : '#dc2626',
                          }}>
                            {loc.locationStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {parsed.length > 8 && (
                      <tr><td colSpan={6} style={{ padding: '4px 8px', color: '#94a3b8', fontStyle: 'italic' }}>… und {parsed.length - 8} weitere</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 20px', borderTop: '1px solid #f1f5f9',
          display: 'flex', gap: 10, justifyContent: 'flex-end',
          background: '#f8fafc',
        }}>
          <button onClick={onClose} style={{
            padding: '8px 18px', borderRadius: 7, border: '1px solid #e2e8f0',
            background: 'white', color: '#475569', fontSize: 13, cursor: 'pointer',
            fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 500,
          }}>
            Abbrechen
          </button>
          <button
            onClick={handleImport}
            disabled={!parsed || parsed.length === 0}
            style={{
              padding: '8px 22px', borderRadius: 7, border: 'none',
              background: parsed && parsed.length > 0 ? '#1e293b' : '#e2e8f0',
              color: parsed && parsed.length > 0 ? 'white' : '#94a3b8',
              fontSize: 13, fontWeight: 700, cursor: parsed && parsed.length > 0 ? 'pointer' : 'not-allowed',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            {parsed ? `${parsed.length} Lagerplätze importieren` : 'Importieren'}
          </button>
        </div>
      </div>
    </div>
  );
};
