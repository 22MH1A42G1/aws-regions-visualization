import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, QuadraticBezierLine, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { latLonToVector3, vector3ToLatLon } from '../utils/geo';

export default function EarthScene({
  regions,
  nearest,
  selectedLocation,
  toggles,
  onSelectLocation,
}) {
  return (
    <Canvas camera={{ position: [0, 0, 2.6], fov: 45 }} gl={{ antialias: true }}>
      <color attach="background" args={['#02060f']} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[6, 3, 6]} intensity={1.6} />
      <directionalLight position={[-4, -2, -5]} intensity={0.4} color="#6aa5ff" />

      <Stars radius={70} depth={40} count={5000} factor={3} fade />

      <EarthMesh toggles={toggles} onSelectLocation={onSelectLocation} selectedLocation={selectedLocation} />
      {toggles.showRegions && <RegionMarkers regions={regions} nearest={nearest} showAzs={toggles.showAzs} />}
      {toggles.showArcs && <RegionArcs regions={nearest} />}

      <CameraRig selectedLocation={selectedLocation} autoRotate={toggles.autoRotate} />
    </Canvas>
  );
}

function CameraRig({ selectedLocation, autoRotate }) {
  const controlsRef = useRef();
  const { camera } = useThree();
  const targetPosition = useRef(new THREE.Vector3(0, 0, 0));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (!selectedLocation) {
      targetPosition.current.set(0, 0, 2.6);
      targetLookAt.current.set(0, 0, 0);
      return;
    }

    const v = latLonToVector3(selectedLocation.lat, selectedLocation.lon, 1.2);
    const cameraV = v.clone().normalize().multiplyScalar(2.0);
    targetPosition.current.copy(cameraV);
    targetLookAt.current.copy(v.clone().normalize().multiplyScalar(0.8));
  }, [selectedLocation]);

  useFrame(() => {
    camera.position.lerp(targetPosition.current, 0.05);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLookAt.current, 0.08);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan
      enableZoom
      autoRotate={autoRotate}
      autoRotateSpeed={0.35}
      minDistance={1.45}
      maxDistance={4.2}
    />
  );
}

function EarthMesh({ toggles, onSelectLocation, selectedLocation }) {
  const dayMap = useMemo(() => createEarthDayTexture(), []);
  const nightMap = useMemo(() => createNightTexture(), []);
  const cloudMap = useMemo(() => createCloudTexture(), []);
  const earthRef = useRef();
  const cloudRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cloudRef.current) cloudRef.current.rotation.y = t * 0.02;
  });

  function onEarthClick(e) {
    // Convert clicked 3D point to geographic coordinates.
    const { lat, lon } = vector3ToLatLon(e.point);
    onSelectLocation({ lat, lon, label: `Clicked (${lat.toFixed(2)}, ${lon.toFixed(2)})` });
  }

  return (
    <group>
      <mesh ref={earthRef} onClick={onEarthClick}>
        <sphereGeometry args={[1, 96, 96]} />
        <meshStandardMaterial
          map={dayMap}
          emissiveMap={nightMap}
          emissive={'#1d3a66'}
          emissiveIntensity={0.35}
          metalness={0.05}
          roughness={0.8}
        />
      </mesh>

      {toggles.showClouds && (
        <mesh ref={cloudRef}>
          <sphereGeometry args={[1.015, 64, 64]} />
          <meshPhongMaterial map={cloudMap} transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}

      <mesh>
        <sphereGeometry args={[1.08, 64, 64]} />
        <meshBasicMaterial color="#38a8ff" transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>

      {selectedLocation && (
        <mesh position={latLonToVector3(selectedLocation.lat, selectedLocation.lon, 1.02)}>
          <sphereGeometry args={[0.015, 16, 16]} />
          <meshBasicMaterial color="#ffd66e" />
        </mesh>
      )}
    </group>
  );
}

function makeTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function createEarthDayTexture() {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const ocean = ctx.createLinearGradient(0, 0, 0, height);
  ocean.addColorStop(0, '#061429');
  ocean.addColorStop(0.5, '#0b2345');
  ocean.addColorStop(1, '#071429');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, width, height);

  // Soft cloud-like ocean texture so the globe feels alive without needing remote assets.
  for (let i = 0; i < 140; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = 2 + Math.random() * 18;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, 'rgba(80, 150, 255, 0.1)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized continent masses. This is intentionally subtle and stable offline.
  ctx.fillStyle = '#184d2d';
  drawLandMasses(ctx, width, height);

  // Ice caps.
  const topIce = ctx.createLinearGradient(0, 0, 0, height * 0.12);
  topIce.addColorStop(0, 'rgba(235, 248, 255, 0.95)');
  topIce.addColorStop(1, 'rgba(235, 248, 255, 0)');
  ctx.fillStyle = topIce;
  ctx.fillRect(0, 0, width, height * 0.08);

  const bottomIce = ctx.createLinearGradient(0, height * 0.92, 0, height);
  bottomIce.addColorStop(0, 'rgba(235, 248, 255, 0)');
  bottomIce.addColorStop(1, 'rgba(235, 248, 255, 0.95)');
  ctx.fillStyle = bottomIce;
  ctx.fillRect(0, height * 0.92, width, height * 0.08);

  return makeTexture(canvas);
}

