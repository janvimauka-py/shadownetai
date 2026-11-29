import { storageService } from './storageService';

export interface GeoapifyPlace {
  id: string;
  name: string;
  category: 'hospital' | 'police' | 'fire_station' | 'shelter';
  address: string;
  lat: number;
  lng: number;
  distanceMeters?: number;
}

export class GeoapifyService {
  private static defaultKey = '5322aa73903149fcb46bba2ad804577a';

  public static getApiKey(): string {
    return (
      localStorage.getItem('shadow_geoapify_key') ||
      import.meta.env.VITE_GEOAPIFY_API_KEY ||
      this.defaultKey
    );
  }

  public static saveApiKey(key: string): void {
    localStorage.setItem('shadow_geoapify_key', key);
  }

  /**
   * Returns Geoapify Tile Layer URL template for Leaflet
   */
  public static getTileLayerUrl(style: 'osm-bright' | 'osm-liberty' | 'positron' = 'osm-bright'): string {
    const key = this.getApiKey();
    return `https://maps.geoapify.com/v1/tile/${style}/{z}/{x}/{y}.png?apiKey=${key}`;
  }

  /**
   * Searches any Indian location, district, or landmark
   */
  public static async searchAddress(query: string, country = 'in'): Promise<{
    name: string;
    formatted: string;
    lat: number;
    lng: number;
  }[]> {
    if (!query || query.trim().length < 2) return [];
    const key = this.getApiKey();

    try {
      const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
        query
      )}&filter=countrycode:${country}&limit=5&apiKey=${key}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`Geoapify geocoding failed: ${res.status}`);
      const data = await res.json();

      return (data.features || []).map((f: any) => ({
        name: f.properties?.name || f.properties?.city || f.properties?.county || query,
        formatted: f.properties?.formatted || query,
        lat: f.geometry?.coordinates[1],
        lng: f.geometry?.coordinates[0]
      }));
    } catch (e) {
      console.warn('Geoapify searchAddress fallback:', e);
      return [];
    }
  }

  /**
   * Reverse geocodes coordinates into an Indian street & district address
   */
  public static async reverseGeocode(lat: number, lng: number): Promise<string> {
    const key = this.getApiKey();
    try {
      const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&apiKey=${key}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Reverse geocode error: ${res.status}`);
      const data = await res.json();
      return (
        data.features?.[0]?.properties?.formatted ||
        `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`
      );
    } catch {
      return `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`;
    }
  }

  /**
   * Discovers genuine nearby hospitals, police stations, and fire rescue facilities
   */
  public static async fetchNearbyEmergencyFacilities(
    lat: number,
    lng: number,
    radiusMeters = 8000
  ): Promise<GeoapifyPlace[]> {
    const key = this.getApiKey();
    const categories = 'healthcare.hospital,service.police,service.fire_station';

    try {
      const url = `https://api.geoapify.com/v2/places?categories=${categories}&filter=circle:${lng},${lat},${radiusMeters}&limit=12&apiKey=${key}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Places API error: ${res.status}`);
      const data = await res.json();

      return (data.features || []).map((f: any) => {
        const cats = f.properties?.categories || [];
        let category: GeoapifyPlace['category'] = 'hospital';
        if (cats.some((c: string) => c.includes('police'))) category = 'police';
        else if (cats.some((c: string) => c.includes('fire'))) category = 'fire_station';

        return {
          id: f.properties?.place_id || `place-${Math.random()}`,
          name: f.properties?.name || (category === 'hospital' ? 'Emergency Clinic / Hospital' : 'Emergency Station'),
          category,
          address: f.properties?.formatted || f.properties?.address_line2 || 'Local Sector',
          lat: f.geometry?.coordinates[1],
          lng: f.geometry?.coordinates[0],
          distanceMeters: f.properties?.distance
        };
      });
    } catch (e) {
      console.warn('Geoapify fetchNearbyEmergencyFacilities error:', e);
      return [];
    }
  }
}
