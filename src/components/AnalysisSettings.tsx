import {
  Bike,
  Car,
  Clock,
  Footprints,
  Loader2,
  Play,
  Ruler,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useAppState } from '@/context/AppContext';
import { useAnalysis } from '@/hooks/useAnalysis';
import { bandColor } from '@/lib/isochroneStyles';

import type {
  AnalysisType,
  TransportProfile,
} from '@/types/health';

const transportModes: Array<{
  id: TransportProfile;
  icon: typeof Car;
  label: string;
}> = [
  {
    id: 'foot-walking',
    icon: Footprints,
    label: 'Walking',
  },
  {
    id: 'cycling-regular',
    icon: Bike,
    label: 'Cycling',
  },
  {
    id: 'driving-car',
    icon: Car,
    label: 'Driving',
  },
];

const TIME_OPTIONS = [
  10,
  20,
  30,
  40,
  50,
  60,
];

const DISTANCE_OPTIONS = [
  1,
  2,
  3,
  4,
  5,
  6,
];

export function AnalysisSettings() {
  const {
    state,
    dispatch,
  } = useAppState();

  return (
    <div className="space-y-4 p-3">
      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        Analysis Settings
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Transport Mode
        </label>

        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          {transportModes.map(
            ({
              id,
              icon: Icon,
              label,
            }) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'SET_TRANSPORT',
                    payload: id,
                  })
                }
                className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-md text-xs font-medium transition-colors ${
                  state.transportProfile === id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Analysis Type
        </label>

        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          {[
            {
              id: 'time' as AnalysisType,
              icon: Clock,
              label: 'Time',
            },
            {
              id: 'distance' as AnalysisType,
              icon: Ruler,
              label: 'Distance',
            },
          ].map(
            ({
              id,
              icon: Icon,
              label,
            }) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'SET_ANALYSIS_TYPE',
                    payload: id,
                  })
                }
                className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-md text-xs font-medium transition-colors ${
                  state.analysisType === id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Range Bands (
          {state.analysisType === 'time'
            ? 'minutes'
            : 'km'}
          )
        </label>

        <div className="flex flex-wrap gap-1.5">
          {(
            state.analysisType === 'time'
              ? TIME_OPTIONS
              : DISTANCE_OPTIONS
          ).map((value) => {
            const targetValue =
              state.analysisType === 'time'
                ? value * 60
                : value * 1000;

            const thresholds =
              state.analysisType === 'time'
                ? state.timeThresholds
                : state.distanceThresholds;

            const isActive =
              thresholds.includes(
                targetValue,
              );

            const activeSorted = [...thresholds].sort((a, b) => a - b);
            const swatch = isActive
              ? bandColor(activeSorted.indexOf(targetValue), activeSorted.length)
              : null;

            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  const actionType =
                    state.analysisType ===
                    'time'
                      ? 'SET_THRESHOLDS'
                      : 'SET_DISTANCE_THRESHOLDS';

                  if (isActive) {
                    const next =
                      thresholds.filter(
                        (threshold) =>
                          threshold !==
                          targetValue,
                      );

                    if (next.length > 0) {
                      dispatch({
                        type: actionType,
                        payload: next,
                      });
                    }

                    return;
                  }

                  dispatch({
                    type: actionType,
                    payload: [
                      ...thresholds,
                      targetValue,
                    ].sort(
                      (a, b) => a - b,
                    ),
                  });
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary border-primary/30'
                    : 'bg-secondary text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                {swatch && (
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: swatch }}
                  />
                )}
                {value}{' '}
                {state.analysisType ===
                'time'
                  ? 'min'
                  : 'km'}
              </button>
            );
          })}
        </div>
      </div>

      {state.analysisPoint ? (
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary/5 border border-primary/15">
          <svg width="10" height="13" viewBox="0 0 34 44" aria-hidden="true" className="shrink-0">
            <path d="M17 1C8.2 1 1.5 7.6 1.5 15.8C1.5 26.5 13 38.5 16 42.6a1.2 1.2 0 0 0 2 0C21 38.5 32.5 26.5 32.5 15.8C32.5 7.6 25.8 1 17 1Z" fill="#e11d48" />
            <circle cx="17" cy="15.5" r="5.5" fill="#fff" />
          </svg>

          <span className="text-[11px] font-medium text-primary">
            Selected location
          </span>
        </div>
      ) : (
        <p className="text-[10px] text-muted-foreground text-center">
          Click the map or search for a
          place to begin.
        </p>
      )}
    </div>
  );
}

export function StickyAnalyzeButton() {
  const {
    state,
  } = useAppState();

  const {
    runAnalysis,
  } = useAnalysis();

  const handleAnalyze = () => {
    const point =
      state.analysisPoint ??
      state.center;

    void runAnalysis(
      point[0],
      point[1],
    );
  };

  return (
    <div className="sticky bottom-0 p-3 bg-card/95 backdrop-blur-sm border-t border-border">
      <Button
        onClick={handleAnalyze}
        disabled={state.isAnalyzing}
        className="w-full gap-2"
        size="sm"
      >
        {state.isAnalyzing ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Play className="w-4 h-4" />
        )}

        {state.isAnalyzing
          ? 'Analyzing accessibility…'
          : 'Analyze Accessibility'}
      </Button>
    </div>
  );
}
