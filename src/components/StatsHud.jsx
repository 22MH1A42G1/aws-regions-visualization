export default function StatsHud({ regions }) {
  const azCount = regions.reduce((acc, r) => acc + r.azs.length, 0);
  const geos = new Set(regions.map((r) => r.geo)).size;

  return (
    <div className="glass rounded-full px-5 py-3 flex items-center gap-5 text-xs">
      <Stat label="Regions" value={regions.length} />
      <Stat label="AZs" value={azCount} />
      <Stat label="Geographies" value={geos} />
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="text-center min-w-16">
      <div className="text-cyan-200 font-bold text-base leading-none">{value}</div>
      <div className="text-cyan-100/70 tracking-widest uppercase mt-1">{label}</div>
    </div>
  );
}
