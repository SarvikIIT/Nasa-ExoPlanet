import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Exoplanet, ViewSettings, Constellation, Star } from '../types';
import { starCatalog } from '../services/starCatalog';

// Custom trackpad-friendly controls with faster zoom
const TrackpadControls = () => {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>();

  useEffect(() => {
    if (controlsRef.current) {
      
      // Enhanced wheel event handling for trackpad with faster zoom
      const handleWheel = (event: WheelEvent) => {
        event.preventDefault();
        
        // Detect trackpad vs mouse wheel
        const isTrackpad = Math.abs(event.deltaY) < 100 && event.deltaY % 1 !== 0;
        
        if (isTrackpad) {
          // Trackpad zoom - much more sensitive and faster
          const scale = 1 + event.deltaY * 0.008; // Increased from 0.001 to 0.008
          camera.zoom = Math.max(0.1, Math.min(15, camera.zoom / scale));
          camera.updateProjectionMatrix();
        } else {
          // Mouse wheel zoom - faster
          const zoomScale = event.deltaY > 0 ? 1.3 : 0.7;
          camera.zoom = Math.max(0.1, Math.min(15, camera.zoom * zoomScale));
          camera.updateProjectionMatrix();
        }
      };

      gl.domElement.addEventListener('wheel', handleWheel, { passive: false });
      
      return () => {
        gl.domElement.removeEventListener('wheel', handleWheel);
      };
    }
  }, [camera, gl]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      enableRotate={true}
      zoomSpeed={1.2}
      rotateSpeed={-0.6}
      minDistance={0.1}
      maxDistance={25}
      enableDamping={true}
      dampingFactor={0.06}
      maxPolarAngle={Math.PI}
      minPolarAngle={0}
      screenSpacePanning={false}
      target={[0, 0, 0]}
    />
  );
};

interface SkyViewerProps {
  exoplanet: Exoplanet | null;
  viewSettings: ViewSettings;
  constellations: Constellation[];
  isConstellationMode: boolean;
  onConstellationCreate?: (constellation: Constellation) => void;
}

// Star component for individual stars
const StarPoint: React.FC<{
  star: Star;
  viewSettings: ViewSettings;
  onClick?: (star: Star) => void;
  onHover?: (star: Star | null) => void;
}> = ({ star, viewSettings, onClick, onHover }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Convert RA/Dec to 3D coordinates on sphere
  const position = useMemo(() => {
    const ra = (star.ra * Math.PI) / 180;
    const dec = (star.dec * Math.PI) / 180;
    const radius = 100; // Sky sphere radius

    const x = radius * Math.cos(dec) * Math.cos(ra);
    const y = radius * Math.sin(dec);
    const z = -radius * Math.cos(dec) * Math.sin(ra);

    return [x, y, z] as [number, number, number];
  }, [star.ra, star.dec]);

  // Star size based on magnitude (brighter = larger)
  const size = useMemo(() => {
    const magnitude = star.magnitude;
    if (magnitude > viewSettings.maxMagnitude) return 0;
    return Math.max(0.1, 0.5 - magnitude * 0.05);
  }, [star.magnitude, viewSettings.maxMagnitude]);

  // Star color
  const color = star.color || '#ffffff';

  // Animation for twinkling
  useFrame((state) => {
    if (meshRef.current && meshRef.current.material) {
      const time = state.clock.elapsedTime;
      const twinkle = 0.8 + 0.2 * Math.sin(time * 2 + star.ra * 0.01);
      const material = Array.isArray(meshRef.current.material) 
        ? meshRef.current.material[0] 
        : meshRef.current.material;
      if ('opacity' in material) {
        material.opacity = twinkle;
      }
    }
  });

  if (star.magnitude > viewSettings.maxMagnitude) return null;

  return (
    <group>
      {/* Star point */}
      <mesh
        ref={meshRef}
        position={position}
        onClick={() => onClick?.(star)}
        onPointerOver={() => {
          setHovered(true);
          onHover?.(star);
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover?.(null);
        }}
      >
        <sphereGeometry args={[size, 6, 6]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Enhanced Star label with transparent background box */}
      {viewSettings.showStarNames && star.name && (hovered || star.magnitude < 3.5) && (
        <group position={[position[0] * 1.12, position[1] * 1.12, position[2] * 1.12]}>
          {/* Background box for better visibility */}
          <mesh>
            <planeGeometry args={[star.name.length * 0.15 + 0.4, 0.4]} />
            <meshBasicMaterial 
              color="#000000" 
              transparent 
              opacity={0.6}
              depthWrite={false}
            />
          </mesh>
          
          {/* Star name text */}
          <Text
            position={[0, 0, 0.01]}
            fontSize={Math.max(0.8, 1.4 - star.magnitude * 0.15)}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight="500"
            letterSpacing={0.02}
          >
            {star.name}
          </Text>
        </group>
      )}

      {/* Enhanced Magnitude label with background */}
      {viewSettings.showMagnitudeLabels && (hovered || star.magnitude < 2) && (
        <group position={[position[0] * 1.18, position[1] * 1.18, position[2] * 1.18]}>
          {/* Background box for magnitude */}
          <mesh>
            <planeGeometry args={[1.2, 0.3]} />
            <meshBasicMaterial 
              color="#1a1a1a" 
              transparent 
              opacity={0.7}
              depthWrite={false}
            />
          </mesh>
          
          {/* Magnitude text */}
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.6}
            color="#ffd700"
            anchorX="center"
            anchorY="middle"
            fontWeight="400"
          >
            mag {star.magnitude.toFixed(1)}
          </Text>
        </group>
      )}
    </group>
  );
};

