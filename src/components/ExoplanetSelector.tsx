import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Star, Globe, Calendar, X, Microscope } from 'lucide-react';
import { Exoplanet } from '../types';
import { exoplanetAPI } from '../services/exoplanetAPI';

interface ExoplanetSelectorProps {
  onExoplanetSelect: (exoplanet: Exoplanet) => void;
  selectedExoplanet: Exoplanet | null;
  onClose?: () => void;
}

interface Filters {
  discoveryMethod: string;
  minDistance: number;
  maxDistance: number;
  minYear: number;
  maxYear: number;
}

export const ExoplanetSelector: React.FC<ExoplanetSelectorProps> = ({
  onExoplanetSelect,
  selectedExoplanet,
  onClose
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [exoplanets, setExoplanets] = useState<Exoplanet[]>([]);
  const [filteredExoplanets, setFilteredExoplanets] = useState<Exoplanet[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [hoveredPlanet, setHoveredPlanet] = useState<Exoplanet | null>(null);
  const [filters, setFilters] = useState<Filters>({
    discoveryMethod: '',
    minDistance: 0,
    maxDistance: 1000,
    minYear: 1995,
    maxYear: new Date().getFullYear()
  });

  // Load initial exoplanets
  useEffect(() => {
    const loadExoplanets = async () => {
      setIsLoading(true);
      try {
        const data = await exoplanetAPI.fetchExoplanets(500);
        setExoplanets(data);
        setFilteredExoplanets(data);
      } catch (error) {
        console.error('Failed to load exoplanets:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadExoplanets();
  }, []);

  // Filter exoplanets based on search and filters
  useEffect(() => {
    let filtered = exoplanets;

    // Text search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(planet =>
        planet.pl_name.toLowerCase().includes(query) ||
        planet.hostname.toLowerCase().includes(query)
      );
    }

    // Apply filters
    if (filters.discoveryMethod) {
      filtered = filtered.filter(planet => 
        planet.discoverymethod === filters.discoveryMethod
      );
    }

    if (filters.minDistance > 0 || filters.maxDistance < 1000) {
      filtered = filtered.filter(planet => {
        if (!planet.sy_dist) return false;
        return planet.sy_dist >= filters.minDistance && planet.sy_dist <= filters.maxDistance;
      });
    }

    if (filters.minYear > 1995 || filters.maxYear < new Date().getFullYear()) {
      filtered = filtered.filter(planet => {
        if (!planet.disc_year) return false;
        return planet.disc_year >= filters.minYear && planet.disc_year <= filters.maxYear;
      });
    }

    setFilteredExoplanets(filtered);
  }, [searchQuery, filters, exoplanets]);

  const discoveryMethods = useMemo(() => {
    const methods = new Set(exoplanets.map(p => p.discoverymethod).filter(Boolean));
    return Array.from(methods).sort();
  }, [exoplanets]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    try {
      const results = await exoplanetAPI.searchExoplanets(searchQuery, {
        minDistance: filters.minDistance,
        maxDistance: filters.maxDistance,
        discoveryMethod: filters.discoveryMethod || undefined,
        minYear: filters.minYear,
        maxYear: filters.maxYear
      });
      setFilteredExoplanets(results);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      discoveryMethod: '',
      minDistance: 0,
      maxDistance: 1000,
      minYear: 1995,
      maxYear: new Date().getFullYear()
    });
    setSearchQuery('');
  };

  const formatDistance = (distance?: number) => {
    if (!distance) return 'Unknown';
    if (distance < 10) return `${distance.toFixed(2)} ly`;
    if (distance < 100) return `${distance.toFixed(1)} ly`;
    return `${Math.round(distance)} ly`;
  };

  const getPlanetTypeColor = (mass?: number, radius?: number) => {
    if (!mass && !radius) return 'bg-gray-500';
    
    const earthRadius = radius || 1;
    
    if (earthRadius < 1.25) return 'bg-blue-500'; // Rocky planet
    if (earthRadius < 2) return 'bg-green-500'; // Super-Earth
    if (earthRadius < 4) return 'bg-orange-500'; // Mini-Neptune
    return 'bg-purple-500'; // Gas Giant
  };

  const getPlanetTypeLabel = (mass?: number, radius?: number) => {
    if (!mass && !radius) return 'Unknown';
    
    const earthRadius = radius || 1;
    
    if (earthRadius < 1.25) return 'Rocky';
    if (earthRadius < 2) return 'Super-Earth';
    if (earthRadius < 4) return 'Mini-Neptune';
    return 'Gas Giant';
  };

  return (
    <div className="h-full flex flex-col bg-transparent overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-white border-opacity-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Globe className="w-6 h-6 text-space-accent" />
            Exoplanets
          </h2>
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-space-silver" />
          <input
            type="text"
            placeholder="Search exoplanets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full pl-10 pr-4 py-3 bg-space-purple bg-opacity-50 border border-white border-opacity-20 rounded-lg text-white placeholder-space-silver focus:outline-none focus:border-space-accent transition-all"
          />
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-space-silver hover:text-white transition-all"
          >
            <Filter size={16} />
            Filters
            {(filters.discoveryMethod || filters.minDistance > 0 || filters.maxDistance < 1000 || 
              filters.minYear > 1995 || filters.maxYear < new Date().getFullYear()) && (
              <span className="w-2 h-2 bg-space-accent rounded-full"></span>
            )}
          </button>
          
          <span className="text-sm text-space-silver">
            {filteredExoplanets.length} planets
          </span>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 p-4 bg-space-purple bg-opacity-30 rounded-lg space-y-4">
            {/* Discovery Method */}
            <div>
              <label className="block text-sm font-medium text-space-silver mb-2">
                Discovery Method
              </label>
              <select
                value={filters.discoveryMethod}
                onChange={(e) => setFilters(prev => ({ ...prev, discoveryMethod: e.target.value }))}
                className="w-full p-2 bg-space-black border border-white border-opacity-20 rounded text-white focus:outline-none focus:border-space-accent"
              >
                <option value="">All Methods</option>
                {discoveryMethods.map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>

            {/* Distance Range */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-space-silver mb-2">
                  Min Distance (ly)
                </label>
                <input
                  type="number"
                  value={filters.minDistance}
                  onChange={(e) => setFilters(prev => ({ ...prev, minDistance: Number(e.target.value) }))}
                  className="w-full p-2 bg-space-black border border-white border-opacity-20 rounded text-white focus:outline-none focus:border-space-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-space-silver mb-2">
                  Max Distance (ly)
                </label>
                <input
                  type="number"
                  value={filters.maxDistance}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxDistance: Number(e.target.value) }))}
                  className="w-full p-2 bg-space-black border border-white border-opacity-20 rounded text-white focus:outline-none focus:border-space-accent"
                />
              </div>
            </div>

            {/* Discovery Year Range */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-space-silver mb-2">
                  From Year
                </label>
                <input
                  type="number"
                  value={filters.minYear}
                  onChange={(e) => setFilters(prev => ({ ...prev, minYear: Number(e.target.value) }))}
                  className="w-full p-2 bg-space-black border border-white border-opacity-20 rounded text-white focus:outline-none focus:border-space-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-space-silver mb-2">
                  To Year
                </label>
                <input
                  type="number"
                  value={filters.maxYear}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxYear: Number(e.target.value) }))}
                  className="w-full p-2 bg-space-black border border-white border-opacity-20 rounded text-white focus:outline-none focus:border-space-accent"
                />
              </div>
            </div>

            <button
              onClick={resetFilters}
              className="w-full py-2 text-sm text-space-accent hover:text-white transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Exoplanet List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-6 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-space-accent border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-space-silver">Loading exoplanets...</p>
          </div>
        ) : filteredExoplanets.length === 0 ? (
          <div className="p-6 text-center">
            <Globe className="w-12 h-12 text-space-silver mx-auto mb-4 opacity-50" />
            <p className="text-space-silver">No exoplanets found</p>
            <p className="text-sm text-space-silver opacity-75 mt-2">
              Try adjusting your search or filters
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 px-4 py-2 bg-space-accent text-white rounded-lg hover:bg-space-accent/80 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-1 px-6 pb-20">
            {filteredExoplanets.map((exoplanet, index) => (
              <div key={`${exoplanet.pl_name}_${index}`} className="relative">
                <button
                  onClick={() => onExoplanetSelect(exoplanet)}
                  onMouseEnter={() => setHoveredPlanet(exoplanet)}
                  onMouseLeave={() => setHoveredPlanet(null)}
                  className={`w-full p-4 text-left hover:bg-space-purple hover:bg-opacity-30 transition-all border-l-4 ${
                    selectedExoplanet?.pl_name === exoplanet.pl_name
                      ? 'bg-space-purple bg-opacity-20 border-space-accent'
                      : 'border-transparent'
                  }`}
                >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-1 text-sm">
                      {exoplanet.pl_name}
                    </h3>
                    <p className="text-space-silver text-xs mb-2">
                      Host: {exoplanet.hostname}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-space-gold" />
                        <span className="text-space-silver">
                          {formatDistance(exoplanet.sy_dist)}
                        </span>
                      </div>
                      
                      {exoplanet.disc_year && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-space-silver" />
                          <span className="text-space-silver">
                            {exoplanet.disc_year}
                          </span>
                        </div>
                      )}
                      
                      {exoplanet.pl_facility && (
                        <div className="flex items-center gap-1">
                          <Microscope className="w-3 h-3 text-space-silver" />
                          <span className="text-space-silver text-xs">
                            {exoplanet.pl_facility}
                          </span>
                        </div>
                      )}
                    </div>

                    {exoplanet.discoverymethod && (
                      <p className="text-xs text-space-accent mt-1">
                        {exoplanet.discoverymethod}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className={`w-3 h-3 rounded-full ${getPlanetTypeColor(exoplanet.pl_masse, exoplanet.pl_rade)}`} 
                         title={getPlanetTypeLabel(exoplanet.pl_masse, exoplanet.pl_rade)}></div>
                    
                    {(exoplanet.pl_masse || exoplanet.pl_rade) && (
                      <div className="text-right">
                        {exoplanet.pl_masse && (
                          <p className="text-xs text-space-silver">
                            {exoplanet.pl_masse.toFixed(2)} M⊕
                          </p>
                        )}
                        {exoplanet.pl_rade && (
                          <p className="text-xs text-space-silver">
                            {exoplanet.pl_rade.toFixed(2)} R⊕
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </button>
              
              {/* Hover Tooltip */}
              {hoveredPlanet?.pl_name === exoplanet.pl_name && (
                <div className="absolute left-full top-0 ml-2 z-50 w-72 bg-black bg-opacity-90 backdrop-blur-xl border border-white border-opacity-20 rounded-xl p-4 shadow-2xl">
                  <div className="space-y-3">
                    <div className="border-b border-white border-opacity-20 pb-2">
                      <h3 className="text-white font-semibold">{exoplanet.pl_name}</h3>
                      <p className="text-cyan-300 text-sm">{getPlanetTypeLabel(exoplanet.pl_masse, exoplanet.pl_rade)}</p>
                    </div>
                    <div className="text-sm space-y-2">
                      <div><span className="text-gray-400">Host:</span> <span className="text-white">{exoplanet.hostname}</span></div>
                      <div><span className="text-gray-400">Distance:</span> <span className="text-white">{exoplanet.sy_dist ? `${exoplanet.sy_dist.toFixed(1)} ly` : 'Unknown'}</span></div>
                      {exoplanet.pl_masse && <div><span className="text-gray-400">Mass:</span> <span className="text-white">{exoplanet.pl_masse.toFixed(2)} M⊕</span></div>}
                      {exoplanet.pl_rade && <div><span className="text-gray-400">Radius:</span> <span className="text-white">{exoplanet.pl_rade.toFixed(2)} R⊕</span></div>}
                      {exoplanet.disc_year && <div><span className="text-gray-400">Discovered:</span> <span className="text-white">{exoplanet.disc_year}</span></div>}
                    </div>
                  </div>
                </div>
              )}
            </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
