import { useMemo, useState } from 'react';
import { parseCoordinateInput } from '../utils/geo';
import { geocode } from '../utils/geocode';

export default function SearchBar({ regions, onSelectLocation }) {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (q.length < 2) return [];
    return regions
      .filter(
        (r) =>
          r.code.includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.geo.toLowerCase().includes(q) ||
          r.azs.some((z) => z.includes(q)),
      )
      .slice(0, 8);
  }, [regions, value]);

  async function submit() {
    const coord = parseCoordinateInput(value);
    if (coord) {
      onSelectLocation(coord);
      return;
    }

    const directRegion = regions.find(
      (r) => r.code.toLowerCase() === value.toLowerCase() || r.name.toLowerCase() === value.toLowerCase(),
    );
    if (directRegion) {
      onSelectLocation({ lat: directRegion.lat, lon: directRegion.lon, label: directRegion.name });
      return;
    }

    setLoading(true);
    const external = await geocode(value);
    setLoading(false);
    if (external) onSelectLocation(external);
  }

  return (
    <div className="glass rounded-full p-2 flex items-center gap-2 w-full max-w-3xl">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        placeholder="Search city, country, AWS region code, or lat,lon"
        className="flex-1 bg-transparent outline-none px-4 py-2 text-sm text-cyan-50"
      />
      <button
        onClick={submit}
        className="rounded-full px-4 py-2 text-xs font-semibold bg-cyan-500/30 hover:bg-cyan-400/40 border border-cyan-300/40"
      >
        {loading ? 'Searching...' : 'Search'}
      </button>
      {suggestions.length > 0 && (
        <div className="glass absolute top-16 left-0 right-0 rounded-2xl p-2 z-50 max-h-72 overflow-auto ui-scroll">
          {suggestions.map((s) => (
            <button
              key={s.code}
              onClick={() => {
                setValue(s.code);
                onSelectLocation({ lat: s.lat, lon: s.lon, label: s.name });
              }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-cyan-400/10 flex justify-between text-sm"
            >
              <span>{s.name}</span>
              <span className="text-cyan-300">{s.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
