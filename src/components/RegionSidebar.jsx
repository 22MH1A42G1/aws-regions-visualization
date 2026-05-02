import { getRegionServiceHealth } from '../utils/services';

export default function RegionSidebar({ selectedRegion, nearestRegions, selectedLocation }) {
  const services = selectedRegion ? getRegionServiceHealth(selectedRegion.code) : [];

  return (
    <aside className="glass rounded-2xl p-4 w-[320px] max-h-[75vh] overflow-auto ui-scroll">
      <p className="text-xs tracking-[0.2em] text-cyan-200/70 uppercase mb-3">Region Details</p>

      {selectedLocation ? (
        <div className="mb-4 text-sm text-cyan-100">
          <div className="font-semibold">{selectedLocation.label}</div>
          <div className="text-xs text-cyan-200/70 mt-1">
            {selectedLocation.lat.toFixed(3)}, {selectedLocation.lon.toFixed(3)}
          </div>
        </div>
      ) : (
        <p className="text-sm text-cyan-100/70">Select a location from search or click the globe.</p>
      )}

      {selectedRegion && (
        <div className="mb-4">
          <h3 className="text-lg font-bold text-cyan-100">{selectedRegion.name}</h3>
          <div className="text-sm text-cyan-300">{selectedRegion.code}</div>
          <div className="text-xs mt-2 text-slate-300">AZ count: {selectedRegion.azs.length}</div>
          <div className="text-xs text-slate-300">Geography: {selectedRegion.geo}</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {selectedRegion.azs.map((z) => (
              <span key={z} className="text-[10px] px-2 py-1 rounded-md bg-cyan-300/10 border border-cyan-200/25">
                {z}
              </span>
            ))}
          </div>
        </div>
      )}

      {services.length > 0 && (
        <div className="mb-4">
          <p className="text-xs tracking-[0.2em] text-cyan-200/70 uppercase mb-2">Service Availability</p>
          <div className="space-y-1">
            {services.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <span>{s.name}</span>
                <span
                  className={`px-2 py-0.5 rounded-full ${
                    s.status === 'operational'
                      ? 'bg-emerald-400/15 text-emerald-300'
                      : s.status === 'degraded'
                        ? 'bg-amber-400/15 text-amber-300'
                        : 'bg-rose-400/15 text-rose-300'
                  }`}
                >
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {nearestRegions.length > 0 && (
        <div>
          <p className="text-xs tracking-[0.2em] text-cyan-200/70 uppercase mb-2">Nearby AWS Regions</p>
          <div className="space-y-2">
            {nearestRegions.map((r) => (
              <div key={r.code} className="rounded-lg border border-cyan-200/20 px-3 py-2 text-xs">
                <div className="font-semibold text-cyan-100">{r.name}</div>
                <div className="text-cyan-300">{r.code}</div>
                <div className="text-slate-300">{Math.round(r.distanceKm)} km away</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
