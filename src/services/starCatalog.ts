import { Star } from '../types';

export class StarCatalog {
  private static instance: StarCatalog;
  private stars: Star[] = [];
  private initialized = false;

  public static getInstance(): StarCatalog {
    if (!StarCatalog.instance) {
      StarCatalog.instance = new StarCatalog();
    }
    return StarCatalog.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    // In a real implementation, this would load from Gaia DR3 or similar catalog
    // For now, we'll generate a sample star catalog
    this.stars = this.generateSampleStars();
    this.initialized = true;
  }

  getStarsInRegion(ra: number, dec: number, radius: number, maxMagnitude: number = 6): Star[] {
    return this.stars.filter(star => {
      const distance = this.angularDistance(ra, dec, star.ra, star.dec);
      return distance <= radius && star.magnitude <= maxMagnitude;
    });
  }

  getVisibleStars(maxMagnitude: number = 6): Star[] {
    return this.stars.filter(star => star.magnitude <= maxMagnitude);
  }

  getBrightestStars(count: number = 100): Star[] {
    return [...this.stars]
      .sort((a, b) => a.magnitude - b.magnitude)
      .slice(0, count);
  }

  private angularDistance(ra1: number, dec1: number, ra2: number, dec2: number): number {
    // Convert to radians
    const ra1Rad = (ra1 * Math.PI) / 180;
    const dec1Rad = (dec1 * Math.PI) / 180;
    const ra2Rad = (ra2 * Math.PI) / 180;
    const dec2Rad = (dec2 * Math.PI) / 180;

    // Haversine formula
    const deltaRA = ra2Rad - ra1Rad;
    const deltaDec = dec2Rad - dec1Rad;

    const a = Math.sin(deltaDec / 2) ** 2 +
      Math.cos(dec1Rad) * Math.cos(dec2Rad) * Math.sin(deltaRA / 2) ** 2;
    
    return 2 * Math.asin(Math.sqrt(a)) * (180 / Math.PI);
  }

  private generateSampleStars(): Star[] {
    const stars: Star[] = [];
    
    // Add some famous stars with real coordinates
    const famousStars = [
      { name: 'Sirius', ra: 101.287, dec: -16.716, magnitude: -1.46, spectralType: 'A1V', color: '#a2d2ff' },
      { name: 'Canopus', ra: 95.988, dec: -52.696, magnitude: -0.74, spectralType: 'A9II', color: '#ffee93' },
      { name: 'Arcturus', ra: 213.915, dec: 19.182, magnitude: -0.05, spectralType: 'K1.5III', color: '#ffa500' },
      { name: 'Vega', ra: 279.234, dec: 38.784, magnitude: 0.03, spectralType: 'A0V', color: '#a2d2ff' },
      { name: 'Capella', ra: 79.172, dec: 45.998, magnitude: 0.08, spectralType: 'G5III', color: '#ffee93' },
      { name: 'Rigel', ra: 78.634, dec: -8.202, magnitude: 0.13, spectralType: 'B8Ia', color: '#a2d2ff' },
      { name: 'Procyon', ra: 114.826, dec: 5.225, magnitude: 0.34, spectralType: 'F5IV', color: '#ffee93' },
      { name: 'Betelgeuse', ra: 88.793, dec: 7.407, magnitude: 0.50, spectralType: 'M1Ia', color: '#ff6b6b' },
      { name: 'Achernar', ra: 24.429, dec: -57.237, magnitude: 0.46, spectralType: 'B6Ve', color: '#a2d2ff' },
      { name: 'Hadar', ra: 210.956, dec: -60.374, magnitude: 0.61, spectralType: 'B1III', color: '#a2d2ff' },
      { name: 'Altair', ra: 297.696, dec: 8.868, magnitude: 0.77, spectralType: 'A7V', color: '#ffffff' },
      { name: 'Aldebaran', ra: 68.980, dec: 16.509, magnitude: 0.85, spectralType: 'K5III', color: '#ffa500' },
      { name: 'Antares', ra: 247.352, dec: -26.432, magnitude: 1.09, spectralType: 'M1.5Iab', color: '#ff6b6b' },
      { name: 'Spica', ra: 201.298, dec: -11.161, magnitude: 1.04, spectralType: 'B1III', color: '#a2d2ff' },
      { name: 'Pollux', ra: 116.329, dec: 28.026, magnitude: 1.14, spectralType: 'K0III', color: '#ffa500' },
      { name: 'Fomalhaut', ra: 344.413, dec: -29.622, magnitude: 1.16, spectralType: 'A3V', color: '#ffffff' },
      { name: 'Deneb', ra: 310.358, dec: 45.280, magnitude: 1.25, spectralType: 'A2Ia', color: '#ffffff' },
      { name: 'Mimosa', ra: 191.930, dec: -59.689, magnitude: 1.30, spectralType: 'B0.5IV', color: '#a2d2ff' },
      { name: 'Regulus', ra: 152.093, dec: 11.967, magnitude: 1.35, spectralType: 'B8IVn', color: '#a2d2ff' },
      { name: 'Adhara', ra: 104.656, dec: -28.972, magnitude: 1.50, spectralType: 'B2II', color: '#a2d2ff' }
    ];

    famousStars.forEach((star, index) => {
      stars.push({
        id: `famous_${index}`,
        ...star,
        distance: 10 + Math.random() * 1000 // Approximate distances
      });
    });

    // Generate random background stars (reduced for better performance)
    for (let i = 0; i < 800; i++) {
      const ra = Math.random() * 360;
      const dec = (Math.random() - 0.5) * 180;
      const magnitude = 2 + Math.random() * 4; // Magnitude 2-6
      
      // Assign color based on spectral type
      const spectralTypes = ['O', 'B', 'A', 'F', 'G', 'K', 'M'];
      const spectralType = spectralTypes[Math.floor(Math.random() * spectralTypes.length)];
      
      let color = '#ffffff';
      switch (spectralType) {
        case 'O':
        case 'B':
          color = '#a2d2ff';
          break;
        case 'A':
          color = '#ffffff';
          break;
        case 'F':
        case 'G':
          color = '#ffee93';
          break;
        case 'K':
          color = '#ffa500';
          break;
        case 'M':
          color = '#ff6b6b';
          break;
      }

      stars.push({
        id: `star_${i}`,
        ra,
        dec,
        magnitude,
        color,
        spectralType,
        distance: 10 + Math.random() * 1000
      });
    }

    return stars;
  }

