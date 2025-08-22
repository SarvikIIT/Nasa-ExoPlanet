export interface Exoplanet {
  pl_name: string;
  hostname: string;
  sy_dist?: number;
  pl_masse?: number;
  pl_rade?: number;
  pl_orbper?: number;
  st_teff?: number;
  st_mass?: number;
  st_rad?: number;
  discoverymethod?: string;
  disc_year?: number;
  ra?: number;
  dec?: number;
  sy_vmag?: number;
  pl_facility?: string;
}

export interface Star {
  id: string;
  ra: number;
  dec: number;
  magnitude: number;
  distance?: number;
  color?: string;
  name?: string;
  spectralType?: string;
}

export interface Constellation {
  id: string;
  name: string;
  description?: string;
  starIds: string[];
  connections: Array<[string, string]>;
  createdBy?: string;
  createdAt: Date;
}

export interface ViewSettings {
  showStarNames: boolean;
  showMagnitudeLabels: boolean;
  showConstellationLines: boolean;
  showGrid: boolean;
  fieldOfView: number;
  minMagnitude: number;
  maxMagnitude: number;
}

export interface SkyPosition {
  azimuth: number;
  altitude: number;
  ra: number;
  dec: number;
}

export interface ExoplanetPosition {
  ra: number;
  dec: number;
  distance: number;
}

export interface CameraControls {
  rotation: {
    x: number;
    y: number;
    z: number;
  };
  zoom: number;
  target: {
    x: number;
    y: number;
    z: number;
  };
}