// Constellation lines component
const ConstellationLines: React.FC<{
  constellations: Constellation[];
  stars: Star[];
  viewSettings: ViewSettings;
}> = ({ constellations, stars, viewSettings }) => {
  const starsMap = useMemo(() => {
    const map = new Map<string, Star>();
    stars.forEach(star => map.set(star.id, star));
    return map;
  }, [stars]);

  if (!viewSettings.showConstellationLines) return null;

  return (
    <>
      {constellations.map(constellation => (
        <group key={constellation.id}>
          {constellation.connections.map(([starId1, starId2], index) => {
            const star1 = starsMap.get(starId1);
            const star2 = starsMap.get(starId2);
            
            if (!star1 || !star2) return null;

            const pos1 = [
              100 * Math.cos(star1.dec * Math.PI / 180) * Math.cos(star1.ra * Math.PI / 180),
              100 * Math.sin(star1.dec * Math.PI / 180),
              -100 * Math.cos(star1.dec * Math.PI / 180) * Math.sin(star1.ra * Math.PI / 180)
            ];

            const pos2 = [
              100 * Math.cos(star2.dec * Math.PI / 180) * Math.cos(star2.ra * Math.PI / 180),
              100 * Math.sin(star2.dec * Math.PI / 180),
              -100 * Math.cos(star2.dec * Math.PI / 180) * Math.sin(star2.ra * Math.PI / 180)
            ];

            const points = [new THREE.Vector3(...pos1), new THREE.Vector3(...pos2)];
            const geometry = new THREE.BufferGeometry().setFromPoints(points);

            return (
              <primitive key={`${constellation.id}_${index}`} object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: "#4a90e2", opacity: 0.7, transparent: true }))} />
            );
          })}
          
          {/* Constellation name */}
          {constellation.starIds.length > 0 && (
            <Text
              position={[0, 0, 0]} // We'd calculate centroid in real implementation
              fontSize={1.5}
              color="#4a90e2"
              anchorX="center"
              anchorY="middle"
            >
              {constellation.name}
            </Text>
          )}
        </group>
      ))}
    </>
  );
};

// Grid overlay component
const SkyGrid: React.FC<{ show: boolean }> = ({ show }) => {
  const gridLines = useMemo(() => {
    const lines: THREE.Vector3[][] = [];
    const radius = 99;

    // RA lines (longitude)
    for (let ra = 0; ra < 360; ra += 15) {
      const points: THREE.Vector3[] = [];
      for (let dec = -90; dec <= 90; dec += 5) {
        const raRad = (ra * Math.PI) / 180;
        const decRad = (dec * Math.PI) / 180;
        
        const x = radius * Math.cos(decRad) * Math.cos(raRad);
        const y = radius * Math.sin(decRad);
        const z = -radius * Math.cos(decRad) * Math.sin(raRad);
        
        points.push(new THREE.Vector3(x, y, z));
      }
      lines.push(points);
    }

    // Dec lines (latitude)
    for (let dec = -75; dec <= 75; dec += 15) {
      const points: THREE.Vector3[] = [];
      for (let ra = 0; ra < 360; ra += 5) {
        const raRad = (ra * Math.PI) / 180;
        const decRad = (dec * Math.PI) / 180;
        
        const x = radius * Math.cos(decRad) * Math.cos(raRad);
        const y = radius * Math.sin(decRad);
        const z = -radius * Math.cos(decRad) * Math.sin(raRad);
        
        points.push(new THREE.Vector3(x, y, z));
      }
      lines.push(points);
    }

    return lines;
  }, []);

  if (!show) return null;

  return (
    <>
      {gridLines.map((points, index) => {
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        return (
          <primitive key={index} object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: "#333333", opacity: 0.3, transparent: true }))} />
        );
      })}
    </>
  );
};