  // Transform star positions based on exoplanet location
  transformStarsFromExoplanet(exoplanetRA: number, exoplanetDec: number, exoplanetDistance: number): Star[] {
    // Calculate the position of our Sun as seen from the exoplanet
    const sunRA = (exoplanetRA + 180) % 360; // Sun is opposite to the exoplanet direction
    const sunDec = -exoplanetDec; // Roughly opposite declination
    
    return this.stars.map(star => {
      // Calculate angular distance from our Sun's position in their sky
      const angularDistanceFromSun = this.angularDistance(star.ra, star.dec, sunRA, sunDec);
      
      // Apply parallax shift based on distance to exoplanet
      // Closer exoplanets see more parallax shift for nearby stars
      const parallaxFactor = exoplanetDistance > 0 ? Math.min(1, 50 / exoplanetDistance) : 0;
      
      // Stars closer to our Sun's position in their sky experience more shift
      const proximityFactor = Math.exp(-angularDistanceFromSun / 30); // Stronger effect within 30 degrees
      
      // Calculate actual parallax shift (in arcseconds, converted to degrees)
      const maxShift = parallaxFactor * proximityFactor * 0.5; // Max 0.5 degree shift
      
      // Apply the shift in a direction away from our Sun
      const shiftRA = (star.ra - sunRA) * maxShift / angularDistanceFromSun;
      const shiftDec = (star.dec - sunDec) * maxShift / angularDistanceFromSun;
      
      let newRA = star.ra + shiftRA;
      let newDec = star.dec + shiftDec;
      
      // Apply coordinate transformation based on exoplanet position
      // This simulates the different perspective from the exoplanet
      const rotationRA = (exoplanetRA - 180) * Math.PI / 180; // Convert to radians
      const rotationDec = exoplanetDec * Math.PI / 180;
      
      // Simple rotation transformation (removed unused variables)
      
      // Apply rotation to simulate different viewpoint
      const adjustedRA = newRA + (rotationRA * 180 / Math.PI) * 0.1;
      const adjustedDec = newDec + (rotationDec * 180 / Math.PI) * 0.1;
      
      // Ensure coordinates stay within valid ranges
      newRA = adjustedRA;
      if (newRA < 0) newRA += 360;
      if (newRA >= 360) newRA -= 360;
      
      newDec = Math.max(-90, Math.min(90, adjustedDec));

      // Also adjust magnitude slightly based on distance and perspective
      const magnitudeShift = parallaxFactor * (Math.random() - 0.5) * 0.2;
      const newMagnitude = Math.max(-2, Math.min(8, star.magnitude + magnitudeShift));

      return {
        ...star,
        ra: newRA,
        dec: newDec,
        magnitude: newMagnitude
      };
    });
  }
}

export const starCatalog = StarCatalog.getInstance();
