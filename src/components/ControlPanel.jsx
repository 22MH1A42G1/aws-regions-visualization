export default function ControlPanel({ toggles, setToggles, mode, setMode, mapProjection, setMapProjection }) {
  const items = [
    ['showRegions', 'Show Regions'],
    ['showAzs', 'Show AZs'],
    ['showArcs', 'Show Arcs'],
    ['autoRotate', 'Auto Rotate'],
    ['showClouds', 'Cloud Layer'],
  ];

  return (
    <div className="glass rounded-2xl p-4 w-64 space-y-3">
      <p className="text-xs tracking-[0.2em] text-cyan-200/70 uppercase">Layers & Controls</p>
      {items.map(([key, label]) => (
        <label key={key} className="flex items-center justify-between text-sm text-slate-200">
          {label}
          <input
            type="checkbox"
            checked={toggles[key]}
            onChange={(e) => setToggles((t) => ({ ...t, [key]: e.target.checked }))}
          />
        </label>
      ))}

      <div className="pt-2 border-t border-cyan-200/20">
        <p className="text-xs tracking-[0.2em] text-cyan-200/70 uppercase mb-2">Projection</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            className={`rounded-lg px-3 py-2 text-xs border ${mode === '3d' ? 'bg-cyan-400/25 border-cyan-300/50' : 'border-cyan-200/20'}`}
            onClick={() => setMode('3d')}
          >
            3D Globe
          </button>
          <button
            className={`rounded-lg px-3 py-2 text-xs border ${mode === '2d' ? 'bg-cyan-400/25 border-cyan-300/50' : 'border-cyan-200/20'}`}
            onClick={() => setMode('2d')}
          >
            2D Map
          </button>
        </div>

        {mode === '2d' && (
          <div className="mt-3 space-y-2">
            <p className="text-[11px] tracking-[0.18em] text-cyan-200/60 uppercase">2D Map Projection</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                className={`rounded-lg px-3 py-2 text-xs border ${mapProjection === 'equirectangular' ? 'bg-cyan-400/25 border-cyan-300/50' : 'border-cyan-200/20'}`}
                onClick={() => setMapProjection('equirectangular')}
              >
                Equirectangular
              </button>
              <button
                className={`rounded-lg px-3 py-2 text-xs border ${mapProjection === 'mercator' ? 'bg-cyan-400/25 border-cyan-300/50' : 'border-cyan-200/20'}`}
                onClick={() => setMapProjection('mercator')}
              >
                Mercator
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
