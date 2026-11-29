import { LocationCoords } from '../types';

export class LocationService {
  private static defaultCoords: LocationCoords = {
    lat: 28.6139,
    lng: 77.2090,
    accuracy: 15,
    address: 'Central Staging Sector, Zone 1'
  };

  /**
   * Requests browser geolocation with fallback to mock emergency coordinates
   */
  public static async getCurrentLocation(): Promise<{ coords: LocationCoords; error?: string }> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return {
        coords: this.defaultCoords,
        error: 'Geolocation is not supported by your browser. Using emergency staging coordinates.'
      };
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            coords: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy,
              altitude: position.coords.altitude,
              timestamp: position.timestamp,
              address: 'Current Live GPS Location'
            }
          });
        },
        (error) => {
          console.warn('Geolocation error or permission denied:', error.message);
          resolve({
            coords: this.defaultCoords,
            error: `Location access: ${error.message}. Using default emergency sector.`
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    });
  }

  /**
   * Calculates approximate distance in meters between two coordinates using Haversine formula
   */
  public static calculateDistance(coord1: LocationCoords, coord2: LocationCoords): number {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (coord1.lat * Math.PI) / 180;
    const phi2 = (coord2.lat * Math.PI) / 180;
    const deltaPhi = ((coord2.lat - coord1.lat) * Math.PI) / 180;
    const deltaLambda = ((coord2.lng - coord1.lng) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
  }
}
