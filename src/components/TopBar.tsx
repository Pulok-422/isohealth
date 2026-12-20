import {
  MapPin,
  Search,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { useAppState } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { toast } from 'sonner';

type ReverseGeocodeResult = {
  address?: {
    suburb?: string;
    neighbourhood?: string;
    quarter?: string;
    village?: string;
    town?: string;
    city?: string;
    municipality?: string;
    county?: string;
    state_district?: string;
    state?: string;
    country?: string;
  };
  display_name?: string;
};

function pickReadableAreaName(data: ReverseGeocodeResult | null) {
  if (!data) return '';

  const address = data.address ?? {};

  const primary =
    address.suburb ||
    address.neighbourhood ||
    address.quarter ||
    address.village ||
    address.town ||
    address.city ||
    address.municipality ||
    address.county;

  const secondary =
    address.city ||
    address.town ||
    address.municipality ||
    address.state_district ||
    address.state;

  const country = address.country;

  const parts = [primary, secondary, country].filter(
    (value, index, arr) => value && arr.indexOf(value) === index
  );

  if (parts.length > 0) return parts.join(', ');
  return data.display_name || '';
}

export function TopBar() {
  const { state, dispatch } = useAppState();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationLabel, setLocationLabel] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]); // Track suggestions
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!searchWrapRef.current) return;
      if (!searchWrapRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }

    if (searchOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [searchOpen]);

  const reverseGeocode = useCallback(async (lat: number, lon: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
      );

      if (!res.ok) throw new Error('Reverse geocoding failed');

      const data = (await res.json()) as ReverseGeocodeResult;
      const readable = pickReadableAreaName(data);

      if (readable) {
        setLocationLabel(readable);
      } else {
        setLocationLabel('');
      }
    } catch {
      setLocationLabel('');
    }
  }, []);

  // Fetch suggestions as the user types
  const handleSearchInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (query.trim().length > 2) {  // Fetch suggestions when input length > 2
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
        );
        const data = await res.json();
        setSuggestions(data); // Update the suggestions state
      } catch {
        setSuggestions([]); // Reset if there's an error
      }
    } else {
      setSuggestions([]); // Clear suggestions if query is too short
    }
  };

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&limit=1`
      );
      const data = await res.json();

      if (data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const latNum = parseFloat(lat);
        const lonNum = parseFloat(lon);

        dispatch({ type: 'SET_CENTER', payload: [latNum, lonNum] });
        dispatch({ type: 'SET_ZOOM', payload: 13 });
        dispatch({ type: 'SET_ANALYSIS_POINT', payload: [latNum, lonNum] });

        setLocationLabel(display_name || '');
        toast.success(`Location set: ${display_name?.split(',').slice(0, 2).join(', ') || 'Selected'}`);
        setSearchOpen(false);
        setSearchQuery(display_name || searchQuery);
      } else {
        toast.error('No matching location found. Try a different search term.');
      }
    } catch {
      toast.error('Search failed');
    }
  }, [searchQuery, dispatch]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
    if (e.key === 'Escape') setSearchOpen(false);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        dispatch({ type: 'SET_CENTER', payload: [latitude, longitude] });
        dispatch({ type: 'SET_ZOOM', payload: 14 });
        dispatch({ type: 'SET_ANALYSIS_POINT', payload: [latitude, longitude] });

        await reverseGeocode(latitude, longitude);

        setLocating(false);
        toast.success('Detected your current location');
      },
      () => {
        setLocating(false);
        toast.error('Could not get your location');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleReset = () => {
    dispatch({ type: 'RESET_ANALYSIS' });
    setSearchQuery('');
    setLocationLabel('');
    toast.success('Analysis cleared');
  };

  const contextParts = useMemo(() => {
    const parts: string[] = [];

    if (state.analysisPoint) {
      parts.push(locationLabel || 'Selected location');
    } else {
      parts.push('No location selected');
    }

    const mode = state.transportProfile.replace('-', ' ');
    parts.push(mode.charAt(0).toUpperCase() + mode.slice(1));

    if (state.analysisType === 'time' && state.timeThresholds.length) {
      const maxBand = Math.max(...state.timeThresholds) / 60;
      parts.push(`${maxBand} min`);
    }

    if (state.analysisType === 'distance' && state.distanceThresholds.length) {
      const maxBand = Math.max(...state.distanceThresholds) / 1000;
      parts.push(`${maxBand} km`);
    }

    if (state.isAnalyzing) {
      parts.push('Analyzing...');
    }

    return parts;
  }, [
    state.analysisPoint,
    state.transportProfile,
    state.analysisType,
    state.timeThresholds,
    state.distanceThresholds,
    state.isAnalyzing,
    locationLabel,
  ]);

  return (
    <header className="bg-card border-b border-border shadow-sm z-50 relative">
      <div className="h-14 px-3 md:px-5 flex items-center gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center overflow-hidden shrink-0">
            <img
              src="/iso (2).png"
              alt="iso-Health logo"
              className="w-full h-full object-contain scale-125"
            />
          </div>

          <div className="flex flex-col leading-none min-w-0">
            <span className="text-sm font-semibold text-foreground tracking-tight">
              isoHealth
            </span>
            <div className="mt-1 flex items-center gap-1 min-w-0 max-w-[220px] sm:max-w-[360px] md:max-w-[520px]">
              {contextParts.map((part, i) => (
                <span
                  key={`${part}-${i}`}
                  className={`text-[10px] leading-4 truncate ${
                    i === 0
                      ? 'text-muted-foreground min-w-0 shrink'
                      : 'px-1.5 rounded-full bg-secondary text-secondary-foreground font-medium shrink-0 whitespace-nowrap'
                  }`}
                >
                  {part}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2 pl-3 border-l border-border">
          <div className="relative" ref={searchWrapRef}>
            <Button
              size="sm"
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="h-9 w-9 p-0 rounded-lg bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground border-0 shadow-none"
              title="Search location"
              aria-label="Search location"
            >
              <Search className="w-4 h-4" />
            </Button>

            {searchOpen && (
              <div className="absolute right-full top-1/2 mr-2 -translate-y-1/2 w-[280px] sm:w-[340px] bg-card border border-border rounded-xl shadow-lg p-2 z-50">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Search location..."
                    value={searchQuery}
                    onChange={handleSearchInputChange}
                    onKeyDown={handleKeyDown}
                    className="w-full h-10 pl-9 pr-16 rounded-lg border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                  />
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 px-2.5 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
                  >
                    Go
                  </button>
                  {/* Suggestions Dropdown */}
                  {suggestions.length > 0 && (
                    <div className="absolute left-0 top-full mt-2 w-full bg-card border border-border shadow-lg rounded-lg z-50 max-h-64 overflow-y-auto">
                      {suggestions.map((suggestion: any) => (
                        <button
                          key={suggestion.place_id}
                          className="w-full text-left p-2 text-sm text-foreground hover:bg-secondary"
                          onClick={() => {
                            const latNum = parseFloat(suggestion.lat);
                            const lonNum = parseFloat(suggestion.lon);
                            if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) return;
                            dispatch({ type: 'SET_CENTER', payload: [latNum, lonNum] });
                            dispatch({ type: 'SET_ZOOM', payload: 13 });
                            dispatch({ type: 'SET_ANALYSIS_POINT', payload: [latNum, lonNum] });
                            setSearchQuery(suggestion.display_name);
                            setLocationLabel(suggestion.display_name);
                            setSuggestions([]);
                            setSearchOpen(false);
                            toast.success(`Location set: ${String(suggestion.display_name).split(',').slice(0, 2).join(', ')}`);
                          }}
                        >
                          {suggestion.display_name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <Button
            size="sm"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="h-9 px-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 border-0 shadow-none gap-1.5"
          >
            {locating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MapPin className="w-4 h-4" />
            )}
            <span className="hidden md:inline">
              {locating ? 'Locating...' : 'My Location'}
            </span>
          </Button>

          <Button
            size="sm"
            type="button"
            onClick={handleReset}
            className="h-9 w-9 p-0 rounded-lg bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground border-0 shadow-none"
            title="Reset analysis"
            aria-label="Reset analysis"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
