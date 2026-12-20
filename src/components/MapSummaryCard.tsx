import { useMemo } from 'react';
import { HeartPulse } from 'lucide-react';
import { useAppState } from '@/context/AppContext';

const MODE_LABEL = {
  'foot-walking': 'walk',
  'cycling-regular': 'cycle',
  'driving-car': 'drive',
} as const;

export function MapSummaryCard() {
  const { state } = useAppState();

  const info = useMemo(() => {
    const iso = state.analysisResult?.isochrones?.features ?? [];
    const values = iso
      .map((f: any) => Number(f.properties?.value))
      .filter((v) => Number.isFinite(v) && v > 0);
    if (!values.length) return null;
    const max = Math.max(...values);
    const inRange =
      state.analysisResult?.nearbyFacilities ??
      state.facilities.filter((f) => f.insideOutermostIsochrone);
    const total = inRange.length;
    const hospitals = inRange.filter((f) => f.type === 'hospital').length;
    const isTime = state.analysisType === 'time';
    const range = isTime
      ? `${Math.round(max / 60)} min`
      : `${Number.isInteger(max / 1000) ? max / 1000 : (max / 1000).toFixed(1)} km`;
    return { total, hospitals, range, isTime };
  }, [state.analysisResult, state.facilities, state.analysisType]);

  if (!info || state.isAnalyzing) return null;
  const mode = MODE_LABEL[state.transportProfile] ?? 'travel';

  return (
    <div className="absolute top-3 left-14 z-[1000] bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-lg px-3.5 py-2.5 flex items-center gap-3 max-w-[min(70vw,360px)]">
      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
        <HeartPulse className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold text-foreground leading-tight">
          {info.total.toLocaleString()} facilities within {info.range}
          {info.isTime ? ` ${mode}` : ''}
        </div>
        <div className="text-[11px] text-muted-foreground leading-tight mt-0.5">
          {info.hospitals.toLocaleString()} {info.hospitals === 1 ? 'hospital' : 'hospitals'} in range
        </div>
      </div>
    </div>
  );
}