// Main sky scene component
const SkyScene: React.FC<{
  stars: Star[];
  viewSettings: ViewSettings;
  constellations: Constellation[];
  isConstellationMode: boolean;
  onStarClick?: (star: Star) => void;
  onStarHover?: (star: Star | null) => void;
}> = ({ stars, viewSettings, constellations, isConstellationMode, onStarClick, onStarHover }) => {
  const { camera } = useThree();

  // Set camera FOV
  useEffect(() => {
    if ('fov' in camera) {
      camera.fov = viewSettings.fieldOfView;
      camera.updateProjectionMatrix();
    }
  }, [camera, viewSettings.fieldOfView]);

  return (
    <>
      {/* Background stars */}
      <Stars
        radius={200}
        depth={100}
        count={2000}
        factor={6}
        saturation={0}
        fade
        speed={0.05}
      />

      {/* Sky grid */}
      <SkyGrid show={viewSettings.showGrid} />

      {/* Catalog stars */}
      {stars.map((star) => (
        <StarPoint
          key={star.id}
          star={star}
          viewSettings={viewSettings}
          onClick={isConstellationMode ? onStarClick : undefined}
          onHover={onStarHover}
        />
      ))}

      {/* Constellation lines */}
      <ConstellationLines
        constellations={constellations}
        stars={stars}
        viewSettings={viewSettings}
      />

      {/* Milky Way approximation - optimized */}
      <mesh>
        <sphereGeometry args={[200, 16, 16]} />
        <meshBasicMaterial
          color="#1a1a2e"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>
    </>
  );
};

