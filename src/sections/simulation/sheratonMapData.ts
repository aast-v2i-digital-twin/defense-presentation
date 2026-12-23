// Cartographic geometry modeled on the AAST Sheraton (Heliopolis) OpenStreetMap
// layout from the source simulation map and OMNeT++ recording (viewBox 1200 x 520).

export interface Point {
  x: number;
  y: number;
}

export interface RoadSegment {
  id: string;
  d: string;
  kind: 'arterial' | 'primary' | 'local';
}

export interface VehicleTrack {
  id: string;
  label: string;
  waypoints: Point[];
  speed: number; // cycles per 20s film
  phase: number; // 0..1 initial offset along path
  role: 'hero' | 'forged' | 'traffic';
}

export const MAP_VIEWBOX = { width: 1200, height: 520 } as const;

// AAST Sheraton campus footprint (west-central block, matching OSM & source map)
export const AAST_CAMPUS_POLYGON =
  '474,162 536,157 544,274 480,279';

export const AAST_CENTER: Point = { x: 509, y: 218 };

// RSU tower positioned just southeast of the AAST campus, ~300 m coverage radius
export const RSU_POS: Point = { x: 632, y: 274 };
export const RSU_RANGE_RADIUS = 224;

// Subtle city block footprints for cartographic depth
export const CITY_BLOCKS: Array<{ x: number; y: number; w: number; h: number }> = [
  // North of campus
  { x: 392, y: 88, w: 62, h: 40 },
  { x: 472, y: 84, w: 58, h: 42 },
  { x: 548, y: 80, w: 66, h: 44 },
  { x: 632, y: 76, w: 64, h: 44 },
  { x: 714, y: 72, w: 68, h: 44 },
  // West of campus
  { x: 392, y: 158, w: 56, h: 52 },
  { x: 394, y: 226, w: 56, h: 54 },
  { x: 398, y: 298, w: 56, h: 46 },
  // East of campus / around RSU
  { x: 564, y: 154, w: 56, h: 48 },
  { x: 640, y: 148, w: 62, h: 50 },
  { x: 720, y: 144, w: 66, h: 50 },
  { x: 566, y: 220, w: 52, h: 48 },
  { x: 654, y: 214, w: 50, h: 44 },
  { x: 724, y: 210, w: 64, h: 52 },
  // South blocks
  { x: 480, y: 300, w: 62, h: 42 },
  { x: 566, y: 294, w: 58, h: 44 },
  { x: 648, y: 292, w: 58, h: 44 },
  { x: 726, y: 288, w: 64, h: 44 },
  // Outer south commercial blocks
  { x: 540, y: 382, w: 52, h: 66 },
  { x: 612, y: 378, w: 52, h: 66 },
  { x: 684, y: 374, w: 52, h: 66 },
  { x: 756, y: 370, w: 52, h: 66 },
];

export const SHERATON_ROADS: RoadSegment[] = [
  // Al-Moshir Ahmed Ismail St (major western arterial)
  { id: 'moshir-main', d: 'M 218,16 L 348,184 L 368,360 L 382,504', kind: 'arterial' },
  { id: 'moshir-ramp', d: 'M 244,44 C 220,145 190,235 204,294 C 216,342 276,346 364,344', kind: 'local' },

  // Al-Shaheed Sayed Zakaria St (major eastern arterial)
  { id: 'zakaria-main', d: 'M 800,16 L 828,348 L 838,504', kind: 'arterial' },

  // Primary horizontal Sheraton avenues
  { id: 'ave-north', d: 'M 332,140 L 812,116', kind: 'primary' },
  { id: 'ave-mid', d: 'M 346,214 L 818,194', kind: 'primary' },
  { id: 'ave-south-campus', d: 'M 358,290 L 824,272', kind: 'primary' },
  { id: 'ave-southern-corridor', d: 'M 366,362 L 960,336', kind: 'arterial' },

  // Local cross streets
  { id: 'st-west-1', d: 'M 462,74 L 474,358', kind: 'local' },
  { id: 'st-campus-east', d: 'M 552,70 L 564,354', kind: 'primary' },
  { id: 'st-rsu', d: 'M 630,66 L 642,350', kind: 'primary' },
  { id: 'st-east-1', d: 'M 710,62 L 722,346', kind: 'local' },
  { id: 'ave-top', d: 'M 378,78 L 806,58', kind: 'local' },
];

