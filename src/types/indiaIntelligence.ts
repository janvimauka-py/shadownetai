export type DisasterCategory = 
  | 'WEATHER_RAINFALL' 
  | 'FLOOD' 
  | 'CYCLONE_COASTAL' 
  | 'EARTHQUAKE' 
  | 'LANDSLIDE' 
  | 'FOREST_FIRE' 
  | 'OTHER';

export type AlertSeverity = 
  | 'CRITICAL_RED'    // Severe life threat / Evacuate immediately
  | 'ALERT_ORANGE'     // Be prepared / Dangerous conditions
  | 'WARNING_YELLOW'   // Be updated / Advisory
  | 'WATCH_GREEN';     // Normal monitoring / Advisory lifted

export type VerificationStatus = 
  | 'OFFICIAL_ALERT'
  | 'VERIFIED_COMMUNITY_REPORT'
  | 'UNVERIFIED_COMMUNITY_REPORT'
  | 'EXPIRED_INFORMATION'
  | 'DATA_UNAVAILABLE';

export type IssuingAuthority = 
  | 'NDMA_SACHET'
  | 'IMD'
  | 'CWC'
  | 'INCOIS'
  | 'NCS'
  | 'GSI'
  | 'ISRO_NDEM'
  | 'STATE_SDMA';

export interface IndianState {
  code: string; // e.g. "MH", "RJ", "AS", "DL"
  name: string;
  type: 'STATE' | 'UT';
  capital: string;
  lat: number;
  lng: number;
  bounds?: [[number, number], [number, number]];
  primaryRisks: DisasterCategory[];
  districtsCount: number;
  sdmaPortal: string;
}

export interface OfficialAlert {
  id: string;
  title: string;
  description: string;
  category: DisasterCategory;
  severity: AlertSeverity;
  verificationStatus: VerificationStatus;
  issuingAuthority: IssuingAuthority;
  authorityFullName: string;
  sourceUrl: string;
  stateCode: string; // State code or 'PAN_INDIA'
  stateName: string;
  affectedDistricts: string[];
  lat: number;
  lng: number;
  publishedAt: number;
  expiresAt: number;
  isDemoData: boolean;
  rawPayloadSnippet?: string;
  instructions?: string[];
}

export interface DataSourceStatus {
  id: IssuingAuthority;
  name: string;
  agency: string;
  portalUrl: string;
  dataType: string;
  connectionState: 'CONNECTED' | 'PARTIALLY_AVAILABLE' | 'CORS_RESTRICTED' | 'DISCONNECTED';
  lastChecked: number;
  lastSuccess: number | null;
  recordsCount: number;
  notes: string;
}

