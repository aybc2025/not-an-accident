export const BASE = import.meta.env.BASE_URL;
export const DATA = (file) => `${BASE}data/${file}`;

export const CITY_CENTER = [-122.917, 49.2105];
export const CITY_BOUNDS = [[-122.9705, 49.1735], [-122.8705, 49.2405]];
export const SINCE_YEAR = 2015;

export const MODES = {
  walking: { label: 'Walking', group: 'foot' },
  skateboard: { label: 'Skateboarding', group: 'foot' },
  cycling: { label: 'Cycling', group: 'bike' },
  motorcycle: { label: 'Motorcycle', group: 'motorcycle' },
  vehicle: { label: 'In a vehicle', group: 'vehicle' },
  unknown: { label: 'Not yet reported', group: 'unknown' },
};

export const MODE_GROUPS = [
  { id: 'foot', label: 'Walking or rolling' },
  { id: 'bike', label: 'Cycling' },
  { id: 'motorcycle', label: 'Motorcycle' },
  { id: 'vehicle', label: 'In a vehicle' },
  { id: 'unknown', label: 'Not yet reported' },
];

export const VEHICLES = {
  car: 'Car', 'suv-pickup': 'SUV or pickup', van: 'Van', bus: 'Transit bus',
  'commercial-truck': 'Commercial truck', semi: 'Semi-trailer truck', motorcycle: 'Motorcycle', unknown: 'Not reported',
};
export const HEAVY = ['semi', 'commercial-truck', 'bus'];

export const OWNERS = {
  provincial: 'Provincial highway',
  mrn: 'Major road (TransLink network)',
  city: 'City street',
  private: 'Parking lot or private road',
};

export const LIGHT = { daylight: 'Daylight', twilight: 'Twilight', dark: 'Dark' };

export const ROUTES = [
  { id: 'map', label: 'Map' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'data', label: 'Data' },
  { id: 'solutions', label: 'What works' },
  { id: 'corridors', label: 'Roads' },
  { id: 'act', label: 'Act' },
  { id: 'about', label: 'About' },
];

export const REPO_ISSUES = 'https://github.com/aybc2025/not-an-accident/issues/new';