function drawLandMasses(ctx, width, height) {
  const poly = (points) => {
    ctx.beginPath();
    ctx.moveTo(points[0][0] * width, points[0][1] * height);
    for (let i = 1; i < points.length; i += 1) {
      ctx.lineTo(points[i][0] * width, points[i][1] * height);
    }
    ctx.closePath();
    ctx.fill();
  };

  // North America
  poly([[0.11, 0.16], [0.18, 0.11], [0.28, 0.12], [0.33, 0.17], [0.35, 0.25], [0.31, 0.33], [0.23, 0.37], [0.18, 0.36], [0.13, 0.29], [0.10, 0.22]]);
  // South America
  poly([[0.24, 0.52], [0.30, 0.52], [0.33, 0.58], [0.33, 0.67], [0.29, 0.77], [0.24, 0.79], [0.20, 0.70], [0.20, 0.59]]);
  // Greenland
  poly([[0.24, 0.08], [0.30, 0.07], [0.32, 0.12], [0.29, 0.16], [0.24, 0.15]]);
  // Europe / Africa / Asia combined stylization
  poly([[0.43, 0.15], [0.52, 0.12], [0.61, 0.13], [0.70, 0.17], [0.75, 0.24], [0.73, 0.31], [0.67, 0.36], [0.60, 0.35], [0.56, 0.41], [0.52, 0.47], [0.46, 0.55], [0.43, 0.46], [0.41, 0.36], [0.41, 0.25]]);
  // Africa lower mass
  poly([[0.46, 0.42], [0.52, 0.44], [0.55, 0.51], [0.54, 0.62], [0.50, 0.70], [0.47, 0.69], [0.44, 0.60], [0.43, 0.50]]);
  // India / SE Asia
  poly([[0.60, 0.36], [0.64, 0.35], [0.66, 0.41], [0.64, 0.48], [0.61, 0.49], [0.58, 0.44]]);
  poly([[0.67, 0.37], [0.71, 0.39], [0.73, 0.46], [0.70, 0.51], [0.66, 0.49], [0.65, 0.42]]);
  // Japan / Australia
  poly([[0.78, 0.22], [0.81, 0.19], [0.83, 0.24], [0.81, 0.29], [0.78, 0.29]]);
  poly([[0.70, 0.58], [0.78, 0.56], [0.83, 0.61], [0.81, 0.70], [0.75, 0.73], [0.69, 0.67], [0.68, 0.61]]);
  // British Isles and Iberia
  poly([[0.44, 0.15], [0.46, 0.13], [0.47, 0.17], [0.45, 0.19]]);
  poly([[0.42, 0.21], [0.45, 0.20], [0.46, 0.26], [0.43, 0.28]]);
}

function createNightTexture() {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(0, 0, 0, 1)';
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 1800; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const intensity = 0.25 + Math.random() * 0.75;
    ctx.fillStyle = `rgba(255, 220, 160, ${0.10 + intensity * 0.55})`;
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }

  return makeTexture(canvas);
}

function createCloudTexture() {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < 90; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const rx = 20 + Math.random() * 80;
    const ry = 10 + Math.random() * 30;
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(240, 245, 255, 0.22)');
    g.addColorStop(0.6, 'rgba(240, 245, 255, 0.08)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx / ry, 1);
    ctx.beginPath();
    ctx.arc(0, 0, ry, 0, Math.PI * 2);
    ctx.restore();
    ctx.fill();
  }

  return makeTexture(canvas);
}

function RegionMarkers({ regions, nearest, showAzs }) {
  const nearestCodes = useMemo(() => new Set(nearest.map((r) => r.code)), [nearest]);

  return (
    <group>
      {regions.map((r) => {
        const isNear = nearestCodes.has(r.code);
        const pos = latLonToVector3(r.lat, r.lon, 1.02);

        return (
          <group key={r.code} position={pos}>
            <mesh>
              <sphereGeometry args={[isNear ? 0.014 : 0.01, 12, 12]} />
              <meshBasicMaterial color={isNear ? '#70ffcb' : '#4ac4ff'} />
            </mesh>

            {isNear && (
              <mesh>
                <ringGeometry args={[0.02, 0.03, 32]} />
                <meshBasicMaterial color="#70ffcb" transparent opacity={0.55} side={THREE.DoubleSide} />
              </mesh>
            )}

            {showAzs &&
              r.azs.map((az, i) => {
                const offset = new THREE.Vector3(
                  (Math.sin(i * 2.1) * 0.018),
                  (Math.cos(i * 2.2) * 0.018),
                  (Math.sin(i * 1.7) * 0.018),
                );
                return (
                  <mesh key={az} position={offset}>
                    <sphereGeometry args={[0.004, 8, 8]} />
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
                  </mesh>
                );
              })}
          </group>
        );
      })}
    </group>
  );
}

function RegionArcs({ regions }) {
  if (regions.length < 2) return null;

  const center = regions[0];
  return (
    <group>
      {regions.slice(1).map((r) => {
        const start = latLonToVector3(center.lat, center.lon, 1.02);
        const end = latLonToVector3(r.lat, r.lon, 1.02);
        const mid = start.clone().add(end).normalize().multiplyScalar(1.35);
        return (
          <QuadraticBezierLine
            key={`${center.code}-${r.code}`}
            start={start}
            end={end}
            mid={mid}
            color="#4cd3ff"
            lineWidth={1}
            transparent
            opacity={0.5}
          />
        );
      })}
    </group>
  );
}
