import { useMemo } from 'react';
import { useAppState } from '@/context/AppContext';
import {
  FACILITY_TYPE_COLORS,
  FACILITY_TYPE_LABELS,
  FACILITY_TYPE_ORDER,
} from '@/lib/facilityStyles';

const COLORS = [
  'rgba(255, 245, 157, 0.60)',
  'rgba(255, 224, 130, 0.60)',
  'rgba(255, 183, 77, 0.60)',
  'rgba(255, 138, 101, 0.60)',
  'rgba(239, 83, 80, 0.60)',
  'rgba(173, 20, 87, 0.60)',
];

const BORDER_COLORS = [
  '#fff59d',
  '#ffe082',
  '#ffb74d',
  '#ff8a65',
  '#ef5350',
  '#ad1457',
];

function formatRange(value: number, isTime: boolean) {
  if (isTime) return `${Math.round(value / 60)} min`;
  const km = value / 1000;
  return `${Number.isInteger(km) ? km : km.toFixed(1)} km`;
}

export function MapLegend() {
  const { state } = useAppState();

  const rangeValues = useMemo(() => {
    const features = state.analysisResult?.isochrones?.features || [];
    const values = features
      .map((f: any) => Number(f.properties?.value))
      .filter((v) => Number.isFinite(v) && v > 0);
    return [...new Set(values)].sort((a, b) => a - b);
  }, [state.analysisResult]);

  const facilityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const f of state.facilities) counts[f.type] = (counts[f.type] || 0) + 1;
    return counts;
  }, [state.facilities]);

  const showRanges = state.showIsochrones && rangeValues.length > 0;
  const presentTypes = FACILITY_TYPE_ORDER.filter((t) => facilityCounts[t]);
  const showFacilities = state.showFacilities && presentTypes.length > 0;

  if (!showRanges && !showFacilities) return null;

  const isTime = state.analysisType === 'time';

  return (
    <div className="absolute bottom-6 left-4 z-[1000] bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-lg p-3 min-w-[130px] max-w-[min(60vw,220px)] max-h-[45vh] overflow-y-auto">
      {showRanges && (
        <div>
          <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {isTime ? 'Travel time' : 'Travel distance'}
          </div>
          <div className="space-y-1">
            {rangeValues.map((val, i) => {
              const idx = Math.min(i, COLORS.length - 1);
              return (
                <div key={val} className="flex items-center gap-2">
                  <div
                    className="w-4 h-3 rounded-sm border shrink-0"
                    style={{ backgroundColor: COLORS[idx], borderColor: BORDER_COLORS[idx] }}
                  />
                  <span className="text-xs text-foreground">{formatRange(val, isTime)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showFacilities && (
        <div className={showRanges ? 'mt-3 pt-3 border-t border-border' : ''}>
          <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Facilities
          </div>
          <div className="space-y-1">
            {presentTypes.map((type) => (
              <div key={type} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full border-2 border-white shadow shrink-0"
                  style={{ backgroundColor: FACILITY_TYPE_COLORS[type] }}
                />
                <span className="text-xs text-foreground flex-1">{FACILITY_TYPE_LABELS[type]}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{facilityCounts[type]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
