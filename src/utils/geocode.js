// Optional OpenCage lookup. Add VITE_OPENCAGE_API_KEY in .env to enable.
export async function geocode(query) {
  const apiKey = import.meta.env.VITE_OPENCAGE_API_KEY;
  if (!apiKey) return null;

  const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(query)}&key=${apiKey}&limit=1`;
  const resp = await fetch(url);
  if (!resp.ok) return null;

  const data = await resp.json();
  const item = data?.results?.[0];
  if (!item?.geometry) return null;

  return {
    lat: item.geometry.lat,
    lon: item.geometry.lng,
    label: item.formatted || query,
  };
}
