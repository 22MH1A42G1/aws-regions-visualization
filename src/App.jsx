import { Suspense, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import awsRegions from './data/awsRegions.json';
import EarthScene from './components/EarthScene';
import FlatMapView from './components/FlatMapView';
import SearchBar from './components/SearchBar';
import ControlPanel from './components/ControlPanel';
import RegionSidebar from './components/RegionSidebar';
import StatsHud from './components/StatsHud';
import { nearestRegions } from './utils/geo';
import { runAppTests } from './utils/testRunner';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const [mode, setMode] = useState('3d');
  const [mapProjection, setMapProjection] = useState('equirectangular');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [toggles, setToggles] = useState({
    showRegions: true,
    showAzs: true,
    showArcs: true,
    autoRotate: true,
    showClouds: true,
  });

  const nearest = useMemo(() => {
    if (!selectedLocation) return [];
    return nearestRegions(awsRegions, selectedLocation.lat, selectedLocation.lon, 5);
  }, [selectedLocation]);

  const selectedRegion = nearest[0] || null;

  useEffect(() => {
    if (window.location.search.includes('runTests=1')) {
      runAppTests(awsRegions);
    }
  }, []);

  useEffect(() => {
    let timer = window.setTimeout(() => setSceneReady(true), 1800);
    return () => window.clearTimeout(timer);
  }, [mode]);

  return (
    <ErrorBoundary>
      <main className="relative w-full h-full overflow-hidden">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_0%,rgba(56,189,248,0.15),transparent_48%)]" />

        {!sceneReady && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md">
            <div className="glass rounded-2xl px-6 py-5 text-center shadow-2xl">
              <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-2 border-cyan-300/25 border-t-cyan-300" />
              <div className="text-sm font-semibold text-cyan-50">Loading AWS Globe</div>
              <div className="mt-1 text-xs text-cyan-100/70">Preparing textures, controls, and region data...</div>
            </div>
          </div>
        )}

        <header className="absolute top-5 left-1/2 -translate-x-1/2 z-20 w-[min(1080px,calc(100%-2rem))]">
          <div className="relative">
            <SearchBar regions={awsRegions} onSelectLocation={setSelectedLocation} />
          </div>
        </header>

        <div className="absolute left-5 top-24 z-20">
          <ControlPanel
            toggles={toggles}
            setToggles={setToggles}
            mode={mode}
            setMode={setMode}
            mapProjection={mapProjection}
            setMapProjection={setMapProjection}
          />
        </div>

        <div className="absolute right-5 top-24 z-20">
          <RegionSidebar
            selectedRegion={selectedRegion}
            nearestRegions={nearest}
            selectedLocation={selectedLocation}
          />
        </div>

        <section className="w-full h-full p-4 md:p-5">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="w-full h-full rounded-3xl overflow-hidden"
          >
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center text-cyan-100/80 glass">
                  Preparing globe assets...
                </div>
              }
            >
              {mode === '3d' ? (
                <EarthScene
                  regions={awsRegions}
                  nearest={nearest}
                  selectedLocation={selectedLocation}
                  toggles={toggles}
                  onSelectLocation={setSelectedLocation}
                />
              ) : (
                <FlatMapView
                  regions={awsRegions}
                  nearest={nearest}
                  selectedLocation={selectedLocation}
                  toggles={toggles}
                  onSelectLocation={setSelectedLocation}
                  projection={mapProjection}
                />
              )}
            </Suspense>
          </motion.div>
        </section>

        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20">
          <StatsHud regions={awsRegions} />
        </div>
      </main>
    </ErrorBoundary>
  );
}
