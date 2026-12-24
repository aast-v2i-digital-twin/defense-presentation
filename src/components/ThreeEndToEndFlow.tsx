/*
 * ThreeEndToEndFlow.tsx
 *
 * Offline, WebGL-based interactive 3D pipeline viewer for the End-to-End
 * interaction slide ("From sensor to backend", hardware-link).
 *
 * Detailed dark-blue silhouette + cyan/gold EdgesGeometry aesthetic matching
 * ThreeEnclosure.tsx and ThreeHardwareComponents.tsx:
 *   - DVUs: Two stylized 3D vehicles on a curbed road segment, each with a
 *     roof-mounted DVU sensor pod, wheels, glass panes, headlights, and beacons
 *   - RSU: Roadside pole/cabinet mounted on the curb beside the road with
 *     cross-arm, weatherproof router box, dual/triple antennas, and expanding
 *     IEEE 802.11s wave rings reaching over the lane
 *   - Backend: Detailed 19-inch server rack with stacked 1U/2U blades, drive
 *     bays, patch panel, status LEDs, and orbiting TLS padlock emblem
 *   - Dashboard: Detailed operator display with mini-map pane, vehicle/alert
 *     markers, animated telemetry bars, and console base
 *
 * Zero remote dependencies.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useRef, useEffect, useState, useCallback } from 'react';
import * as _THREE from '../vendor/three/three.module.js';

const THREE: any = _THREE as any;

export type PipelineStageId = 'vehicles' | 'router' | 'backend' | 'digital-twin' | 'dashboard';

export interface PipelineStageDef {
  id: PipelineStageId;
  name: string;
  shortName: string;
  subtitle: string;
  summary: string;
  whatHappens: string;
  protocolLink: string;
  whyItMatters: string;
  spec: string;
  accent: number;
  baseColor: number;
  position: [number, number, number];
}

export const PIPELINE_STAGES: PipelineStageDef[] = [
  {
    id: 'vehicles',
    name: 'Two vehicle edge nodes',
    shortName: 'Vehicle Nodes',
    subtitle: 'On-board sensing & signing',
    summary:
      'Vehicle 1 (Raspberry Pi 4B) and Vehicle 2 (Pi 3B) monitor motion, GPS position, and camera cues locally, then emit compact alert and telemetry messages.',
    whatHappens:
      'Each vehicle unit samples the MPU6050 IMU and NEO-7 GPS, triggers forward camera verification on impact candidates, and updates the cabin LCD and buzzer.',
    protocolLink:
      'Local edge processing on Pi 4B / Pi 3B preparing signed messages for transmission over IEEE 802.11s.',
    whyItMatters:
      'Filtering and verifying at the edge keeps raw video off the link and cuts down false alerts before traffic hits the roadside network.',
    spec: '2 edge units · Vehicle 1 (Pi 4B) & Vehicle 2 (Pi 3B) · concept',
    accent: 0x5ce1ff,
    baseColor: 0x1e3857,
    position: [-4.15, 0, 0.35],
  },
  {
    id: 'router',
    name: 'Roadside router',
    shortName: 'Roadside Unit',
    subtitle: 'Local Wi-Fi & mesh bridging',
    summary:
      'The reused roadside router bridges messages between the two vehicle edge nodes and forwards verified reports onward to the backend.',
    whatHappens:
      'Receives local wireless packets from nearby vehicles, maintains local peer connectivity, and routes verified incident reports uplink.',
    protocolLink:
      'IEEE 802.11s local mesh carries vehicle messages between edge nodes and the reused roadside Wi-Fi bridge.',
    whyItMatters:
      'Reusing an off-the-shelf router gives the prototype an affordable, self-contained roadside anchor distinct from the IEEE 802.11p simulation.',
    spec: 'Reused router · roadside Wi-Fi & IEEE 802.11s local bridge',
    accent: 0xd4af5a,
    baseColor: 0x223e60,
    position: [-1.85, 0, -0.55],
  },
  {
    id: 'backend',
    name: 'TLS to backend',
    shortName: 'TLS Backend',
    subtitle: 'Encrypted ingest & storage',
    summary:
      'Verified reports travel from the roadside router through a TLS-protected channel to the backend server, which records incidents persistently.',
    whatHappens:
      'Terminates the encrypted uplink session, validates report integrity, and writes structured incident records and timestamps into backend storage.',
    protocolLink:
      'TLS transport encryption wraps verified reports between the roadside bridge and the backend service.',
    whyItMatters:
      'Protects incident payloads in transit against eavesdropping or tampering before operators act on the alert.',
    spec: 'TLS encrypted uplink · verified report ingestion & incident records',
    accent: 0xf3d98b,
    baseColor: 0x1b3452,
    position: [0.35, 0, -0.25],
  },
  {
    id: 'digital-twin',
    name: 'Digital twin',
    shortName: 'Digital Twin',
    subtitle: 'Live virtual road & vehicle state',
    summary:
      'Maintains a synchronized virtual mirror of both vehicles, road position, and incident state reconstructed from verified backend records.',
    whatHappens:
      'Updates virtual vehicle poses, speeds, and alert markers as verified telemetry arrives from the backend.',
    protocolLink:
      'Internal backend state-sync stream driving the live 3D twin representation.',
    whyItMatters:
      'Lets operators inspect crashes, near-misses, and nearby vehicle context without needing raw video streams.',
    spec: 'Synchronized virtual roadway & vehicle mirror · concept',
    accent: 0x5ce1ff,
    baseColor: 0x1e4268,
    position: [2.35, 0, 0.1],
  },
  {
    id: 'dashboard',
    name: 'Proposed dashboard',
    shortName: 'Dashboard',
    subtitle: 'Live incident visualization',
    summary:
      'The backend updates the proposed dashboard view so operators can track active incidents, node health, and location markers in one place.',
    whatHappens:
      'Streams fresh incident status, location coordinates, and vehicle telemetry updates into the monitoring interface.',
    protocolLink:
      'Digital twin and backend records feed the proposed operator dashboard (concept stage).',
    whyItMatters:
      'Turns raw sensor triggers and verified alerts into an immediate, actionable operational picture for roadside monitoring.',
    spec: 'Proposed operator dashboard · real-time incident records',
    accent: 0x5ce1ff,
    baseColor: 0x254569,
    position: [4.35, 0, 0.2],
  },
];

function addWithEdges(
  parent: any,
  geometry: any,
  material: any,
  edgeColor = 0x5ce1ff,
  edgeOpacity = 0.52,
  tag?: string,
) {
  const mesh = new THREE.Mesh(geometry, material);
  if (tag) mesh.userData.edgeTag = tag;
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry, 22),
    new THREE.LineBasicMaterial({
      color: edgeColor,
      transparent: true,
      opacity: edgeOpacity,
    }),
  );
  if (tag) edges.userData.edgeTag = tag;
  mesh.add(edges);
  parent.add(mesh);
  return { mesh, edges };
}

function createSilhouetteMat(color: number, roughness = 0.42, metalness = 0.35) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: 0x071a30,
    emissiveIntensity: 0.35,
  });
}

function buildRoadSegment() {
  const road = new THREE.Group();

  // Dark asphalt road surface spanning beneath DVUs and along the RSU
  const asphaltGeo = new THREE.BoxGeometry(4.45, 0.08, 1.92);
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x0d1b2e,
    roughness: 0.88,
    metalness: 0.12,
  });
  const { mesh: asphalt } = addWithEdges(road, asphaltGeo, asphaltMat, 0x2a5684, 0.42, 'road');
  asphalt.position.set(-2.25, 0.04, 0.38);

  // Raised concrete curbs on both sides of the road
  const curbMat = createSilhouetteMat(0x18314f, 0.72, 0.18);
  const curbGeo = new THREE.BoxGeometry(4.45, 0.14, 0.16);
  const { mesh: curbBack } = addWithEdges(road, curbGeo, curbMat, 0x5ce1ff, 0.25, 'road');
  curbBack.position.set(-2.25, 0.07, -0.62);

  const { mesh: curbFront } = addWithEdges(road, curbGeo, curbMat, 0x5ce1ff, 0.2, 'road');
  curbFront.position.set(-2.25, 0.07, 1.38);

  // Sidewalk apron behind the back curb where the RSU sits
  const walkGeo = new THREE.BoxGeometry(4.45, 0.1, 0.88);
  const walkMat = createSilhouetteMat(0x122640, 0.82, 0.12);
  const { mesh: walk } = addWithEdges(road, walkGeo, walkMat, 0x2c5c8a, 0.3, 'road');
  walk.position.set(-2.25, 0.05, -1.12);

  // Lane edge lines
  const lineMat = new THREE.MeshBasicMaterial({
    color: 0x5ce1ff,
    transparent: true,
    opacity: 0.38,
  });
  const edgeLineGeo = new THREE.PlaneGeometry(4.25, 0.032);
  edgeLineGeo.rotateX(-Math.PI / 2);

  const backLine = new THREE.Mesh(edgeLineGeo, lineMat);
  backLine.position.set(-2.25, 0.083, -0.44);
  road.add(backLine);

  const frontLine = new THREE.Mesh(edgeLineGeo, lineMat);
  frontLine.position.set(-2.25, 0.083, 1.2);
  road.add(frontLine);

  // Dashed center lane divider
  const dashMat = new THREE.MeshBasicMaterial({
    color: 0xf3d98b,
    transparent: true,
    opacity: 0.6,
  });
  const dashGeo = new THREE.PlaneGeometry(0.42, 0.042);
  dashGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.position.set(-4.05 + i * 0.72, 0.084, 0.38);
    road.add(dash);
  }

  road.position.x = -0.8;
  return road;
}

function buildSedan(baseColor: number, isLead: boolean) {
  const car = new THREE.Group();
  const bodyMat = createSilhouetteMat(baseColor, 0.34, 0.48);
  const trimMat = createSilhouetteMat(0x10243d, 0.55, 0.32);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x164166,
    emissive: 0x0b2a47,
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.65,
    transparent: true,
    opacity: 0.88,
  });

  // Extruded sedan side-profile silhouette (centered along X, width along Z)
  const profile = new THREE.Shape();
  profile.moveTo(-0.62, 0.12);
  profile.lineTo(-0.62, 0.28);
  profile.lineTo(-0.56, 0.34);
  profile.lineTo(-0.34, 0.36); // trunk deck
  profile.lineTo(-0.18, 0.54); // rear window slope
  profile.lineTo(0.16, 0.54);  // roof line
  profile.lineTo(0.32, 0.35);  // windshield slope
  profile.lineTo(0.56, 0.31);  // hood
  profile.lineTo(0.62, 0.22);  // nose bumper
  profile.lineTo(0.62, 0.12);
  profile.closePath();

  const carGeo = new THREE.ExtrudeGeometry(profile, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  carGeo.translate(0, 0, -0.26);
  addWithEdges(car, carGeo, bodyMat, 0x5ce1ff, 0.62, 'primary');

  // Side glass inset band
  const sideGlassGeo = new THREE.BoxGeometry(0.42, 0.12, 0.585);
  const sideGlass = new THREE.Mesh(sideGlassGeo, glassMat);
  sideGlass.position.set(-0.01, 0.435, 0);
  car.add(sideGlass);

  // Windshield pane
  const wsGeo = new THREE.BoxGeometry(0.03, 0.21, 0.46);
  const ws = new THREE.Mesh(wsGeo, glassMat);
  ws.position.set(0.255, 0.44, 0);
  ws.rotation.z = -0.68;
  car.add(ws);

  // Rear window pane
  const rwGeo = new THREE.BoxGeometry(0.03, 0.21, 0.46);
  const rw = new THREE.Mesh(rwGeo, glassMat);
  rw.position.set(-0.265, 0.44, 0);
  rw.rotation.z = 0.68;
  car.add(rw);

  // 4 wheels with cyan rim edges
  const tireGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.09, 18);
  tireGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.096, 12);
  rimGeo.rotateX(Math.PI / 2);
  const wheelCoords: Array<[number, number]> = [
    [-0.38, 0.275],
    [-0.38, -0.275],
    [0.37, 0.275],
    [0.37, -0.275],
  ];
  wheelCoords.forEach(([wx, wz]) => {
    const { mesh: tire } = addWithEdges(car, tireGeo, trimMat, 0x5ce1ff, 0.35, 'detail');
    tire.position.set(wx, 0.115, wz);
    const rim = new THREE.Mesh(rimGeo, createSilhouetteMat(0x285482, 0.3, 0.65));
    rim.position.set(wx, 0.115, wz);
    car.add(rim);
  });

  // Headlights (front +X)
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xf6efdc,
    emissive: 0x5ce1ff,
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });
  [-0.17, 0.17].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 0.11), headMat);
    hl.position.set(0.625, 0.24, z);
    car.add(hl);
  });

  // Taillights (rear -X)
  const tailMat = new THREE.MeshStandardMaterial({
    color: isLead ? 0xf3d98b : 0xff7b6b,
    emissive: isLead ? 0xd4af5a : 0xd9483b,
    emissiveIntensity: 0.95,
    roughness: 0.25,
  });
  [-0.18, 0.18].forEach((z) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.12), tailMat);
    tl.position.set(-0.625, 0.27, z);
    car.add(tl);
  });

  // Roof-mounted DVU enclosure pod (connects back to the 3D enclosure slide)
  const podGeo = new THREE.BoxGeometry(0.24, 0.075, 0.18);
  const { mesh: pod } = addWithEdges(
    car,
    podGeo,
    createSilhouetteMat(0x28507d, 0.32, 0.45),
    0xf3d98b,
    0.72,
    'detail',
  );
  pod.position.set(-0.02, 0.605, 0);

  // Tiny fin antenna & pulsing status beacon on DVU pod
  const finGeo = new THREE.BoxGeometry(0.08, 0.055, 0.018);
  const fin = new THREE.Mesh(finGeo, trimMat);
  fin.position.set(-0.08, 0.66, 0);
  car.add(fin);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x5ce1ff,
    emissive: 0x5ce1ff,
    emissiveIntensity: 1.2,
    roughness: 0.18,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), beaconMat);
  beacon.position.set(0.05, 0.665, 0);
  car.add(beacon);

  return { car, beacon };
}

function buildVehiclePair(baseColor: number) {
  const g = new THREE.Group();
  const beacons: any[] = [];

  // Two vehicles driving on separate lanes of the road segment
  // Positions are relative to PIPELINE_STAGES[0].position = [-3.35, 0, 0.35]
  const placements: Array<{ x: number; z: number; lead: boolean }> = [
    { x: 0.62, z: -0.34, lead: true },  // Vehicle 1 · Pi 4B (near lane, ahead)
    { x: -0.45, z: 0.36, lead: false }, // Vehicle 2 · Pi 3B (far lane, trailing)
  ];

  placements.forEach(({ x, z, lead }) => {
    const { car, beacon } = buildSedan(baseColor, lead);
    car.position.set(x, 0.08, z);
    g.add(car);
    beacons.push(beacon);
  });

  return { group: g, beacons };
}

function buildRoadsideUnit(baseColor: number) {
  const g = new THREE.Group();
  const poleMat = createSilhouetteMat(0x214063, 0.35, 0.58);
  const cabMat = createSilhouetteMat(baseColor, 0.38, 0.45);
  const darkMat = createSilhouetteMat(0x0f2238, 0.55, 0.35);

  // Relative to PIPELINE_STAGES[1].position = [-1.05, 0, -0.55]
  // Mount plinth directly on the sidewalk apron behind the road curb (z = -0.52 relative -> world z = -1.07)
  const plinthGeo = new THREE.BoxGeometry(0.56, 0.14, 0.52);
  const { mesh: plinth } = addWithEdges(g, plinthGeo, darkMat, 0x5ce1ff, 0.42, 'detail');
  plinth.position.set(0, 0.14, -0.52);

  // Tapered vertical steel pole mast
  const mastGeo = new THREE.CylinderGeometry(0.055, 0.082, 2.02, 14);
  const { mesh: mast } = addWithEdges(g, mastGeo, poleMat, 0x5ce1ff, 0.56, 'primary');
  mast.position.set(0, 1.18, -0.52);

  // Pole cap
  const capGeo = new THREE.CylinderGeometry(0.072, 0.06, 0.06, 14);
  const cap = new THREE.Mesh(capGeo, darkMat);
  cap.position.set(0, 2.21, -0.52);
  g.add(cap);

  // Horizontal mounting cross-arm overhanging slightly toward the roadway (+Z)
  const armGeo = new THREE.BoxGeometry(0.11, 0.09, 0.72);
  const { mesh: arm } = addWithEdges(g, armGeo, poleMat, 0x5ce1ff, 0.5, 'detail');
  arm.position.set(0, 1.72, -0.18);

  // Angled support brace under cross-arm
  const braceGeo = new THREE.BoxGeometry(0.055, 0.055, 0.46);
  const { mesh: brace } = addWithEdges(g, braceGeo, poleMat, 0x5ce1ff, 0.35, 'detail');
  brace.position.set(0, 1.56, -0.34);
  brace.rotation.x = -0.68;

  // Weatherproof RSU cabinet / router enclosure mounted on the pole
  const cabGeo = new THREE.BoxGeometry(0.52, 0.64, 0.34);
  const { mesh: cab } = addWithEdges(g, cabGeo, cabMat, 0x5ce1ff, 0.68, 'primary');
  cab.position.set(0, 0.94, -0.34);

  // Cabinet ventilation slats
  for (let i = 0; i < 4; i++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.025), darkMat);
    vent.position.set(-0.04, 0.76 + i * 0.065, -0.165);
    g.add(vent);
  }

  // Front router status LED strip on cabinet
  const ledMats: any[] = [];
  for (let i = 0; i < 3; i++) {
    const lm = new THREE.MeshStandardMaterial({
      color: i === 0 ? 0xf3d98b : 0x5ce1ff,
      emissive: i === 0 ? 0xf3d98b : 0x5ce1ff,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    });
    ledMats.push(lm);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), lm);
    led.position.set(0.16, 1.12 - i * 0.08, -0.16);
    g.add(led);
  }

  // Roadside directional transceiver panel hanging over the road edge
  const panelGeo = new THREE.BoxGeometry(0.34, 0.24, 0.14);
  const { mesh: panel } = addWithEdges(g, panelGeo, cabMat, 0xf3d98b, 0.62, 'detail');
  panel.position.set(0, 1.68, 0.16);
  panel.rotation.x = 0.28;

  // Dual + center dipole antennas mounted on top of the cross-arm / panel
  const antOffsets = [-0.26, 0, 0.26];
  antOffsets.forEach((ax, idx) => {
    const h = idx === 1 ? 0.56 : 0.44;
    const antGeo = new THREE.CylinderGeometry(0.018, 0.026, h, 10);
    const { mesh: ant } = addWithEdges(g, antGeo, poleMat, 0x5ce1ff, 0.58, 'detail');
    ant.position.set(ax, 1.98 + (idx === 1 ? 0.05 : 0), -0.02);
  });

  // Expanding IEEE 802.11s wireless wave rings emanating over the lane
  const waveRings: any[] = [];
  for (let i = 0; i < 3; i++) {
    const ringGeo = new THREE.TorusGeometry(0.3, 0.016, 8, 52);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x5ce1ff,
      transparent: true,
      opacity: 0.55,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0, 1.85, 0.02);
    ring.userData.phase = i / 3;
    g.add(ring);
    waveRings.push(ring);
  }

  return { group: g, waveRings, ledMats };
}

function buildBackendServer(baseColor: number) {
  const g = new THREE.Group();
  const frameMat = createSilhouetteMat(baseColor, 0.36, 0.48);
  const darkMat = createSilhouetteMat(0x0c1a2e, 0.58, 0.36);
  const metalMat = createSilhouetteMat(0x2d5b8a, 0.28, 0.62);

  // Base platform plinth & feet
  const plinthGeo = new THREE.BoxGeometry(1.18, 0.08, 1.02);
  const { mesh: plinth } = addWithEdges(g, plinthGeo, darkMat, 0x5ce1ff, 0.32, 'detail');
  plinth.position.y = 0.04;

  // Outer 19-inch server rack cabinet
  const cabGeo = new THREE.BoxGeometry(1.04, 1.66, 0.88);
  const { mesh: cab } = addWithEdges(g, cabGeo, frameMat, 0x5ce1ff, 0.65, 'primary');
  cab.position.y = 0.91;

  // Recessed vertical front mounting rails
  [-0.44, 0.44].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.54, 0.04), metalMat);
    rail.position.set(rx, 0.91, 0.44);
    g.add(rail);
  });

  // Top network switch / patch panel with tiny port sockets
  const switchGeo = new THREE.BoxGeometry(0.82, 0.14, 0.055);
  const { mesh: sw } = addWithEdges(g, switchGeo, darkMat, 0xf3d98b, 0.58, 'detail');
  sw.position.set(0, 1.56, 0.438);
  for (let p = 0; p < 8; p++) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.02), metalMat);
    port.position.set(-0.29 + p * 0.082, 1.56, 0.468);
    g.add(port);
  }

  // Stacked 2U server blades with drive bays, handles, and activity LEDs
  const leds: any[] = [];
  for (let i = 0; i < 4; i++) {
    const bayY = 0.36 + i * 0.3;
    const bayGeo = new THREE.BoxGeometry(0.82, 0.22, 0.055);
    const { mesh: bay } = addWithEdges(g, bayGeo, darkMat, 0x5ce1ff, 0.42, 'detail');
    bay.position.set(0, bayY, 0.438);

    // Three hot-swap drive caddies per blade
    for (let d = 0; d < 3; d++) {
      const caddy = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.13, 0.024),
        createSilhouetteMat(0x162f4d, 0.48, 0.42),
      );
      caddy.position.set(-0.24 + d * 0.21, bayY, 0.465);
      g.add(caddy);
    }

    // Small pull handles on left and right
    [-0.365, 0.365].forEach((hx) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.12, 0.03), metalMat);
      handle.position.set(hx, bayY, 0.472);
      g.add(handle);
    });

    // Activity LEDs
    const lm = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0xf3d98b : 0x5ce1ff,
      emissive: i % 2 === 0 ? 0xf3d98b : 0x5ce1ff,
      emissiveIntensity: 1.05,
      roughness: 0.2,
    });
    leds.push(lm);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), lm);
    led.position.set(0.32, bayY + 0.04, 0.472);
    g.add(led);
  }

  // Side ventilation louver slits
  [-0.525, 0.525].forEach((sx) => {
    for (let v = 0; v < 5; v++) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.52), darkMat);
      slit.position.set(sx, 0.48 + v * 0.22, 0);
      g.add(slit);
    }
  });

  // Rotating TLS security shield ring with miniature padlock emblem
  const shieldGroup = new THREE.Group();
  shieldGroup.position.set(0, 0.96, 0);
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.02, 10, 56),
    new THREE.MeshBasicMaterial({
      color: 0xf3d98b,
      transparent: true,
      opacity: 0.72,
    }),
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.rotation.y = 0.2;
  shieldGroup.add(outerRing);

  const lock = new THREE.Group();
  lock.position.set(0.84, 0, 0);
  const lockMat = new THREE.MeshStandardMaterial({
    color: 0xf3d98b,
    emissive: 0xd4af5a,
    emissiveIntensity: 0.85,
    metalness: 0.65,
    roughness: 0.25,
  });
  const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.065), lockMat);
  lock.add(lockBody);
  const shackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.048, 0.015, 8, 18, Math.PI),
    lockMat,
  );
  shackle.position.y = 0.06;
  lock.add(shackle);
  shieldGroup.add(lock);
  g.add(shieldGroup);

  // Subtle pad ring
  const padGeo = new THREE.CylinderGeometry(0.96, 1.02, 0.04, 32);
  const { mesh: pad } = addWithEdges(
    g,
    padGeo,
    createSilhouetteMat(0x10243d, 0.65, 0.2),
    0x5ce1ff,
    0.25,
    'pad',
  );
  pad.position.y = 0.02;

  return { group: g, shieldGroup, leds };
}

function buildDashboardDisplay(baseColor: number) {
  const g = new THREE.Group();
  const bodyMat = createSilhouetteMat(baseColor, 0.34, 0.45);
  const darkMat = createSilhouetteMat(0x091628, 0.22, 0.18);
  const consoleMat = createSilhouetteMat(0x11253f, 0.55, 0.28);

  // Sleek operator console mat / desk base
  const matGeo = new THREE.BoxGeometry(1.78, 0.06, 0.82);
  const { mesh: deskMat } = addWithEdges(g, matGeo, consoleMat, 0x5ce1ff, 0.32, 'detail');
  deskMat.position.set(0, 0.03, 0.08);

  // Monitor pedestal foot + angled support arm
  const footGeo = new THREE.BoxGeometry(0.76, 0.055, 0.42);
  const { mesh: foot } = addWithEdges(g, footGeo, bodyMat, 0x5ce1ff, 0.5, 'detail');
  foot.position.set(0, 0.085, -0.06);

  const neckGeo = new THREE.BoxGeometry(0.18, 0.48, 0.12);
  const { mesh: neck } = addWithEdges(g, neckGeo, bodyMat, 0x5ce1ff, 0.52, 'detail');
  neck.position.set(0, 0.34, -0.14);
  neck.rotation.x = 0.14;

  // Widescreen display angled gently toward viewer
  const monitor = new THREE.Group();
  monitor.position.set(0, 0.96, 0);
  monitor.rotation.x = -0.08;

  const bezelGeo = new THREE.BoxGeometry(1.78, 1.08, 0.085);
  addWithEdges(monitor, bezelGeo, bodyMat, 0x5ce1ff, 0.68, 'primary');

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.92), darkMat);
  screen.position.z = 0.046;
  monitor.add(screen);

  // Header status bar with live indicator dots
  const header = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.08, 0.015),
    createSilhouetteMat(0x16365c, 0.3, 0.2),
  );
  header.position.set(0, 0.36, 0.056);
  monitor.add(header);

  for (let i = 0; i < 3; i++) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 10),
      new THREE.MeshBasicMaterial({ color: i === 0 ? 0xf3d98b : 0x5ce1ff }),
    );
    dot.position.set(-0.66 + i * 0.075, 0.36, 0.068);
    monitor.add(dot);
  }

  // Left mini-map panel showing a road stripe & vehicle/incident markers
  const mapPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.64, 0.015),
    createSilhouetteMat(0x0c213b, 0.35, 0.2),
  );
  mapPanel.position.set(-0.4, -0.06, 0.056);
  monitor.add(mapPanel);

  // Mini-map road line
  const mapRoad = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.09, 0.01),
    new THREE.MeshBasicMaterial({ color: 0x244a75, transparent: true, opacity: 0.9 }),
  );
  mapRoad.position.set(-0.4, -0.06, 0.068);
  mapRoad.rotation.z = 0.22;
  monitor.add(mapRoad);

  // Two vehicle dots + pulsing incident ring on mini-map
  const vDot1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x5ce1ff }),
  );
  vDot1.position.set(-0.56, -0.09, 0.078);
  monitor.add(vDot1);

  const vDot2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xf3d98b }),
  );
  vDot2.position.set(-0.26, -0.025, 0.078);
  monitor.add(vDot2);

  const alertRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.012, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xf3d98b, transparent: true, opacity: 0.85 }),
  );
  alertRing.position.set(-0.26, -0.025, 0.078);
  monitor.add(alertRing);

  // Right telemetry & bar chart panel
  const chartPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.4, 0.015),
    createSilhouetteMat(0x0c213b, 0.35, 0.2),
  );
  chartPanel.position.set(0.38, 0.06, 0.056);
  monitor.add(chartPanel);

  const bars: any[] = [];
  for (let i = 0; i < 6; i++) {
    const barGeo = new THREE.BoxGeometry(0.072, 1, 0.018);
    const isGold = i === 2 || i === 4;
    const barMat = new THREE.MeshStandardMaterial({
      color: isGold ? 0xf3d98b : 0x5ce1ff,
      emissive: isGold ? 0xd4af5a : 0x2ba8d4,
      emissiveIntensity: 0.82,
      roughness: 0.25,
    });
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.position.set(0.11 + i * 0.105, -0.09, 0.068);
    bar.scale.y = 0.12;
    bar.userData.base = 0.14 + (i % 3) * 0.06;
    bar.userData.phase = i * 0.95;
    monitor.add(bar);
    bars.push(bar);
  }

  // Bottom-right incident log cards
  for (let r = 0; r < 2; r++) {
    const row = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.085, 0.015),
      createSilhouetteMat(r === 0 ? 0x193c63 : 0x102845, 0.4, 0.2),
    );
    row.position.set(0.38, -0.22 - r * 0.11, 0.056);
    monitor.add(row);
  }

  g.add(monitor);

  // Small keyboard strip on the desk mat in front of stand
  const kbGeo = new THREE.BoxGeometry(0.84, 0.025, 0.22);
  const { mesh: kb } = addWithEdges(g, kbGeo, bodyMat, 0x5ce1ff, 0.36, 'detail');
  kb.position.set(0, 0.072, 0.32);

  return { group: g, bars, alertRing };
}

function buildDigitalTwin(baseColor: number) {
  const g = new THREE.Group();

  const plinthMat = createSilhouetteMat(baseColor, 0.42, 0.45);
  const darkTrimMat = createSilhouetteMat(0x0f2138, 0.52, 0.35);

  // Circular holographic emitter plinth
  const baseGeo = new THREE.CylinderGeometry(0.68, 0.78, 0.14, 32);
  const { mesh: base } = addWithEdges(g, baseGeo, plinthMat, 0x5ce1ff, 0.62, 'primary');
  base.position.y = 0.07;

  // Inner projector collar
  const collarGeo = new THREE.CylinderGeometry(0.5, 0.56, 0.08, 32);
  const { mesh: collar } = addWithEdges(g, collarGeo, darkTrimMat, 0x5ce1ff, 0.46, 'detail');
  collar.position.y = 0.17;

  // Glowing emitter disc
  const lensGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.015, 32);
  const lensMat = new THREE.MeshBasicMaterial({
    color: 0x5ce1ff,
    transparent: true,
    opacity: 0.28,
  });
  const lens = new THREE.Mesh(lensGeo, lensMat);
  lens.position.y = 0.215;
  g.add(lens);

  // Translucent projection cone
  const beamGeo = new THREE.CylinderGeometry(0.62, 0.38, 0.62, 32, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x5ce1ff,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 0.53;
  g.add(beam);

  // Rotating outer orbital ring
  const scanRingGeo = new THREE.TorusGeometry(0.68, 0.014, 8, 56);
  const scanRingMat = new THREE.MeshBasicMaterial({
    color: 0xf3d98b,
    transparent: true,
    opacity: 0.72,
  });
  const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
  scanRing.rotation.x = Math.PI / 2 - 0.28;
  scanRing.rotation.y = 0.2;
  scanRing.position.y = 0.94;
  g.add(scanRing);

  // Floating 3D Digital Twin holographic sphere
  const holoGroup = new THREE.Group();
  holoGroup.position.y = 0.94;

  // Translucent dark-blue inner core sphere
  const coreGeo = new THREE.SphereGeometry(0.47, 24, 18);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x10365e,
    emissive: 0x0b4c78,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.45,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  holoGroup.add(new THREE.Mesh(coreGeo, coreMat));

  // Crisp geodesic wireframe globe shell
  const globeWireGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(0.55, 18, 12));
  const globeWireMat = new THREE.LineBasicMaterial({
    color: 0x5ce1ff,
    transparent: true,
    opacity: 0.72,
  });
  const globeWire = new THREE.LineSegments(globeWireGeo, globeWireMat);
  globeWire.userData.edgeTag = 'primary';
  holoGroup.add(globeWire);

  // Tilted inner meridian ring for depth
  const meridianGeo = new THREE.TorusGeometry(0.6, 0.01, 8, 48);
  const meridianMat = new THREE.MeshBasicMaterial({
    color: 0x5ce1ff,
    transparent: true,
    opacity: 0.52,
  });
  const meridian = new THREE.Mesh(meridianGeo, meridianMat);
  meridian.rotation.y = Math.PI / 3;
  meridian.rotation.x = 0.55;
  holoGroup.add(meridian);

  // Glowing twin vehicle/node markers on the sphere surface
  const nodePositions: Array<[number, number, number, number]> = [
    [0.54, 0.14, 0.16, 0xf3d98b],
    [-0.42, 0.28, 0.24, 0x5ce1ff],
    [0.12, -0.34, 0.44, 0xf3d98b],
    [-0.18, 0.1, -0.52, 0x5ce1ff],
  ];
  const nodeGeo = new THREE.SphereGeometry(0.048, 12, 12);
  nodePositions.forEach(([x, y, z, color]) => {
    const nMat = new THREE.MeshBasicMaterial({ color });
    const node = new THREE.Mesh(nodeGeo, nMat);
    node.position.set(x, y, z);
    holoGroup.add(node);
  });

  g.add(holoGroup);

  return { group: g, holoGroup, scanRing };
}

export function ThreeEndToEndFlow({
  activeId,
  overview,
  playing,
  onSelect,
  onFallback,
}: {
  activeId: PipelineStageId;
  overview: boolean;
  playing: boolean;
  onSelect?: (id: PipelineStageId) => void;
  onFallback?: (reason: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);

  const stateRef = useRef({
    activeId,
    overview,
    playing,
    orbitTheta: -0.06,
    orbitPhi: 0.34,
    targetTheta: -0.06,
    targetPhi: 0.34,
    radius: 10.2,
    targetRadius: 10.2,
    targetLook: new THREE.Vector3(0.05, 0.62, -0.05),
    currentLook: new THREE.Vector3(0.05, 0.62, -0.05),
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    stateRef.current.activeId = activeId;
    stateRef.current.overview = overview;
    stateRef.current.playing = playing;

    if (overview) {
      stateRef.current.targetLook.set(0.05, 0.62, -0.05);
      stateRef.current.targetRadius = 10.2;
      stateRef.current.targetPhi = 0.34;
    } else {
      const found = PIPELINE_STAGES.find((s) => s.id === activeId) ?? PIPELINE_STAGES[0];
      const lookY =
        found.id === 'router'
          ? 1.05
          : found.id === 'backend'
            ? 0.9
            : found.id === 'digital-twin'
              ? 0.78
              : 0.65;
      stateRef.current.targetLook.set(found.position[0], lookY, found.position[2]);
      stateRef.current.targetRadius = found.id === 'router' ? 4.8 : 4.5;
      stateRef.current.targetPhi = 0.3;
    }
  }, [activeId, overview, playing]);

  const resetView = useCallback(() => {
    stateRef.current.targetTheta = -0.06;
    stateRef.current.targetPhi = overview ? 0.34 : 0.3;
    stateRef.current.targetRadius = overview ? 10.2 : 4.6;
  }, [overview]);

  const zoom = useCallback((delta: number) => {
    stateRef.current.targetRadius = Math.max(
      3.4,
      Math.min(14.5, stateRef.current.targetRadius + delta),
    );
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: any;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      onFallback?.('WebGL context could not be created');
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 16 / 10, 0.1, 60);

    // Studio lighting matching ThreeEnclosure & ThreeHardwareComponents
    scene.add(new THREE.HemisphereLight(0xbbe7ff, 0x0b1629, 0.98));
    const key = new THREE.DirectionalLight(0xf6efdc, 1.38);
    key.position.set(6, 9, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x5ce1ff, 0.88);
    rim.position.set(-6, 5, -6);
    scene.add(rim);

    // Subtle floor grid ring
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(5.65, 5.74, 96),
      new THREE.MeshBasicMaterial({
        color: 0x5ce1ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.22,
      }),
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -0.01;
    scene.add(floorRing);

    const grid = new THREE.GridHelper(14, 28, 0x264b73, 0x132844);
    grid.position.y = -0.02;
    (grid.material as any).transparent = true;
    (grid.material as any).opacity = 0.25;
    scene.add(grid);

    // Shared road segment beneath the DVUs and beside the RSU
    scene.add(buildRoadSegment());

    // Build all 5 pipeline stages
    const vehiclesBuilt = buildVehiclePair(PIPELINE_STAGES[0].baseColor);
    const routerBuilt = buildRoadsideUnit(PIPELINE_STAGES[1].baseColor);
    const backendBuilt = buildBackendServer(PIPELINE_STAGES[2].baseColor);
    const digitalTwinBuilt = buildDigitalTwin(PIPELINE_STAGES[3].baseColor);
    const dashboardBuilt = buildDashboardDisplay(PIPELINE_STAGES[4].baseColor);

    const stageGroups: Record<PipelineStageId, any> = {
      vehicles: vehiclesBuilt.group,
      router: routerBuilt.group,
      backend: backendBuilt.group,
      'digital-twin': digitalTwinBuilt.group,
      dashboard: dashboardBuilt.group,
    };

    const pickables: any[] = [];
    PIPELINE_STAGES.forEach((def) => {
      const grp = stageGroups[def.id];
      grp.position.set(def.position[0], def.position[1], def.position[2]);
      grp.userData.stageId = def.id;
      grp.traverse((child: any) => {
        if (child.isMesh) {
          child.userData.stageId = def.id;
          pickables.push(child);
        }
      });
      scene.add(grp);
    });

    // Curved data link arcs connecting the realistic anchor points
    const links: Array<{
      from: PipelineStageId;
      to: PipelineStageId;
      curve: any;
      tubeMat: any;
      packets: Array<{ mesh: any; offset: number; speed: number }>;
    }> = [];

    const makeLink = (
      from: PipelineStageId,
      to: PipelineStageId,
      start: [number, number, number],
      mid: [number, number, number],
      end: [number, number, number],
      packetCount: number,
      speed: number,
      color: number,
    ) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(...start),
        new THREE.Vector3(...mid),
        new THREE.Vector3(...end),
      );
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.022, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.42,
      });
      scene.add(new THREE.Mesh(tubeGeo, tubeMat));

      const packets: Array<{ mesh: any; offset: number; speed: number }> = [];
      for (let i = 0; i < packetCount; i++) {
        const pGeo = new THREE.SphereGeometry(0.068, 12, 12);
        const pMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf3d98b : 0x5ce1ff });
        const pm = new THREE.Mesh(pGeo, pMat);
        scene.add(pm);
        packets.push({ mesh: pm, offset: i / packetCount, speed });
      }
      links.push({ from, to, curve, tubeMat, packets });
    };

    // Lead car DVU pod -> RSU mast antennas (IEEE 802.11s)
    makeLink('vehicles', 'router', [-3.48, 0.74, 0.01], [-2.75, 1.78, -0.25], [-1.85, 1.92, -0.53], 2, 0.34, 0x5ce1ff);
    // Trailing car DVU pod -> RSU mast antennas (IEEE 802.11s)
    makeLink('vehicles', 'router', [-4.55, 0.74, 0.71], [-3.35, 2.02, 0.18], [-2.08, 1.88, -0.53], 2, 0.28, 0x5ce1ff);
    // RSU cabinet -> Server rack top patch panel (TLS encrypted uplink)
    makeLink('router', 'backend', [-1.58, 1.08, -0.88], [-0.82, 1.98, -0.68], [-0.1, 1.56, -0.25], 3, 0.32, 0xf3d98b);
    // Server rack -> Digital twin sphere (state sync)
    makeLink('backend', 'digital-twin', [0.88, 1.18, -0.1], [1.34, 1.56, 0.02], [1.77, 0.94, 0.1], 2, 0.35, 0xf3d98b);
    // Digital twin sphere -> Dashboard display (operator view)
    makeLink('digital-twin', 'dashboard', [2.93, 0.94, 0.1], [3.24, 1.48, 0.14], [3.52, 1.08, 0.18], 2, 0.36, 0x5ce1ff);

    const resize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 390;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.moved = false;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) stateRef.current.moved = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.targetTheta -= dx * 0.007;
      stateRef.current.targetPhi = Math.max(
        0.1,
        Math.min(1.15, stateRef.current.targetPhi + dy * 0.006),
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = stateRef.current.dragging && !stateRef.current.moved;
      stateRef.current.dragging = false;
      if (!wasClick || !onSelect) return;

      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.stageId as PipelineStageId | undefined;
        if (hitId) onSelect(hitId);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom(e.deltaY * 0.004);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const clock = new THREE.Clock();
    let elapsedFlow = 0;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const s = stateRef.current;

      if (!reducedMotion && s.playing) {
        elapsedFlow += dt;
      }

      s.orbitTheta += (s.targetTheta - s.orbitTheta) * 0.08;
      s.orbitPhi += (s.targetPhi - s.orbitPhi) * 0.08;
      s.radius += (s.targetRadius - s.radius) * 0.08;
      s.currentLook.lerp(s.targetLook, 0.08);

      camera.position.set(
        s.currentLook.x + s.radius * Math.sin(s.orbitTheta) * Math.cos(s.orbitPhi),
        s.currentLook.y + s.radius * Math.sin(s.orbitPhi),
        s.currentLook.z + s.radius * Math.cos(s.orbitTheta) * Math.cos(s.orbitPhi),
      );
      camera.lookAt(s.currentLook);

      // Highlight active stage primary CAD edges in gold
      PIPELINE_STAGES.forEach((def) => {
        const isActive = def.id === s.activeId;
        const grp = stageGroups[def.id];
        grp.traverse((child: any) => {
          if (child.isLineSegments && child.material && child.userData.edgeTag === 'primary') {
            child.material.color.setHex(isActive ? 0xf3d98b : 0x5ce1ff);
            child.material.opacity = isActive ? 0.94 : 0.48;
          }
        });
      });

      // Animate expanding RSU mesh wave rings over the roadway
      routerBuilt.waveRings.forEach((ring: any) => {
        const p = (elapsedFlow * 0.45 + ring.userData.phase) % 1;
        const scale = 0.55 + p * 3.0;
        ring.scale.set(scale, 1, scale);
        ring.material.opacity = (1 - p) * (s.activeId === 'router' ? 0.78 : 0.42);
        ring.material.color.setHex(s.activeId === 'router' ? 0xf3d98b : 0x5ce1ff);
      });

      // Rotate backend TLS padlock halo
      backendBuilt.shieldGroup.rotation.y = elapsedFlow * 0.65;

      // Pulse server blade LEDs
      backendBuilt.leds.forEach((lm: any, i: number) => {
        lm.emissiveIntensity = 0.6 + 0.6 * Math.sin(elapsedFlow * 4.2 + i * 1.3);
      });

      // Pulse DVU roof beacons
      vehiclesBuilt.beacons.forEach((b: any, i: number) => {
        const pulse = 0.8 + 0.55 * Math.sin(elapsedFlow * 3.6 + i * 1.8);
        b.material.emissiveIntensity = pulse;
        b.material.color.setHex(s.activeId === 'vehicles' ? 0xf3d98b : 0x5ce1ff);
        b.material.emissive.setHex(s.activeId === 'vehicles' ? 0xf3d98b : 0x5ce1ff);
      });

      // Animate digital twin 3D sphere bobbing & dual-axis orbital rotation
      digitalTwinBuilt.holoGroup.position.y = 0.94 + Math.sin(elapsedFlow * 2.2) * 0.04;
      digitalTwinBuilt.holoGroup.rotation.y = elapsedFlow * 0.36;
      digitalTwinBuilt.holoGroup.rotation.x = Math.sin(elapsedFlow * 0.65) * 0.14;
      digitalTwinBuilt.scanRing.rotation.z = -elapsedFlow * 0.72;
      digitalTwinBuilt.scanRing.material.color.setHex(
        s.activeId === 'digital-twin' ? 0xf3d98b : 0x5ce1ff,
      );
      digitalTwinBuilt.scanRing.material.opacity = s.activeId === 'digital-twin' ? 0.92 : 0.58;

      // Animate dashboard chart bars & mini-map alert ring
      dashboardBuilt.bars.forEach((bar: any) => {
        const wave = 0.08 * Math.sin(elapsedFlow * 2.6 + bar.userData.phase);
        const h = Math.max(0.06, bar.userData.base + wave);
        bar.scale.y = h;
        bar.position.y = -0.11 + h / 2;
      });
      const ringPulse = 1 + 0.25 * Math.sin(elapsedFlow * 3.8);
      dashboardBuilt.alertRing.scale.set(ringPulse, ringPulse, 1);

      // Animate traveling data packets along curved arcs
      const tmp = new THREE.Vector3();
      links.forEach((link) => {
        const highlighted =
          s.overview || link.from === s.activeId || link.to === s.activeId;
        link.tubeMat.opacity = highlighted ? 0.68 : 0.2;
        link.packets.forEach((pkt) => {
          const t = (elapsedFlow * pkt.speed + pkt.offset) % 1;
          link.curve.getPoint(t, tmp);
          pkt.mesh.position.copy(tmp);
          const sc = highlighted ? 1.05 : 0.68;
          pkt.mesh.scale.set(sc, sc, sc);
        });
      });

      renderer.render(scene, camera);
    };

    setReady(true);
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, [onFallback, onSelect, zoom]);

  return (
    <div className="enclosure-viewer">
      <div className="enclosure-stage" ref={containerRef}>
        <canvas ref={canvasRef} className="enclosure-canvas" />
        {!ready && (
          <div className="enclosure-loading" role="status">
            Initializing 3D pipeline…
          </div>
        )}
        <div className="enclosure-hint">
          Drag to orbit · Scroll to zoom · Click any stage to inspect
        </div>
      </div>
      <div className="enclosure-controls">
        <button type="button" onClick={() => zoom(-1.1)}>
          Zoom in
        </button>
        <button type="button" onClick={() => zoom(1.1)}>
          Zoom out
        </button>
        <button type="button" onClick={resetView}>
          Reset view
        </button>
      </div>
    </div>
  );
}
