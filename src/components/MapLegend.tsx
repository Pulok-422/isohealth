import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { bandColor } from '@/lib/isochroneStyles';
import { useAppState } from '@/context/AppContext';
import {
  FACILITY_TYPE_COLORS,
  FACILITY_TYPE_LABELS,
  FACILITY_TYPE_ORDER,
} from '@/lib/facilityStyles';

function formatRange(value: number, isTime: boolean) {
  if (isTime) return `${Math.round(value / 60)} min`;
  const km = value / 1000;
  return `${Number.isInteger(km) ? km : km.toFixed(1)} km`;
}

export function MapLegend() {
  const { state } = useAppState();
  const [collapsed, setCollapsed] = useState(false);

  const rangeValues = useMemo(() => {
    const features = (state.analysisResult?.isochrones ?? state.previewIsochrones)?.features || [];
    const values = features
      .map((f: any) => Number(f.properties?.value))
      .filter((v) => Number.isFinite(v) && v > 0);
    return [...new Set(values)].sort((a, b) => a - b);
  }, [state.analysisResult, state.previewIsochrones]);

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
    <div className="absolute bottom-6 left-4 z-[1000] bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-lg min-w-[140px] max-w-[min(60vw,220px)] max-h-[45vh] overflow-y-auto">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-expanded={!collapsed}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors"
      >
        Legend
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${collapsed ? '-rotate-90' : ''}`} />
      </button>

      {!collapsed && (
        <div className="px-3 pb-3 space-y-3">
          {showRanges && (
            <div>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                {isTime ? 'Travel time' : 'Travel distance'}
              </div>
              <div className="space-y-1">
                {rangeValues.map((val, i) => {
                  const color = bandColor(i, rangeValues.length);
                  return (
                    <div key={val} className="flex items-center gap-2">
                      <div
                        className="relative w-4 h-3 rounded-sm border shrink-0 overflow-hidden"
                        style={{ borderColor: color }}
                      >
                        <span className="absolute inset-0" style={{ backgroundColor: color, opacity: 0.4 }} />
                      </div>
                      <span className="text-xs text-foreground">{formatRange(val, isTime)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {showFacilities && (
            <div className={showRanges ? 'pt-3 border-t border-border' : ''}>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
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

          {state.analysisPoint && (
            <div className="pt-3 border-t border-border flex items-center gap-2">
              <svg width="12" height="16" viewBox="0 0 34 44" aria-hidden="true" className="shrink-0">
                <path d="M17 1C8.2 1 1.5 7.6 1.5 15.8C1.5 26.5 13 38.5 16 42.6a1.2 1.2 0 0 0 2 0C21 38.5 32.5 26.5 32.5 15.8C32.5 7.6 25.8 1 17 1Z" fill="#e11d48" />
                <circle cx="17" cy="15.5" r="5.5" fill="#fff" />
              </svg>
              <span className="text-xs text-foreground">Selected origin</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
