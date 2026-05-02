import * as THREE from 'three';

export function latLonToVector3(lat, lon, radius = 1) {
  const phi = THREE.MathUtils.degToRad(lat);
  const theta = THREE.MathUtils.degToRad(lon);

  return new THREE.Vector3(
    radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.sin(phi),
    radius * Math.cos(phi) * Math.cos(theta),
  );
}

export function vector3ToLatLon(v) {
  const n = v.clone().normalize();
  const lat = THREE.MathUtils.radToDeg(Math.asin(n.y));
  const lon = THREE.MathUtils.radToDeg(Math.atan2(n.x, n.z));
  return { lat, lon };
}

export function haversineKm(aLat, aLon, bLat, bLon) {
  const R = 6371;
  const dLat = THREE.MathUtils.degToRad(bLat - aLat);
  const dLon = THREE.MathUtils.degToRad(bLon - aLon);
  const aa =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(THREE.MathUtils.degToRad(aLat)) *
      Math.cos(THREE.MathUtils.degToRad(bLat)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
}

export function nearestRegions(regions, lat, lon, limit = 5) {
  return [...regions]
    .map((r) => ({
      ...r,
      distanceKm: haversineKm(lat, lon, r.lat, r.lon),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function latLonToMapXY(lat, lon, width, height) {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { x, y };
}

export function latLonToMercatorXY(lat, lon, width, height) {
  const x = ((lon + 180) / 360) * width;
  const latRad = THREE.MathUtils.degToRad(Math.max(-85, Math.min(85, lat)));
  const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  const y = (1 - mercN / Math.PI) / 2 * height;
  return { x, y };
}

export function mapXYToLatLon(x, y, width, height, projection = 'equirectangular') {
  const lon = (x / width) * 360 - 180;
  if (projection === 'mercator') {
    const mercY = Math.PI * (1 - (2 * y) / height);
    const lat = THREE.MathUtils.radToDeg(Math.atan(Math.sinh(mercY)));
    return { lat, lon };
  }
  const lat = 90 - (y / height) * 180;
  return { lat, lon };
}

export function parseCoordinateInput(input) {
  const m = input.trim().match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lon = Number(m[2]);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat, lon, label: `Custom (${lat.toFixed(3)}, ${lon.toFixed(3)})` };
}
