import { useMemo } from 'react';
import * as THREE from 'three';
import { latLonToMapXY, latLonToMercatorXY, mapXYToLatLon } from '../utils/geo';

export default function FlatMapView({ regions, nearest, selectedLocation, toggles, onSelectLocation, projection }) {
  const width = 1200;
  const height = 600;
  const project = projection === 'mercator' ? latLonToMercatorXY : latLonToMapXY;
  const backgroundSrc = useMemo(() => createMapBackground(projection, width, height), [projection]);

  function handleMapClick(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const y = ((e.clientY - rect.top) / rect.height) * height;

    const { lat, lon } = mapXYToLatLon(x, y, width, height, projection);
    onSelectLocation({ lat, lon, label: `Map Selection (${lat.toFixed(2)}, ${lon.toFixed(2)})` });
  }

  return (
    <div className="w-full h-full rounded-3xl overflow-hidden glass relative">
      <img src={backgroundSrc} alt="World map" className="w-full h-full object-cover" onClick={handleMapClick} />

      {toggles.showRegions &&
        regions.map((r) => {
          const p = project(r.lat, r.lon, width, height);
          return (
            <div
              key={r.code}
              className="absolute w-2 h-2 rounded-full bg-cyan-300"
              style={{ left: `${(p.x / width) * 100}%`, top: `${(p.y / height) * 100}%`, transform: 'translate(-50%, -50%)' }}
              title={r.name}
            />
          );
        })}

      {nearest.map((r) => {
        const p = project(r.lat, r.lon, width, height);
        return (
          <div
            key={`near-${r.code}`}
            className="absolute"
            style={{ left: `${(p.x / width) * 100}%`, top: `${(p.y / height) * 100}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="marker-pulse w-4 h-4 rounded-full bg-cyan-300/30 absolute -left-2 -top-2" />
            <div className="w-3 h-3 rounded-full bg-emerald-300 border border-white/60" />
          </div>
        );
      })}

      {selectedLocation && (() => {
        const p = project(selectedLocation.lat, selectedLocation.lon, width, height);
        return (
          <div
            className="absolute"
            style={{ left: `${(p.x / width) * 100}%`, top: `${(p.y / height) * 100}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="w-4 h-4 rounded-full bg-amber-300 border border-white" />
          </div>
        );
      })()}
    </div>
  );
}

function createMapBackground(projection, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Ocean background.
  const ocean = ctx.createLinearGradient(0, 0, 0, height);
  ocean.addColorStop(0, '#071428');
  ocean.addColorStop(0.5, '#0b2345');
  ocean.addColorStop(1, '#071427');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, width, height);

  // Latitude/longitude grid for readability.
  ctx.strokeStyle = 'rgba(120, 190, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -90; lat <= 90; lat += 30) {
    const y = projection === 'mercator'
      ? mercatorLatToY(lat, height)
      : ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Draw continent silhouettes in a stable offline way.
  ctx.fillStyle = '#1b5c36';
  drawMapLandMasses(ctx, width, height, projection);

  // Subtle vignette.
  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.2, width / 2, height / 2, Math.max(width, height) * 0.7);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  return canvas.toDataURL('image/png');
}

function mercatorLatToY(lat, height) {
  const clamped = Math.max(-85, Math.min(85, lat));
  const latRad = THREE.MathUtils.degToRad(clamped);
  const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  return (1 - mercN / Math.PI) / 2 * height;
}

function drawMapLandMasses(ctx, width, height, projection) {
  const pointToXY = (lat, lon) => {
    const x = ((lon + 180) / 360) * width;
    const y = projection === 'mercator'
      ? mercatorLatToY(lat, height)
      : ((90 - lat) / 180) * height;
    return [x, y];
  };

  const poly = (points) => {
    ctx.beginPath();
    const [x0, y0] = pointToXY(points[0][0], points[0][1]);
    ctx.moveTo(x0, y0);
    for (let i = 1; i < points.length; i += 1) {
      const [x, y] = pointToXY(points[i][0], points[i][1]);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  };

  poly([[72, -168], [58, -150], [48, -125], [32, -113], [24, -98], [18, -84], [28, -66], [42, -60], [52, -70], [61, -95], [68, -122]]);
  poly([[15, -81], [8, -78], [0, -75], [-12, -70], [-20, -60], [-30, -55], [-45, -62], [-54, -72], [-20, -48], [-5, -58]]);
  poly([[84, -52], [75, -38], [64, -18], [56, -28], [58, -45]]);
  poly([[72, -10], [55, -5], [45, 5], [35, 15], [25, 10], [18, 0], [30, -10], [45, -15], [58, -12]]);
  poly([[38, -18], [28, -10], [10, -5], [-12, 5], [-20, 20], [0, 35], [18, 42], [32, 25], [40, 8]]);
  poly([[60, 60], [52, 70], [40, 80], [24, 100], [20, 120], [16, 140], [10, 132], [18, 104], [30, 88], [44, 76]]);
  poly([[10, 20], [0, 15], [-10, 24], [-20, 34], [-28, 22], [-35, 15], [-28, 0], [-12, -5], [0, 5]]);
  poly([[-35, 10], [-28, 20], [-22, 30], [-15, 35], [-8, 40], [2, 38], [5, 52], [-3, 64], [-15, 62], [-24, 50], [-31, 32]]);
  poly([[18, 34], [24, 44], [30, 50], [38, 52], [35, 64], [28, 72], [18, 66], [13, 54]]);
  poly([[35, 45], [42, 53], [48, 62], [54, 72], [49, 82], [40, 76], [34, 64]]);
  poly([[-45, 110], [-35, 120], [-24, 132], [-18, 145], [-28, 152], [-38, 140], [-44, 126]]);
}
