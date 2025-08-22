import axios from 'axios';
import { Exoplanet } from '../types';

const NASA_EXOPLANET_API = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync';

export class ExoplanetAPI {
  private static instance: ExoplanetAPI;
  private cache: Map<string, any> = new Map();
  private cacheExpiry: Map<string, number> = new Map();
  private readonly CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

  public static getInstance(): ExoplanetAPI {
    if (!ExoplanetAPI.instance) {
      ExoplanetAPI.instance = new ExoplanetAPI();
    }
    return ExoplanetAPI.instance;
  }

  private isCacheValid(key: string): boolean {
    const expiry = this.cacheExpiry.get(key);
    return expiry ? Date.now() < expiry : false;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, data);
    this.cacheExpiry.set(key, Date.now() + this.CACHE_DURATION);
  }

  private getCache(key: string): any {
    if (this.isCacheValid(key)) {
      return this.cache.get(key);
    }
    this.cache.delete(key);
    this.cacheExpiry.delete(key);
    return null;
  }

  async fetchExoplanets(limit: number = 1000, offset: number = 0): Promise<Exoplanet[]> {
    const cacheKey = `exoplanets_${limit}_${offset}`;
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    try {
      const query = `
        SELECT TOP ${limit}
        pl_name, hostname, sy_dist, pl_masse, pl_rade, pl_orbper,
        st_teff, st_mass, st_rad, discoverymethod, disc_year,
        ra, dec, sy_vmag, pl_facility
        FROM ps 
        WHERE pl_name IS NOT NULL 
        AND ra IS NOT NULL 
        AND dec IS NOT NULL
        ORDER BY disc_year DESC
      `;

      const response = await axios.get(NASA_EXOPLANET_API, {
        params: {
          query: query,
          format: 'json'
        },
        timeout: 10000
      });

      const exoplanets: Exoplanet[] = response.data as Exoplanet[];
      this.setCache(cacheKey, exoplanets);
      return exoplanets;
    } catch (error) {
      console.error('Error fetching exoplanets:', error);
      // Return sample data for development
      return this.getSampleExoplanets();
    }
  }

  async searchExoplanets(query: string, filters?: {
    minDistance?: number;
    maxDistance?: number;
    discoveryMethod?: string;
    minYear?: number;
    maxYear?: number;
  }): Promise<Exoplanet[]> {
    const cacheKey = `search_${query}_${JSON.stringify(filters)}`;
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    try {
      let sqlQuery = `
        SELECT pl_name, hostname, sy_dist, pl_masse, pl_rade, pl_orbper,
        st_teff, st_mass, st_rad, discoverymethod, disc_year,
        ra, dec, sy_vmag, pl_facility
        FROM ps 
        WHERE pl_name IS NOT NULL 
        AND ra IS NOT NULL 
        AND dec IS NOT NULL
      `;

      if (query.trim()) {
        sqlQuery += ` AND (LOWER(pl_name) LIKE '%${query.toLowerCase()}%' OR LOWER(hostname) LIKE '%${query.toLowerCase()}%')`;
      }

      if (filters) {
        if (filters.minDistance) sqlQuery += ` AND sy_dist >= ${filters.minDistance}`;
        if (filters.maxDistance) sqlQuery += ` AND sy_dist <= ${filters.maxDistance}`;
        if (filters.discoveryMethod) sqlQuery += ` AND discoverymethod = '${filters.discoveryMethod}'`;
        if (filters.minYear) sqlQuery += ` AND disc_year >= ${filters.minYear}`;
        if (filters.maxYear) sqlQuery += ` AND disc_year <= ${filters.maxYear}`;
      }

      sqlQuery += ' ORDER BY disc_year DESC LIMIT 100';

      const response = await axios.get(NASA_EXOPLANET_API, {
        params: {
          query: sqlQuery,
          format: 'json'
        },
        timeout: 10000
      });

      const results: Exoplanet[] = response.data as Exoplanet[];
      this.setCache(cacheKey, results);
      return results;
    } catch (error) {
      console.error('Error searching exoplanets:', error);
      return this.getSampleExoplanets().filter(planet => 
        planet.pl_name.toLowerCase().includes(query.toLowerCase()) ||
        planet.hostname.toLowerCase().includes(query.toLowerCase())
      );
    }
  }

  async getExoplanetDetails(planetName: string): Promise<Exoplanet | null> {
    const cacheKey = `planet_${planetName}`;
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    try {
      const query = `
        SELECT pl_name, hostname, sy_dist, pl_masse, pl_rade, pl_orbper,
        st_teff, st_mass, st_rad, discoverymethod, disc_year,
        ra, dec, sy_vmag, pl_facility
        FROM ps 
        WHERE pl_name = '${planetName}'
      `;

      const response = await axios.get(NASA_EXOPLANET_API, {
        params: {
          query: query,
          format: 'json'
        },
        timeout: 10000
      });

      const planet = (response.data as any)?.[0] || null;
      this.setCache(cacheKey, planet);
      return planet;
    } catch (error) {
      console.error('Error fetching exoplanet details:', error);
      return this.getSampleExoplanets().find(p => p.pl_name === planetName) || null;
    }
  }

  private getSampleExoplanets(): Exoplanet[] {
    return [
      {
        pl_name: "Kepler-452 b",
        hostname: "Kepler-452",
        sy_dist: 402.3,
        pl_masse: 5.0,
        pl_rade: 1.63,
        pl_orbper: 384.8,
        st_teff: 5757,
        st_mass: 1.037,
        st_rad: 1.11,
        discoverymethod: "Transit",
        disc_year: 2015,
        ra: 292.4,
        dec: 44.2,
        sy_vmag: 13.4,
        pl_facility: "Kepler"
      },
      {
        pl_name: "TRAPPIST-1 e",
        hostname: "TRAPPIST-1",
        sy_dist: 12.1,
        pl_masse: 0.692,
        pl_rade: 0.918,
        pl_orbper: 6.1,
        st_teff: 2559,
        st_mass: 0.089,
        st_rad: 0.121,
        discoverymethod: "Transit",
        disc_year: 2016,
        ra: 346.6,
        dec: -5.0,
        sy_vmag: 18.8,
        pl_facility: "TRAPPIST"
      },
      {
        pl_name: "Proxima Centauri b",
        hostname: "Proxima Centauri",
        sy_dist: 1.3,
        pl_masse: 1.17,
        pl_rade: 1.1,
        pl_orbper: 11.2,
        st_teff: 3042,
        st_mass: 0.122,
        st_rad: 0.154,
        discoverymethod: "Radial Velocity",
        disc_year: 2016,
        ra: 217.4,
        dec: -62.7,
        sy_vmag: 11.1,
        pl_facility: "ESO"
      },
      {
        pl_name: "K2-18 b",
        hostname: "K2-18",
        sy_dist: 34.0,
        pl_masse: 8.63,
        pl_rade: 2.61,
        pl_orbper: 32.9,
        st_teff: 3457,
        st_mass: 0.36,
        st_rad: 0.41,
        discoverymethod: "Transit",
        disc_year: 2015,
        ra: 165.9,
        dec: 7.6,
        sy_vmag: 13.4,
        pl_facility: "K2"
      },
      {
        pl_name: "TOI-715 b",
        hostname: "TOI-715",
        sy_dist: 28.5,
        pl_masse: 3.02,
        pl_rade: 1.55,
        pl_orbper: 19.3,
        st_teff: 3602,
        st_mass: 0.43,
        st_rad: 0.46,
        discoverymethod: "Transit",
        disc_year: 2024,
        ra: 123.4,
        dec: -15.2,
        sy_vmag: 12.1,
        pl_facility: "TESS"
      }
    ];
  }
}

export const exoplanetAPI = ExoplanetAPI.getInstance();