export const SkyViewer: React.FC<SkyViewerProps> = ({
  exoplanet,
  viewSettings,
  constellations,
  isConstellationMode,
  onConstellationCreate
}) => {
  const [stars, setStars] = useState<Star[]>([]);
  const [selectedStars, setSelectedStars] = useState<Star[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [hoveredStar, setHoveredStar] = useState<Star | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Load and transform stars based on exoplanet
  useEffect(() => {
    const loadStars = async () => {
      try {
        await starCatalog.initialize();
        
        if (exoplanet && exoplanet.ra !== undefined && exoplanet.dec !== undefined) {
          console.log(`Loading sky view from ${exoplanet.pl_name} at RA: ${exoplanet.ra}°, Dec: ${exoplanet.dec}°, Distance: ${exoplanet.sy_dist || 'Unknown'} ly`);
          
          const transformedStars = starCatalog.transformStarsFromExoplanet(
            exoplanet.ra,
            exoplanet.dec,
            exoplanet.sy_dist || 100
          );
          setStars(transformedStars);
        } else {
          console.log('Loading default Earth sky view');
          const visibleStars = starCatalog.getVisibleStars(viewSettings.maxMagnitude);
          setStars(visibleStars);
        }
      } catch (error) {
        console.error('Failed to load stars:', error);
      }
    };

    loadStars();
  }, [exoplanet, viewSettings.maxMagnitude]);

  const handleStarClick = (star: Star) => {
    if (!isConstellationMode) return;

    setSelectedStars(prev => {
      if (prev.includes(star)) {
        return prev.filter(s => s.id !== star.id);
      } else {
        return [...prev, star];
      }
    });
  };

  const handleCreateConstellation = () => {
    if (selectedStars.length < 2) return;

    const constellationName = prompt('Enter constellation name:');
    if (!constellationName) return;

    const connections: Array<[string, string]> = [];
    for (let i = 0; i < selectedStars.length - 1; i++) {
      connections.push([selectedStars[i].id, selectedStars[i + 1].id]);
    }

    const newConstellation: Constellation = {
      id: `constellation_${Date.now()}`,
      name: constellationName,
      starIds: selectedStars.map(s => s.id),
      connections,
      createdAt: new Date()
    };

    onConstellationCreate?.(newConstellation);
    setSelectedStars([]);
  };

  return (
    <div className="w-full h-full relative">
      {/* Planet Name Display Box */}
      {exoplanet && (
        <div className="absolute top-20 right-6 z-30">
          <div className="bg-black bg-opacity-30 backdrop-blur-2xl rounded-xl border border-white border-opacity-20 p-4 shadow-2xl shadow-black/50">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-cyan-400 rounded-full animate-pulse shadow-lg shadow-cyan-400/50"></div>
              <div>
                <h3 className="text-white font-medium text-lg tracking-wide">{exoplanet.pl_name}</h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-300 font-mono">{exoplanet.hostname}</span>
                  <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
                  <span className="text-cyan-300">{exoplanet.sy_dist?.toFixed(1) || '?'} ly</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Star Data Hover Tooltip */}
      {hoveredStar && (
        <div 
          className="fixed z-40 pointer-events-none"
          style={{ 
            left: mousePosition.x + 15, 
            top: mousePosition.y - 80,
            transform: mousePosition.x > window.innerWidth - 300 ? 'translateX(-100%)' : 'none'
          }}
        >
          <div className="bg-black bg-opacity-85 backdrop-blur-xl rounded-xl border border-white border-opacity-25 p-4 shadow-2xl max-w-xs">
            <div className="space-y-2">
              <div className="border-b border-white border-opacity-20 pb-2">
                <h3 className="text-white font-semibold text-sm">{hoveredStar.name || 'Unnamed Star'}</h3>
                <p className="text-cyan-300 text-xs">Star ID: {hoveredStar.id}</p>
              </div>
              <div className="text-xs space-y-1">
                <div><span className="text-gray-400">RA:</span> <span className="text-white">{hoveredStar.ra.toFixed(2)}°</span></div>
                <div><span className="text-gray-400">Dec:</span> <span className="text-white">{hoveredStar.dec.toFixed(2)}°</span></div>
                <div><span className="text-gray-400">Magnitude:</span> <span className="text-white">{hoveredStar.magnitude.toFixed(1)}</span></div>
                {hoveredStar.distance && <div><span className="text-gray-400">Distance:</span> <span className="text-white">{hoveredStar.distance.toFixed(1)} ly</span></div>}
                {hoveredStar.spectralType && <div><span className="text-gray-400">Type:</span> <span className="text-white">{hoveredStar.spectralType}</span></div>}
                {hoveredStar.color && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">Color:</span>
                    <div className="w-3 h-3 rounded-full border border-white border-opacity-30" style={{ backgroundColor: hoveredStar.color }}></div>
                    <span className="text-white text-xs">{hoveredStar.color}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      
      <Canvas
        camera={{ position: [0, 0, 0], fov: viewSettings.fieldOfView }}
        style={{ 
          background: 'radial-gradient(ellipse at 20% 30%, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.6) 25%, rgba(15, 23, 42, 0.4) 50%, rgba(2, 6, 23, 0.8) 75%, rgba(0, 0, 0, 0.95) 100%)'
        }}
        onPointerMove={(e) => setMousePosition({ x: e.clientX, y: e.clientY })}
      >
        <ambientLight intensity={0.08} />
        
                {/* Deep space background stars - optimized */}
        <Stars 
          radius={300} 
          depth={200} 
          count={2000} 
          factor={6} 
          saturation={0.4} 
          fade={true} 
          speed={0.03}
        />
        
        <TrackpadControls />

        <SkyScene
          stars={stars}
          viewSettings={viewSettings}
          constellations={constellations}
          isConstellationMode={isConstellationMode}
          onStarClick={handleStarClick}
          onStarHover={setHoveredStar}
        />
      </Canvas>

      {/* Modern Constellation creation UI */}
      {isConstellationMode && (
        <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-40 backdrop-blur-xl rounded-xl p-6 z-10 border border-white border-opacity-20">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path>
              </svg>
              <h3 className="text-white font-semibold">Create Constellation</h3>
            </div>
            <p className="text-gray-300 text-sm mb-4">
              Click stars to connect them • {selectedStars.length} star{selectedStars.length !== 1 ? 's' : ''} selected
            </p>
            
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleCreateConstellation}
                disabled={selectedStars.length < 2}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium transition-all hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-blue-500 disabled:hover:to-purple-600"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path>
                </svg>
                Create ({selectedStars.length})
              </button>
              
              <button
                onClick={() => setSelectedStars([])}
                className="px-4 py-2 bg-white bg-opacity-10 hover:bg-opacity-20 text-white rounded-lg font-medium transition-all border border-white border-opacity-20"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected stars indicator */}
      {selectedStars.length > 0 && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 glass rounded-lg px-4 py-2 z-10">
          <p className="text-white text-sm">
            {selectedStars.length} stars selected
          </p>
        </div>
      )}
    </div>
  );
};
