import React, { useState, useEffect, useCallback } from 'react';
import { ExoplanetSelector } from './components/ExoplanetSelector';
import { SkyViewer } from './components/SkyViewer';
import { ControlPanel } from './components/ControlPanel';
import { ExportPanel } from './components/ExportPanel';
import { ConstellationMode } from './components/ConstellationMode';
import { Exoplanet, ViewSettings, Constellation } from './types';
import { exoplanetAPI } from './services/exoplanetAPI';
import { starCatalog } from './services/starCatalog';
import { Settings, Camera, Star, Globe } from 'lucide-react';

interface AppProps {
  onReady?: () => void;
}

const App: React.FC<AppProps> = ({ onReady }) => {
  const [selectedExoplanet, setSelectedExoplanet] = useState<Exoplanet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showExoplanetPanel, setShowExoplanetPanel] = useState(true);
  const [showControlPanel, setShowControlPanel] = useState(false);
  const [showExportPanel, setShowExportPanel] = useState(false);
  const [isConstellationMode, setIsConstellationMode] = useState(false);
  const [constellations, setConstellations] = useState<Constellation[]>([]);
  
  const [viewSettings, setViewSettings] = useState<ViewSettings>({
    showStarNames: true,
    showMagnitudeLabels: true,
    showConstellationLines: true,
    showGrid: true,
    fieldOfView: 75,
    minMagnitude: -2,
    maxMagnitude: 6
  });

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize star catalog
        await starCatalog.initialize();
        
        // Load a default exoplanet
        const exoplanets = await exoplanetAPI.fetchExoplanets(10);
        if (exoplanets.length > 0) {
          setSelectedExoplanet(exoplanets[0]);
        }
        
        setIsLoading(false);
        onReady?.();
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setIsLoading(false);
        onReady?.();
      }
    };

    initializeApp();
  }, [onReady]);

  const handleExoplanetSelect = useCallback((exoplanet: Exoplanet) => {
    setSelectedExoplanet(exoplanet);
    setShowExoplanetPanel(false);
  }, []);

  const handleViewSettingsChange = useCallback((newSettings: Partial<ViewSettings>) => {
    setViewSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const handleConstellationSave = useCallback((constellation: Constellation) => {
    setConstellations(prev => [...prev, constellation]);
  }, []);

  const handleConstellationDelete = useCallback((constellationId: string) => {
    setConstellations(prev => prev.filter(c => c.id !== constellationId));
  }, []);

  if (isLoading) {
    return (
      <div className="w-full h-screen bg-nebula-gradient flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-space-accent border-t-transparent rounded-full mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-white mb-2">Initializing ExoSky</h2>
          <p className="text-space-silver">Loading stellar databases...</p>
        </div>
      </div>
    );
  }

    return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      {/* Sky Viewer - Main 3D Canvas */}
      <SkyViewer
        exoplanet={selectedExoplanet}
        viewSettings={viewSettings}
        constellations={constellations}
        isConstellationMode={isConstellationMode}
        onConstellationCreate={handleConstellationSave}
      />

      {/* Ultra Modern Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white bg-opacity-5 backdrop-blur-xl border-b border-white border-opacity-10">
        <div className="flex items-center justify-between px-8 py-3">
          {/* Sleek Logo/Title */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-light text-white tracking-wide">ExoSky</h1>
              {selectedExoplanet && (
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse shadow-lg shadow-cyan-400/50"></div>
                  <span className="text-xs text-gray-300 font-mono">{selectedExoplanet.pl_name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Minimal Control Buttons */}
          <div className="flex items-center gap-1">
            {/* Planet Browser */}
            <button
              onClick={() => setShowExoplanetPanel(!showExoplanetPanel)}
              className={`group relative px-3 py-2 rounded-xl transition-all duration-300 ${
                showExoplanetPanel
                  ? 'bg-blue-500 bg-opacity-20 border border-blue-400 border-opacity-30 text-blue-300'
                  : 'bg-white bg-opacity-5 hover:bg-opacity-10 text-gray-400 hover:text-white border border-transparent hover:border-white hover:border-opacity-20'
              }`}
              title="Browse Exoplanets"
            >
              <Globe className="w-5 h-5" />
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-black bg-opacity-80 text-xs text-white rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Planets
              </div>
            </button>

            {/* Settings */}
            <button
              onClick={() => setShowControlPanel(!showControlPanel)}
              className={`group relative px-3 py-2 rounded-xl transition-all duration-300 ${
                showControlPanel
                  ? 'bg-purple-500 bg-opacity-20 border border-purple-400 border-opacity-30 text-purple-300'
                  : 'bg-white bg-opacity-5 hover:bg-opacity-10 text-gray-400 hover:text-white border border-transparent hover:border-white hover:border-opacity-20'
              }`}
              title="View Settings"
            >
              <Settings className="w-5 h-5" />
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-black bg-opacity-80 text-xs text-white rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Settings
              </div>
            </button>

            {/* Constellation Mode */}
            <button
              onClick={() => setIsConstellationMode(!isConstellationMode)}
              className={`group relative px-3 py-2 rounded-xl transition-all duration-300 ${
                isConstellationMode
                  ? 'bg-yellow-500 bg-opacity-20 border border-yellow-400 border-opacity-30 text-yellow-300'
                  : 'bg-white bg-opacity-5 hover:bg-opacity-10 text-gray-400 hover:text-white border border-transparent hover:border-white hover:border-opacity-20'
              }`}
              title="Constellation Mode"
            >
              <Star className="w-5 h-5" />
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-black bg-opacity-80 text-xs text-white rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Create
              </div>
            </button>

            {/* Export */}
            <button
              onClick={() => setShowExportPanel(!showExportPanel)}
              className={`group relative px-3 py-2 rounded-xl transition-all duration-300 ${
                showExportPanel
                  ? 'bg-green-500 bg-opacity-20 border border-green-400 border-opacity-30 text-green-300'
                  : 'bg-white bg-opacity-5 hover:bg-opacity-10 text-gray-400 hover:text-white border border-transparent hover:border-white hover:border-opacity-20'
              }`}
              title="Export Options"
            >
              <Camera className="w-5 h-5" />
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-black bg-opacity-80 text-xs text-white rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Export
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Ultra Modern Side Panel - Exoplanet Selector */}
      <div className={`
        fixed top-16 left-0 w-full sm:w-96 bg-black bg-opacity-20 backdrop-blur-2xl
        border-r border-white border-opacity-10 z-40 transition-all duration-500 ease-out
        ${showExoplanetPanel ? 'translate-x-0' : '-translate-x-full'}
      `}
      style={{ height: 'calc(100vh - 4rem)', maxHeight: 'calc(100vh - 4rem)' }}>
        <ExoplanetSelector
          onExoplanetSelect={handleExoplanetSelect}
          selectedExoplanet={selectedExoplanet}
          onClose={() => setShowExoplanetPanel(false)}
        />
      </div>

      {/* Floating Settings Panel */}
      {showControlPanel && (
        <div className="fixed top-20 right-6 z-30 w-80 max-w-[calc(100vw-3rem)] animate-in slide-in-from-right-4 duration-300">
          <div className="bg-black bg-opacity-25 backdrop-blur-2xl rounded-2xl border border-white border-opacity-15 shadow-2xl shadow-black/40">
            <ControlPanel
              viewSettings={viewSettings}
              onViewSettingsChange={handleViewSettingsChange}
              onClose={() => setShowControlPanel(false)}
            />
          </div>
        </div>
      )}

      {/* Floating Export Panel */}
      {showExportPanel && (
        <div className="fixed top-20 right-6 z-30 w-80 max-w-[calc(100vw-3rem)] animate-in slide-in-from-right-4 duration-300">
          <div className="bg-black bg-opacity-25 backdrop-blur-2xl rounded-2xl border border-white border-opacity-15 shadow-2xl shadow-black/40">
            <ExportPanel
              exoplanet={selectedExoplanet}
              onClose={() => setShowExportPanel(false)}
            />
          </div>
        </div>
      )}

      {/* Constellation Mode UI */}
      {isConstellationMode && (
        <ConstellationMode
          constellations={constellations}
          onConstellationSave={handleConstellationSave}
          onConstellationDelete={handleConstellationDelete}
          onExit={() => setIsConstellationMode(false)}
        />
      )}

            {/* Ultra Sleek Bottom Status Bar */}
      {selectedExoplanet && (
        <div className="fixed bottom-8 left-8 right-8 z-20">
          <div className={`bg-black bg-opacity-40 backdrop-blur-2xl rounded-2xl border border-white border-opacity-10 p-6 transition-all duration-500 ${
            showExoplanetPanel ? 'sm:ml-96' : ''
          } shadow-2xl shadow-black/30`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-700 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-light text-xl text-white tracking-wide">{selectedExoplanet.pl_name}</h3>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-gray-400 font-mono">{selectedExoplanet.hostname}</span>
                    <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
                    <span className="text-gray-400">{selectedExoplanet.sy_dist?.toFixed(1) || 'Unknown'} ly</span>
                    <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
                    <span className="text-gray-400">{selectedExoplanet.disc_year || 'Unknown'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-lg shadow-cyan-400/50"></div>
                    <p className="text-cyan-300 text-sm font-light">
                      {isConstellationMode ? 'Constellation Mode' : 'Exploration Mode'}
                    </p>
                  </div>
                  <p className="text-gray-500 text-xs font-mono mt-1">
                    Two-finger zoom • Drag to explore
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stunning Cosmic Loading Experience */}
      {isLoading && (
        <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 z-50 flex items-center justify-center">
          <div className="relative">
            {/* Cosmic Background Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-cyan-600/20 rounded-3xl blur-3xl animate-pulse"></div>
            
            {/* Main Loading Container */}
            <div className="relative bg-black/50 backdrop-blur-3xl rounded-3xl border border-white/20 p-16 text-center shadow-2xl min-w-[400px]">
              {/* Animated Constellation */}
              <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 rounded-full animate-spin opacity-75"></div>
                <div className="absolute inset-2 bg-black rounded-full"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                </div>
                {/* Orbiting Stars */}
                <div className="absolute top-2 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
                <div className="absolute top-1/2 right-2 w-1 h-1 bg-cyan-300 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
                <div className="absolute bottom-2 left-1/2 w-1 h-1 bg-purple-300 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
                <div className="absolute top-1/2 left-2 w-1 h-1 bg-blue-300 rounded-full animate-pulse" style={{animationDelay: '1.5s'}}></div>
              </div>
              
              {/* Title */}
              <h2 className="text-4xl font-light text-white mb-4 tracking-wider bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                ExoSky
              </h2>
              
              {/* Subtitle */}
              <p className="text-xl text-gray-300 mb-6 font-light">Exploring Distant Worlds</p>
              
              {/* Loading Progress */}
              <div className="space-y-4">
                <div className="flex items-center justify-center space-x-2 text-cyan-300">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                </div>
                <p className="text-gray-400 font-mono text-sm tracking-wide">Initializing stellar cartography...</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