export const INDIAN_STATES_REGISTRY: IndianState[] = [
  { code: 'AP', name: 'Andhra Pradesh', type: 'STATE', capital: 'Amaravati', lat: 15.9129, lng: 79.7400, primaryRisks: ['CYCLONE_COASTAL', 'FLOOD', 'WEATHER_RAINFALL'], districtsCount: 26, sdmaPortal: 'https://apsdma.ap.gov.in/' },
  { code: 'AR', name: 'Arunachal Pradesh', type: 'STATE', capital: 'Itanagar', lat: 28.2180, lng: 94.7278, primaryRisks: ['LANDSLIDE', 'EARTHQUAKE', 'WEATHER_RAINFALL'], districtsCount: 26, sdmaPortal: 'http://arunachalpradesh.gov.in/' },
  { code: 'AS', name: 'Assam', type: 'STATE', capital: 'Dispur', lat: 26.2006, lng: 92.9376, primaryRisks: ['FLOOD', 'WEATHER_RAINFALL', 'EARTHQUAKE'], districtsCount: 35, sdmaPortal: 'https://asdma.assam.gov.in/' },
  { code: 'BR', name: 'Bihar', type: 'STATE', capital: 'Patna', lat: 25.0961, lng: 85.3131, primaryRisks: ['FLOOD', 'WEATHER_RAINFALL', 'EARTHQUAKE'], districtsCount: 38, sdmaPortal: 'https://bsdma.org/' },
  { code: 'CG', name: 'Chhattisgarh', type: 'STATE', capital: 'Raipur', lat: 21.2787, lng: 81.8661, primaryRisks: ['FOREST_FIRE', 'WEATHER_RAINFALL', 'FLOOD'], districtsCount: 33, sdmaPortal: 'https://revenue.cg.nic.in/' },
  { code: 'GA', name: 'Goa', type: 'STATE', capital: 'Panaji', lat: 15.2993, lng: 74.1240, primaryRisks: ['CYCLONE_COASTAL', 'WEATHER_RAINFALL'], districtsCount: 2, sdmaPortal: 'https://dm.goa.gov.in/' },
  { code: 'GJ', name: 'Gujarat', type: 'STATE', capital: 'Gandhinagar', lat: 22.2587, lng: 71.1924, primaryRisks: ['CYCLONE_COASTAL', 'EARTHQUAKE', 'FLOOD'], districtsCount: 33, sdmaPortal: 'https://gsdma.org/' },
  { code: 'HR', name: 'Haryana', type: 'STATE', capital: 'Chandigarh', lat: 29.0588, lng: 76.0856, primaryRisks: ['WEATHER_RAINFALL', 'FLOOD'], districtsCount: 22, sdmaPortal: 'https://revenueharyana.gov.in/' },
  { code: 'HP', name: 'Himachal Pradesh', type: 'STATE', capital: 'Shimla', lat: 31.1048, lng: 77.1734, primaryRisks: ['LANDSLIDE', 'EARTHQUAKE', 'WEATHER_RAINFALL'], districtsCount: 12, sdmaPortal: 'https://hpsdma.nic.in/' },
  { code: 'JH', name: 'Jharkhand', type: 'STATE', capital: 'Ranchi', lat: 23.6102, lng: 85.2799, primaryRisks: ['WEATHER_RAINFALL', 'FOREST_FIRE', 'FLOOD'], districtsCount: 24, sdmaPortal: 'https://disaster.jharkhand.gov.in/' },
  { code: 'KA', name: 'Karnataka', type: 'STATE', capital: 'Bengaluru', lat: 15.3173, lng: 75.7139, primaryRisks: ['WEATHER_RAINFALL', 'FLOOD', 'CYCLONE_COASTAL', 'LANDSLIDE'], districtsCount: 31, sdmaPortal: 'https://ksdma.karnataka.gov.in/' },
  { code: 'KL', name: 'Kerala', type: 'STATE', capital: 'Thiruvananthapuram', lat: 10.8505, lng: 76.2711, primaryRisks: ['LANDSLIDE', 'FLOOD', 'CYCLONE_COASTAL', 'WEATHER_RAINFALL'], districtsCount: 14, sdmaPortal: 'https://sdma.kerala.gov.in/' },
  { code: 'MP', name: 'Madhya Pradesh', type: 'STATE', capital: 'Bhopal', lat: 22.9734, lng: 78.6569, primaryRisks: ['FLOOD', 'FOREST_FIRE', 'WEATHER_RAINFALL'], districtsCount: 55, sdmaPortal: 'https://mpsdma.nic.in/' },
  { code: 'MH', name: 'Maharashtra', type: 'STATE', capital: 'Mumbai', lat: 19.7515, lng: 75.7139, primaryRisks: ['CYCLONE_COASTAL', 'WEATHER_RAINFALL', 'FLOOD', 'LANDSLIDE'], districtsCount: 36, sdmaPortal: 'https://mahadma.maharashtra.gov.in/' },
  { code: 'MN', name: 'Manipur', type: 'STATE', capital: 'Imphal', lat: 24.6637, lng: 93.9063, primaryRisks: ['EARTHQUAKE', 'LANDSLIDE', 'FLOOD'], districtsCount: 16, sdmaPortal: 'https://manipur.gov.in/' },
  { code: 'ML', name: 'Meghalaya', type: 'STATE', capital: 'Shillong', lat: 25.4670, lng: 91.3662, primaryRisks: ['WEATHER_RAINFALL', 'LANDSLIDE', 'EARTHQUAKE'], districtsCount: 12, sdmaPortal: 'https://msdma.gov.in/' },
  { code: 'MZ', name: 'Mizoram', type: 'STATE', capital: 'Aizawl', lat: 23.1645, lng: 92.9376, primaryRisks: ['LANDSLIDE', 'EARTHQUAKE'], districtsCount: 11, sdmaPortal: 'https://dmr.mizoram.gov.in/' },
  { code: 'NL', name: 'Nagaland', type: 'STATE', capital: 'Kohima', lat: 26.1584, lng: 94.5624, primaryRisks: ['EARTHQUAKE', 'LANDSLIDE'], districtsCount: 16, sdmaPortal: 'https://nsdma.nagaland.gov.in/' },
  { code: 'OD', name: 'Odisha', type: 'STATE', capital: 'Bhubaneswar', lat: 20.9517, lng: 85.0985, primaryRisks: ['CYCLONE_COASTAL', 'FLOOD', 'WEATHER_RAINFALL'], districtsCount: 30, sdmaPortal: 'https://osdma.org/' },
  { code: 'PB', name: 'Punjab', type: 'STATE', capital: 'Chandigarh', lat: 31.1471, lng: 75.3412, primaryRisks: ['FLOOD', 'WEATHER_RAINFALL'], districtsCount: 23, sdmaPortal: 'https://revenue.punjab.gov.in/' },
  { code: 'RJ', name: 'Rajasthan', type: 'STATE', capital: 'Jaipur', lat: 27.0238, lng: 74.2179, primaryRisks: ['WEATHER_RAINFALL', 'FLOOD'], districtsCount: 50, sdmaPortal: 'https://dm.rajasthan.gov.in/' },
  { code: 'SK', name: 'Sikkim', type: 'STATE', capital: 'Gangtok', lat: 27.5330, lng: 88.5122, primaryRisks: ['LANDSLIDE', 'EARTHQUAKE', 'FLOOD'], districtsCount: 6, sdmaPortal: 'https://sikkim.gov.in/' },
  { code: 'TN', name: 'Tamil Nadu', type: 'STATE', capital: 'Chennai', lat: 11.1271, lng: 78.6569, primaryRisks: ['CYCLONE_COASTAL', 'FLOOD', 'WEATHER_RAINFALL'], districtsCount: 38, sdmaPortal: 'https://tnsdma.tn.gov.in/' },
  { code: 'TS', name: 'Telangana', type: 'STATE', capital: 'Hyderabad', lat: 18.1124, lng: 79.0193, primaryRisks: ['FLOOD', 'WEATHER_RAINFALL'], districtsCount: 33, sdmaPortal: 'https://disastermanagement.telangana.gov.in/' },
  { code: 'TR', name: 'Tripura', type: 'STATE', capital: 'Agartala', lat: 23.9408, lng: 91.9882, primaryRisks: ['FLOOD', 'EARTHQUAKE'], districtsCount: 8, sdmaPortal: 'https://tripura.gov.in/' },
  { code: 'UP', name: 'Uttar Pradesh', type: 'STATE', capital: 'Lucknow', lat: 26.8467, lng: 80.9462, primaryRisks: ['FLOOD', 'WEATHER_RAINFALL', 'EARTHQUAKE'], districtsCount: 75, sdmaPortal: 'https://rahat.up.nic.in/' },
  { code: 'UK', name: 'Uttarakhand', type: 'STATE', capital: 'Dehradun', lat: 30.0668, lng: 79.0193, primaryRisks: ['LANDSLIDE', 'EARTHQUAKE', 'FLOOD', 'WEATHER_RAINFALL'], districtsCount: 13, sdmaPortal: 'https://usdma.uk.gov.in/' },
  { code: 'WB', name: 'West Bengal', type: 'STATE', capital: 'Kolkata', lat: 22.9868, lng: 87.8550, primaryRisks: ['CYCLONE_COASTAL', 'FLOOD', 'WEATHER_RAINFALL'], districtsCount: 23, sdmaPortal: 'https://wbdmd.gov.in/' },
  // Union Territories
  { code: 'DL', name: 'Delhi (NCT)', type: 'UT', capital: 'New Delhi', lat: 28.6139, lng: 77.2090, primaryRisks: ['FLOOD', 'EARTHQUAKE', 'WEATHER_RAINFALL'], districtsCount: 11, sdmaPortal: 'https://ddma.delhi.gov.in/' },
  { code: 'JK', name: 'Jammu & Kashmir', type: 'UT', capital: 'Srinagar / Jammu', lat: 33.7782, lng: 76.5762, primaryRisks: ['EARTHQUAKE', 'LANDSLIDE', 'FLOOD', 'WEATHER_RAINFALL'], districtsCount: 20, sdmaPortal: 'https://jksdma.nic.in/' },
  { code: 'LA', name: 'Ladakh', type: 'UT', capital: 'Leh', lat: 34.1526, lng: 77.5771, primaryRisks: ['EARTHQUAKE', 'LANDSLIDE'], districtsCount: 2, sdmaPortal: 'https://ladakh.nic.in/' },
  { code: 'CH', name: 'Chandigarh', type: 'UT', capital: 'Chandigarh', lat: 30.7333, lng: 76.7794, primaryRisks: ['WEATHER_RAINFALL'], districtsCount: 1, sdmaPortal: 'https://chandigarh.gov.in/' },
  { code: 'PY', name: 'Puducherry', type: 'UT', capital: 'Puducherry', lat: 11.9416, lng: 79.8083, primaryRisks: ['CYCLONE_COASTAL', 'WEATHER_RAINFALL'], districtsCount: 4, sdmaPortal: 'https://puducherry.gov.in/' },
  { code: 'AN', name: 'Andaman & Nicobar Islands', type: 'UT', capital: 'Port Blair', lat: 11.7401, lng: 92.6586, primaryRisks: ['EARTHQUAKE', 'CYCLONE_COASTAL'], districtsCount: 3, sdmaPortal: 'https://andaman.gov.in/' },
  { code: 'LD', name: 'Lakshadweep', type: 'UT', capital: 'Kavaratti', lat: 10.5667, lng: 72.6417, primaryRisks: ['CYCLONE_COASTAL'], districtsCount: 1, sdmaPortal: 'https://lakshadweep.gov.in/' },
  { code: 'DH', name: 'Dadra and Nagar Haveli and Daman and Diu', type: 'UT', capital: 'Daman', lat: 20.4283, lng: 72.8397, primaryRisks: ['CYCLONE_COASTAL'], districtsCount: 3, sdmaPortal: 'https://daman.nic.in/' }
];