// Vehicles moving along authentic Sheraton street segments
export const VEHICLE_TRACKS: VehicleTrack[] = [
  // Hero vehicle (VEH-04): glides along the campus-south corridor toward RSU,
  // then turns north near the campus east street for clear framing during focus.
  {
    id: 'veh-hero',
    label: 'VEH-04',
    role: 'hero',
    speed: 0.45,
    phase: 0.08,
    waypoints: [
      { x: 376, y: 289 },
      { x: 470, y: 285 },
      { x: 558, y: 281 },
      { x: 554, y: 206 },
      { x: 468, y: 209 },
      { x: 464, y: 134 },
      { x: 550, y: 130 },
    ],
  },
  // Forged / tampered vehicle (VEH-09): approaches from the northwest grid
  {
    id: 'veh-forged',
    label: 'VEH-09',
    role: 'forged',
    speed: 0.42,
    phase: 0.14,
    waypoints: [
      { x: 356, y: 139 },
      { x: 464, y: 134 },
      { x: 552, y: 130 },
      { x: 632, y: 126 },
      { x: 636, y: 202 },
    ],
  },
  // Supporting ambient traffic moving across the Sheraton grid
  {
    id: 'veh-01',
    label: 'VEH-01',
    role: 'traffic',
    speed: 0.55,
    phase: 0.1,
    waypoints: [
      { x: 808, y: 116 },
      { x: 630, y: 125 },
      { x: 464, y: 134 },
      { x: 338, y: 140 },
    ],
  },
  {
    id: 'veh-02',
    label: 'VEH-02',
    role: 'traffic',
    speed: 0.5,
    phase: 0.35,
    waypoints: [
      { x: 374, y: 362 },
      { x: 564, y: 353 },
      { x: 722, y: 346 },
      { x: 828, y: 342 },
    ],
  },
  {
    id: 'veh-03',
    label: 'VEH-03',
    role: 'traffic',
    speed: 0.48,
    phase: 0.62,
    waypoints: [
      { x: 710, y: 66 },
      { x: 716, y: 200 },
      { x: 722, y: 344 },
    ],
  },
  {
    id: 'veh-05',
    label: 'VEH-05',
    role: 'traffic',
    speed: 0.52,
    phase: 0.25,
    waypoints: [
      { x: 804, y: 58 },
      { x: 818, y: 230 },
      { x: 834, y: 420 },
    ],
  },
  {
    id: 'veh-06',
    label: 'VEH-06',
    role: 'traffic',
    speed: 0.46,
    phase: 0.72,
    waypoints: [
      { x: 242, y: 48 },
      { x: 348, y: 184 },
      { x: 368, y: 360 },
      { x: 380, y: 486 },
    ],
  },
  {
    id: 'veh-07',
    label: 'VEH-07',
    role: 'traffic',
    speed: 0.58,
    phase: 0.48,
    waypoints: [
      { x: 816, y: 194 },
      { x: 636, y: 202 },
      { x: 554, y: 206 },
      { x: 562, y: 352 },
    ],
  },
  {
    id: 'veh-08',
    label: 'VEH-08',
    role: 'traffic',
    speed: 0.44,
    phase: 0.84,
    waypoints: [
      { x: 630, y: 68 },
      { x: 636, y: 202 },
      { x: 718, y: 198 },
      { x: 816, y: 194 },
    ],
  },
];

/** Sample position and heading angle (degrees) along a polyline at normalized t in [0, 1]. */
export function sampleTrack(waypoints: Point[], rawT: number): { x: number; y: number; angle: number } {
  const t = ((rawT % 1) + 1) % 1;
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const dx = waypoints[i + 1].x - waypoints[i].x;
    const dy = waypoints[i + 1].y - waypoints[i].y;
    const len = Math.hypot(dx, dy);
    lengths.push(len);
    total += len;
  }
  if (total === 0) return { x: waypoints[0].x, y: waypoints[0].y, angle: 0 };

  let target = t * total;
  for (let i = 0; i < lengths.length; i++) {
    if (target <= lengths[i] || i === lengths.length - 1) {
      const ratio = lengths[i] === 0 ? 0 : Math.min(1, Math.max(0, target / lengths[i]));
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      return {
        x: a.x + (b.x - a.x) * ratio,
        y: a.y + (b.y - a.y) * ratio,
        angle,
      };
    }
    target -= lengths[i];
  }
  const last = waypoints[waypoints.length - 1];
  return { x: last.x, y: last.y, angle: 0 };
}
