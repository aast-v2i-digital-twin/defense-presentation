/*
 * ThreeHardwareComponents.tsx
 *
 * Offline, WebGL-based interactive 3D showcase for the core vehicle-unit
 * hardware components and their roles in the V2I Digital Twin project.
 *
 * Geometry matched directly to photos of the actual project hardware:
 *   - Raspberry Pi 4 Model B (exact port order: Ethernet at GPIO side -> USB 3.0 -> USB 2.0,
 *     bare 2x20 GPIO + 2x2 PoE pins, SoC, RAM, VIA controller, RF shield, CSI/DSI latches, microSD)
 *   - MPU-6050 GY-521 (2 bottom mounting holes, 8-pin right-angle header on top edge,
 *     center QFN-24, crystal below chip, voltage regulator on right, LED on left)
 *   - u-blox NEO-7M GPS HW-623 (4 corner holes, rounded ceramic patch with off-center feed
 *     dimple, 5-pin right-angle header on right, micro-USB on left, bottom RF shield can,
 *     coin-cell battery & u.FL coax jack)
 *   - Raspberry Pi Camera Rev 1.3 (exact asymmetric 4-hole PCB, square sensor housing + lens,
 *     short right-side J2 flex connector, back-left J1 ZIF connector + wide flat FFC ribbon)
 *   - Active Buzzer 3-pin module (2 bottom holes, wide round cylinder with center aperture &
 *     polarity emblem, 3-pin header protruding straight from top edge)
 *   - 16x2 RGB LCD (hollow extruded bezel frame, recessed display matrix, rear I2C backpack)
 *
 * Styled in the exact dark-blue silhouette + cyan/gold EdgesGeometry aesthetic
 * of ThreeEnclosure.tsx. Zero remote dependencies.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useRef, useEffect, useState, useCallback } from 'react';
import * as _THREE from '../vendor/three/three.module.js';

const THREE: any = _THREE as any;

export type ComponentId =
  | 'raspberry-pi'
  | 'mpu6050'
  | 'neo7-gps'
  | 'lcd'
  | 'buzzer'
  | 'road-camera';

export interface HardwareComponentDef {
  id: ComponentId;
  name: string;
  shortName: string;
  subtitle: string;
  importance: string;
  whatIsIt: string;
  whyWeUseIt: string;
  howWeUseIt: string;
  spec: string;
  accent: number;
  baseColor: number;
  overviewPos: [number, number, number];
}

export const HARDWARE_COMPONENTS: HardwareComponentDef[] = [
  {
    id: 'raspberry-pi',
    name: 'Raspberry Pi 4B / 3B',
    shortName: 'Pi 4B / 3B',
    subtitle: 'Edge compute, signing & orchestration',
    importance:
      'Runs the entire on-vehicle edge pipeline: reads sensors, detects impact candidates, signs alert messages, drives the LCD/buzzer, and sends verified reports to the roadside router.',
    whatIsIt: 'Compact ARM single-board computer with GPIO pins, USB, Ethernet, CSI camera, and Wi-Fi.',
    whyWeUseIt: 'Gives each vehicle enough local compute to run detection, signing, and networking offline without relying on a constant cloud link.',
    howWeUseIt: 'Vehicle 1 runs a Pi 4B and Vehicle 2 runs a Pi 3B; each polls the IMU and GPS, triggers camera verification, drives the LCD/buzzer, and forwards signed reports over local Wi-Fi.',
    spec: 'Vehicle 1: Raspberry Pi 4B · Vehicle 2: Raspberry Pi 3B',
    accent: 0xf3d98b,
    baseColor: 0x1e3857,
    overviewPos: [-2.65, 0, -1.25],
  },
  {
    id: 'mpu6050',
    name: 'MPU6050 IMU',
    shortName: 'MPU6050 IMU',
    subtitle: '3-axis acceleration & gyroscope',
    importance:
      'Continuously monitors motion, sudden braking, tilt, and sharp impact spikes. Serves as the fast, low-power trigger that wakes up camera verification and logs crash telemetry.',
    whatIsIt: '6-axis MEMS inertial measurement unit (3-axis accelerometer + 3-axis gyroscope) on a GY-521 breakout board.',
    whyWeUseIt: 'Captures sudden g-force spikes and vehicle rotation immediately and cheaply, making it ideal as the first-stage accident trigger.',
    howWeUseIt: 'Wired directly to the Pi over I²C (VCC, GND, SDA, SCL) and sampled continuously to flag impact candidates before invoking the camera model.',
    spec: '6-DoF MEMS accelerometer + gyroscope (I²C · 8-pin header)',
    accent: 0xd4af5a,
    baseColor: 0x223e60,
    overviewPos: [0, 0, -1.25],
  },
  {
    id: 'neo7-gps',
    name: 'NEO-7 GPS',
    shortName: 'NEO-7 GPS',
    subtitle: 'Position, speed & time synchronization',
    importance:
      'Supplies real-time vehicle coordinates and speed so the Digital Twin can reconstruct the incident location accurately on the map and correlate nearby vehicles.',
    whatIsIt: 'u-blox NEO-7M satellite receiver module (HW-623) with a square ceramic patch antenna and backup coin cell.',
    whyWeUseIt: 'Provides accurate outdoor coordinates, speed, and timestamps so incidents are pinned to the exact road position in the Digital Twin.',
    howWeUseIt: 'Mounted beneath the top-shell sky window for a clear satellite view; streams NMEA location/speed data over serial UART to tag every vehicle status and alert packet.',
    spec: 'u-blox NEO-7M (HW-623) · ceramic patch exposed via sky window',
    accent: 0x5ce1ff,
    baseColor: 0x254569,
    overviewPos: [2.65, 0, -1.25],
  },
  {
    id: 'lcd',
    name: '16×2 RGB LCD',
    shortName: 'LCD Display',
    subtitle: 'Driver status & alert display',
    importance:
      'Gives the driver immediate visual feedback inside the cabin—showing link state, monitoring status, and color-coded hazard warnings without requiring a phone or screen.',
    whatIsIt: '1602A backlit character display capable of showing two rows of 16 characters.',
    whyWeUseIt: 'Lets the driver see system health and nearby V2I alerts at a glance using a low-cost, daylight-readable cabin readout.',
    howWeUseIt: 'Mounted behind the cabin-facing wall cutout and updated by the Raspberry Pi to show connection state, sensor readiness, and confirmed hazard alerts.',
    spec: '16×2 character backlit display (cabin-facing wall)',
    accent: 0xa8823a,
    baseColor: 0x1b3452,
    overviewPos: [-2.65, 0, 1.35],
  },
  {
    id: 'buzzer',
    name: 'Active Buzzer',
    shortName: 'Buzzer',
    subtitle: 'Immediate audible warning',
    importance:
      'Provides an instant, eyes-free acoustic alert in the vehicle cabin when a collision candidate or nearby hazard is confirmed by the V2I system.',
    whatIsIt: 'Compact 3-pin active piezoelectric buzzer module (S / + / -) with a built-in oscillator.',
    whyWeUseIt: 'Delivers an immediate, unmistakable warning sound that grabs driver attention without requiring them to look at a screen.',
    howWeUseIt: 'Driven directly by a digital GPIO pin on the Raspberry Pi—stays silent during normal driving and sounds automatically when a hazard or accident alert is confirmed.',
    spec: '3-pin active piezo module (S / + / -) · digital trigger',
    accent: 0xffc079,
    baseColor: 0x1f3a59,
    overviewPos: [0, 0, 1.35],
  },
  {
    id: 'road-camera',
    name: 'Road-facing Camera',
    shortName: 'Road Camera',
    subtitle: 'Visual verification & evidence capture',
    importance:
      'Captures forward-facing frames for two-frame MobileNetV2 verification to confirm real accidents, reject false IMU bumps, and attach visual evidence to incident reports.',
    whatIsIt: 'Raspberry Pi Camera Rev 1.3 module connecting via a flat 15-pin CSI ribbon cable.',
    whyWeUseIt: 'Reduces false alarms from potholes or hard braking by adding lightweight visual verification right at the edge.',
    howWeUseIt: 'Mounted at the road-facing wall aperture and connected to the Pi CSI port; captures two consecutive frames on an IMU trigger for MobileNetV2 verification and report evidence.',
    spec: 'Raspberry Pi Camera Rev 1.3 · 15-pin CSI ribbon (road wall)',
    accent: 0x5ce1ff,
    baseColor: 0x244265,
    overviewPos: [2.65, 0, 1.35],
  },
];

const DEFAULT_AZIMUTH = 0.6;
const DEFAULT_POLAR = 0.44;
const FOCUS_DISTANCE = 4.35;
const OVERVIEW_DISTANCE = 8.4;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Build a rounded-rectangle THREE.Shape centered at (0,0) with optional circular holes. */
function makeRoundedRectShape(
  w: number,
  h: number,
  r: number,
  holes: [number, number, number][] = [],
): any {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw * 0.9, hh * 0.9);
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);

  for (const [hx, hy, hr] of holes) {
    const p = new THREE.Path();
    p.absarc(hx, hy, hr, 0, Math.PI * 2, true);
    s.holes.push(p);
  }
  return s;
}

/** Build a hollow rectangular bezel frame (outer rounded rect minus inner rounded rect). */
function makeFrameShape(
  ow: number,
  oh: number,
  or: number,
  iw: number,
  ih: number,
  ir: number,
): any {
  const outer = makeRoundedRectShape(ow, oh, or);
  const inner = new THREE.Path();
  const hw = iw / 2;
  const hh = ih / 2;
  const cr = Math.min(ir, hw * 0.9, hh * 0.9);
  inner.moveTo(-hw + cr, -hh);
  inner.lineTo(hw - cr, -hh);
  inner.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  inner.lineTo(hw, hh - cr);
  inner.quadraticCurveTo(hw, hh, hw - cr, hh);
  inner.lineTo(-hw + cr, hh);
  inner.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  inner.lineTo(-hw, -hh + cr);
  inner.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  outer.holes.push(inner);
  return outer;
}

/** Add a silhouette mesh paired with crisp CAD wireframe edges via EdgesGeometry. */
function addPart(
  group: any,
  geometry: any,
  material: any,
  edgeMat: any,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  edgeAngle = 22,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  if (rx) mesh.rotation.x = rx;
  if (ry) mesh.rotation.y = ry;
  if (rz) mesh.rotation.z = rz;
  mesh.userData.isSilhouetteBody = true;
  group.add(mesh);

  const edgesGeo = new THREE.EdgesGeometry(geometry, edgeAngle);
  const edges = new THREE.LineSegments(edgesGeo, edgeMat);
  edges.position.copy(mesh.position);
  edges.rotation.copy(mesh.rotation);
  edges.userData.isSilhouetteEdge = true;
  group.add(edges);

  return mesh;
}

/** Extrude a 2D shape lying flat on the XZ plane (bottom at Y=0). */
function extrudeFlat(
  shape: any,
  depth: number,
  bevelSize = 0.01,
  bevelThickness = 0.008,
  bevelSegments = 2,
): any {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelSize,
    bevelThickness,
    bevelSegments,
    curveSegments: 14,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** Hollow port shell (used for realistic USB-A, USB-C, micro-HDMI & RJ45 Ethernet ports). */
function addHollowPort(
  group: any,
  w: number,
  h: number,
  depth: number,
  wall: number,
  mat: any,
  cavityMat: any,
  edgeMat: any,
  x: number,
  y: number,
  z: number,
  ry = 0,
) {
  const port = new THREE.Group();
  port.position.set(x, y, z);
  if (ry) port.rotation.y = ry;

  const frameShape = makeFrameShape(w, h, 0.022, w - wall * 2, h - wall * 2, 0.01);
  const housingGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.007,
    bevelThickness: 0.007,
    bevelSegments: 2,
  });
  housingGeo.translate(0, 0, -depth / 2);
  addPart(port, housingGeo, mat, edgeMat, 0, 0, 0, 0, 0, 0, 22);

  const backGeo = new THREE.BoxGeometry(w - wall * 1.4, h - wall * 1.4, wall);
  addPart(port, backGeo, cavityMat, edgeMat, 0, 0, -depth / 2 + wall / 2, 0, 0, 0, 30);

  group.add(port);
  return port;
}

function buildComponentModel(def: HardwareComponentDef): any {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: def.baseColor,
    emissive: 0x050c1a,
    emissiveIntensity: 0.14,
    roughness: 0.5,
    metalness: 0.3,
    side: THREE.DoubleSide,
  });

  const detailMat = new THREE.MeshStandardMaterial({
    color: 0x162942,
    emissive: 0x040a16,
    emissiveIntensity: 0.12,
    roughness: 0.44,
    metalness: 0.38,
    side: THREE.DoubleSide,
  });

  const cavityMat = new THREE.MeshStandardMaterial({
    color: 0x091526,
    roughness: 0.85,
    metalness: 0.18,
  });

  const accentGlowMat = new THREE.MeshStandardMaterial({
    color: 0x2c7ea6,
    emissive: 0x5ce1ff,
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.32,
  });

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x5ce1ff,
    transparent: true,
    opacity: 0.42,
  });

  group.userData.bodyMat = bodyMat;
  group.userData.detailMat = detailMat;
  group.userData.edgeMat = edgeMat;
  group.userData.baseColor = def.baseColor;

  const { id } = def;

  if (id === 'raspberry-pi') {
    // Matched to image_47d55f.jpg & image_85371b.jpg (Pi 4 Model B)
    // Exact 85.6 x 56.5 mm PCB ratio (2.40 x 1.58) with 4 punched M2.5 holes
    const piHoles: [number, number, number][] = [
      [-1.08, -0.67, 0.055],
      [0.54, -0.67, 0.055],
      [-1.08, 0.67, 0.055],
      [0.54, 0.67, 0.055],
    ];
    const pcbGeo = extrudeFlat(makeRoundedRectShape(2.4, 1.58, 0.085, piHoles), 0.06, 0.01, 0.008, 2);
    addPart(group, pcbGeo, bodyMat, edgeMat, 0, -0.03, 0, 0, 0, 0, 22);

    const padGeo = new THREE.TorusGeometry(0.075, 0.017, 8, 20);
    padGeo.rotateX(Math.PI / 2);
    for (const [hx, hz] of piHoles) {
      addPart(group, padGeo.clone(), detailMat, edgeMat, hx, 0.042, -hz, 0, 0, 0, 32);
    }

    // Bare 2x20 (40-pin) male GPIO header along -Z edge (no chunky shroud)
    const gpioBase = extrudeFlat(makeRoundedRectShape(1.42, 0.135, 0.012), 0.055, 0.005, 0.005, 1);
    addPart(group, gpioBase, detailMat, edgeMat, -0.27, 0.04, -0.66, 0, 0, 0, 28);
    const pinGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.2, 6);
    for (let i = 0; i < 20; i++) {
      const px = -0.935 + i * 0.07;
      addPart(group, pinGeo, accentGlowMat, edgeMat, px, 0.14, -0.695, 0, 0, 0, 40);
      addPart(group, pinGeo, accentGlowMat, edgeMat, px, 0.14, -0.625, 0, 0, 0, 40);
    }

    // 2x2 PoE header directly behind Ethernet jack (as in image_85371b.jpg)
    addPart(group, new THREE.BoxGeometry(0.11, 0.045, 0.11), detailMat, edgeMat, 0.56, 0.06, -0.26, 0, 0, 0, 28);
    for (const ox of [-0.03, 0.03]) {
      for (const oz of [-0.03, 0.03]) {
        addPart(group, pinGeo, accentGlowMat, edgeMat, 0.56 + ox, 0.14, -0.26 + oz, 0, 0, 0, 40);
      }
    }

    // Exact Pi 4B port order on +X edge:
    // Ethernet RJ45 at -Z (GPIO side), Dual USB 3.0 in center, Dual USB 2.0 at +Z (audio side)
    addHollowPort(group, 0.44, 0.37, 0.5, 0.03, detailMat, cavityMat, edgeMat, 0.98, 0.22, -0.45, Math.PI / 2);

    const usb3 = addHollowPort(group, 0.36, 0.4, 0.44, 0.025, detailMat, cavityMat, edgeMat, 1.0, 0.23, 0.02, Math.PI / 2);
    addPart(usb3, new THREE.BoxGeometry(0.24, 0.036, 0.26), accentGlowMat, edgeMat, 0, -0.075, 0.02, 0, 0, 0, 30);
    addPart(usb3, new THREE.BoxGeometry(0.24, 0.036, 0.26), accentGlowMat, edgeMat, 0, 0.085, 0.02, 0, 0, 0, 30);

    const usb2 = addHollowPort(group, 0.36, 0.4, 0.44, 0.025, detailMat, cavityMat, edgeMat, 1.0, 0.23, 0.47, Math.PI / 2);
    addPart(usb2, new THREE.BoxGeometry(0.24, 0.036, 0.26), bodyMat, edgeMat, 0, -0.075, 0.02, 0, 0, 0, 30);
    addPart(usb2, new THREE.BoxGeometry(0.24, 0.036, 0.26), bodyMat, edgeMat, 0, 0.085, 0.02, 0, 0, 0, 30);

    // Broadcom BCM2711 SoC (silver beveled square in center)
    const socGeo = extrudeFlat(makeRoundedRectShape(0.4, 0.4, 0.04), 0.055, 0.014, 0.012, 2);
    addPart(group, socGeo, detailMat, edgeMat, -0.22, 0.04, 0.04, 0, 0, 0, 22);
    // LPDDR4 RAM chip between SoC and Ethernet/USB
    const ramGeo = extrudeFlat(makeRoundedRectShape(0.28, 0.36, 0.025), 0.04, 0.008, 0.008, 2);
    addPart(group, ramGeo, detailMat, edgeMat, 0.2, 0.04, -0.06, 0, 0, 0, 24);
    // VIA USB 3.0 controller chip beside USB 3.0 ports
    const viaGeo = extrudeFlat(makeRoundedRectShape(0.22, 0.22, 0.02), 0.032, 0.006, 0.006, 1);
    addPart(group, viaGeo, detailMat, edgeMat, 0.52, 0.04, 0.2, 0, 0, 0, 24);
    // Square wireless RF shield can tucked right at GPIO / DSI corner
    const rfGeo = extrudeFlat(makeRoundedRectShape(0.32, 0.3, 0.022), 0.07, 0.012, 0.012, 2);
    addPart(group, rfGeo, bodyMat, edgeMat, -0.88, 0.04, -0.35, 0, 0, 0, 22);

    // Long +Z edge (right to left in image_47d55f.jpg):
    // 3.5 mm TRRS audio jack box -> CSI camera latch -> micro-HDMI 1 -> micro-HDMI 0 -> USB-C power
    const audioBox = extrudeFlat(makeRoundedRectShape(0.2, 0.28, 0.02), 0.16, 0.008, 0.008, 1);
    addPart(group, audioBox, detailMat, edgeMat, 0.44, 0.04, 0.58, 0, 0, 0, 24);
    const jackPts = [
      new THREE.Vector2(0.042, 0),
      new THREE.Vector2(0.08, 0),
      new THREE.Vector2(0.08, 0.11),
      new THREE.Vector2(0.068, 0.14),
      new THREE.Vector2(0.042, 0.14),
      new THREE.Vector2(0.042, 0.04),
    ];
    const jackGeo = new THREE.LatheGeometry(jackPts, 20);
    jackGeo.rotateX(Math.PI / 2);
    addPart(group, jackGeo, detailMat, edgeMat, 0.44, 0.115, 0.72, 0, 0, 0, 26);

    // CSI camera ribbon connector (between audio jack and micro-HDMI ports)
    const latchGeo = extrudeFlat(makeRoundedRectShape(0.09, 0.56, 0.015), 0.11, 0.008, 0.008, 1);
    addPart(group, latchGeo, detailMat, edgeMat, 0.16, 0.04, 0.34, 0, 0, 0, 24);
    // DSI display ribbon connector along -X edge
    addPart(group, latchGeo.clone(), detailMat, edgeMat, -1.03, 0.04, 0.08, 0, 0, 0, 24);

    // Dual micro-HDMI + USB-C power along +Z edge
    addHollowPort(group, 0.16, 0.09, 0.16, 0.016, detailMat, cavityMat, edgeMat, -0.1, 0.075, 0.72, 0);
    addHollowPort(group, 0.16, 0.09, 0.16, 0.016, detailMat, cavityMat, edgeMat, -0.44, 0.075, 0.72, 0);
    addHollowPort(group, 0.22, 0.1, 0.18, 0.018, detailMat, cavityMat, edgeMat, -0.84, 0.08, 0.72, 0);

    // MicroSD card slot + slightly protruding card under -X edge
    const sdSlot = extrudeFlat(makeRoundedRectShape(0.36, 0.34, 0.02), 0.045, 0.008, 0.008, 1);
    addPart(group, sdSlot, detailMat, edgeMat, -1.02, -0.082, 0.0, 0, 0, 0, 24);
    const sdCard = extrudeFlat(makeRoundedRectShape(0.24, 0.28, 0.015), 0.022, 0.004, 0.004, 1);
    addPart(group, sdCard, accentGlowMat, edgeMat, -1.24, -0.07, 0.0, 0, 0, 0, 26);

    group.scale.setScalar(0.95);
  } else if (id === 'mpu6050') {
    // Matched directly to image_96921b.jpg (back) & image_05980d.jpg (front)
    // Slightly wide rectangular board with 2 punched mounting holes at bottom corners
    const holes: [number, number, number][] = [
      [-0.64, -0.42, 0.105],
      [0.64, -0.42, 0.105],
    ];
    const pcbGeo = extrudeFlat(makeRoundedRectShape(1.66, 1.24, 0.045, holes), 0.07, 0.01, 0.008, 2);
    addPart(group, pcbGeo, bodyMat, edgeMat, 0, -0.035, 0, 0, 0, 0, 22);

    // Annular pads on the 2 bottom mounting holes
    const padGeo = new THREE.TorusGeometry(0.125, 0.02, 8, 22);
    padGeo.rotateX(Math.PI / 2);
    for (const [hx, hz] of holes) {
      addPart(group, padGeo.clone(), detailMat, edgeMat, hx, 0.046, -hz, 0, 0, 0, 32);
    }

    // Central QFN-24 MPU-6050 IC (centered)
    const chipGeo = extrudeFlat(makeRoundedRectShape(0.36, 0.36, 0.025), 0.06, 0.014, 0.012, 2);
    addPart(group, chipGeo, detailMat, edgeMat, 0, 0.045, -0.04, 0, 0, 0, 20);
    const pinDot = new THREE.CylinderGeometry(0.03, 0.03, 0.018, 12);
    addPart(group, pinDot, accentGlowMat, edgeMat, -0.11, 0.12, -0.15, 0, 0, 0, 35);

    // Small rectangular crystal oscillator positioned BELOW the QFN chip (as in image_05980d.jpg)
    const xtalGeo = extrudeFlat(makeRoundedRectShape(0.26, 0.16, 0.02), 0.055, 0.01, 0.008, 1);
    addPart(group, xtalGeo, accentGlowMat, edgeMat, 0, 0.045, 0.28, 0, 0, 0, 22);

    // Voltage regulator IC on RIGHT side (near VCC/GND in image_05980d.jpg)
    const regGeo = extrudeFlat(makeRoundedRectShape(0.18, 0.24, 0.018), 0.055, 0.009, 0.008, 1);
    addPart(group, regGeo, detailMat, edgeMat, 0.56, 0.045, -0.12, 0, 0, 0, 24);

    // Power LED & SMD resistor/capacitor columns on LEFT side (near INT/AD0)
    const ledGeo = extrudeFlat(makeRoundedRectShape(0.1, 0.065, 0.012), 0.04, 0.005, 0.005, 1);
    addPart(group, ledGeo, accentGlowMat, edgeMat, -0.46, 0.045, 0.05, 0, 0, 0, 26);
    const smdGeo = extrudeFlat(makeRoundedRectShape(0.09, 0.055, 0.01), 0.035, 0.005, 0.005, 1);
    for (const [sx, sz] of [
      [-0.36, -0.18],
      [-0.36, 0.0],
      [-0.36, 0.16],
      [0.34, -0.18],
      [0.34, 0.02],
      [0.48, 0.14],
    ]) {
      addPart(group, smdGeo, detailMat, edgeMat, sx, 0.045, sz, 0, 0, 0, 28);
    }

    // 8-pin RIGHT-ANGLE bent header along TOP edge (-Z), matching image_96921b.jpg
    const hBase = extrudeFlat(makeRoundedRectShape(1.42, 0.13, 0.02), 0.12, 0.008, 0.008, 1);
    addPart(group, hBase, detailMat, edgeMat, 0, -0.13, -0.58, 0, 0, 0, 24);
    const solderRing = new THREE.CylinderGeometry(0.042, 0.042, 0.03, 10);
    const vPinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.18, 8);
    const hPinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8);
    hPinGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const px = -0.61 + i * 0.174;
      addPart(group, solderRing, accentGlowMat, edgeMat, px, 0.045, -0.52, 0, 0, 0, 38);
      addPart(group, vPinGeo, accentGlowMat, edgeMat, px, -0.05, -0.52, 0, 0, 0, 38);
      addPart(group, hPinGeo, accentGlowMat, edgeMat, px, -0.075, -0.74, 0, 0, 0, 38);
    }

    group.scale.setScalar(1.06);
  } else if (id === 'neo7-gps') {
    // Matched directly to image_4de783.jpg (top) & image_b56541.jpg (bottom) — HW-623 NEO-7M
    const holes: [number, number, number][] = [
      [-0.78, -0.54, 0.08],
      [0.78, -0.54, 0.08],
      [-0.78, 0.54, 0.08],
      [0.78, 0.54, 0.08],
    ];
    const pcbGeo = extrudeFlat(makeRoundedRectShape(1.88, 1.38, 0.11, holes), 0.07, 0.012, 0.01, 2);
    addPart(group, pcbGeo, bodyMat, edgeMat, 0, -0.035, 0, 0, 0, 0, 22);

    const padGeo = new THREE.TorusGeometry(0.1, 0.02, 8, 20);
    padGeo.rotateX(Math.PI / 2);
    for (const [hx, hz] of holes) {
      addPart(group, padGeo.clone(), detailMat, edgeMat, hx, 0.046, -hz, 0, 0, 0, 32);
    }

    // Thick rounded square ceramic patch antenna on top (matching image_4de783.jpg)
    const antOuter = extrudeFlat(makeRoundedRectShape(1.24, 1.24, 0.12), 0.21, 0.024, 0.022, 2);
    addPart(group, antOuter, detailMat, edgeMat, -0.06, 0.045, 0.0, 0, 0, 0, 20);
    const antFace = extrudeFlat(makeRoundedRectShape(0.98, 0.98, 0.05), 0.022, 0.008, 0.008, 1);
    addPart(group, antFace, bodyMat, edgeMat, -0.06, 0.275, 0.0, 0, 0, 0, 24);
    // Slightly off-center silver circular feed dimple (exact detail from image_4de783.jpg!)
    const feedPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.11, 0),
      new THREE.Vector2(0.11, 0.03),
      new THREE.Vector2(0.065, 0.045),
      new THREE.Vector2(0, 0.025),
    ];
    addPart(group, new THREE.LatheGeometry(feedPts, 20), accentGlowMat, edgeMat, -0.2, 0.305, 0.02, 0, 0, 0, 26);

    // 5-pin RIGHT-ANGLE header (PPS, TXD, RXD, GND, VCC) on RIGHT edge (+X)
    const hBase = extrudeFlat(makeRoundedRectShape(0.13, 0.78, 0.02), 0.12, 0.008, 0.008, 1);
    addPart(group, hBase, accentGlowMat, edgeMat, 0.84, 0.045, 0.0, 0, 0, 0, 24);
    const hPinGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8);
    hPinGeo.rotateZ(Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      addPart(group, hPinGeo, accentGlowMat, edgeMat, 0.96, 0.11, -0.3 + i * 0.15, 0, 0, 0, 36);
    }

    // BOTTOM SIDE DETAILS (visible when orbiting below/around — matched to image_b56541.jpg!):
    // Micro-USB port centered on LEFT edge (-X)
    addHollowPort(group, 0.32, 0.13, 0.24, 0.018, detailMat, cavityMat, edgeMat, -0.94, -0.095, 0.0, -Math.PI / 2);

    // Silver u-blox NEO-7M-0-000 RF shield can (right-center underside)
    const rfGeo = extrudeFlat(makeRoundedRectShape(0.56, 0.74, 0.03), 0.095, 0.014, 0.012, 2);
    addPart(group, rfGeo, detailMat, edgeMat, 0.34, -0.145, -0.04, 0, 0, 0, 22);

    // Round silver backup coin-cell battery (top-left underside)
    const cellGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 20);
    addPart(group, cellGeo, detailMat, edgeMat, -0.46, -0.085, -0.44, 0, 0, 0, 24);

    // Hollow lathe-turned u.FL coax RF connector (bottom-center underside)
    const uflPts = [
      new THREE.Vector2(0.035, 0),
      new THREE.Vector2(0.088, 0),
      new THREE.Vector2(0.088, 0.07),
      new THREE.Vector2(0.065, 0.07),
      new THREE.Vector2(0.065, 0.02),
      new THREE.Vector2(0.02, 0.02),
      new THREE.Vector2(0.02, 0.075),
      new THREE.Vector2(0, 0.075),
    ];
    const uflGeo = new THREE.LatheGeometry(uflPts, 20);
    uflGeo.rotateX(Math.PI);
    addPart(group, uflGeo, accentGlowMat, edgeMat, -0.12, -0.04, 0.52, 0, 0, 0, 24);

    // Small SOIC-8 EEPROM chip (top-right underside)
    const eeprom = extrudeFlat(makeRoundedRectShape(0.22, 0.16, 0.015), 0.05, 0.008, 0.008, 1);
    addPart(group, eeprom, detailMat, edgeMat, 0.42, -0.09, -0.5, 0, 0, 0, 24);

    group.scale.setScalar(0.98);
  } else if (id === 'lcd') {
    // Matched directly to 179326.jpg (front) & 179329.jpg (back) — 1602A QAPASS module (no I2C backpack)
    const holes: [number, number, number][] = [
      [-1.1, -0.45, 0.068],
      [1.1, -0.45, 0.068],
      [-1.1, 0.45, 0.068],
      [1.1, 0.45, 0.068],
    ];
    // Sharp-cornered 80 × 36 mm PCB with 4 punched mounting holes
    const pcbGeo = extrudeFlat(makeRoundedRectShape(2.42, 1.12, 0.025, holes), 0.065, 0.008, 0.006, 1);
    addPart(group, pcbGeo, bodyMat, edgeMat, 0, -0.032, 0, 0, 0, 0, 22);

    const padGeo = new THREE.TorusGeometry(0.082, 0.017, 8, 20);
    padGeo.rotateX(Math.PI / 2);
    for (const [hx, hz] of holes) {
      addPart(group, padGeo.clone(), detailMat, edgeMat, hx, 0.041, -hz, 0, 0, 0, 32);
    }

    // Hollow stamped metal front bezel (raised lip + beveled perimeter)
    const bezelShape = makeFrameShape(2.08, 0.72, 0.035, 1.82, 0.46, 0.018);
    const bezelGeo = extrudeFlat(bezelShape, 0.2, 0.018, 0.016, 2);
    addPart(group, bezelGeo, detailMat, edgeMat, 0.02, 0.04, -0.05, 0, 0, 0, 20);

    // Subtle recessed groove frame inside the metal bezel face
    const lipShape = makeFrameShape(1.94, 0.58, 0.022, 1.82, 0.46, 0.018);
    const lipGeo = extrudeFlat(lipShape, 0.03, 0.006, 0.006, 1);
    addPart(group, lipGeo, bodyMat, edgeMat, 0.02, 0.235, -0.05, 0, 0, 0, 26);

    // Recessed glowing backlit display glass INSIDE the hollow bezel
    const glassGeo = new THREE.BoxGeometry(1.82, 0.04, 0.46);
    addPart(group, glassGeo, accentGlowMat, edgeMat, 0.02, 0.14, -0.05, 0, 0, 0, 32);

    // Subtle 16×2 character matrix cells inside the recessed window
    const cellMat = new THREE.MeshBasicMaterial({
      color: 0x091d32,
      transparent: true,
      opacity: 0.56,
    });
    const cellGeo = new THREE.BoxGeometry(0.082, 0.01, 0.14);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 14; col++) {
        const cell = new THREE.Mesh(cellGeo, cellMat);
        cell.position.set(-0.76 + col * 0.12, 0.165, -0.05 + (row === 0 ? -0.095 : 0.095));
        group.add(cell);
      }
    }

    // White LED backlight diffuser wedge peeking out the LEFT side of the bezel (179326.jpg)
    const diffShape = new THREE.Shape();
    diffShape.moveTo(0, -0.17);
    diffShape.lineTo(0.11, -0.1);
    diffShape.lineTo(0.11, 0.1);
    diffShape.lineTo(0, 0.17);
    diffShape.closePath();
    const diffGeo = extrudeFlat(diffShape, 0.11, 0.008, 0.008, 1);
    diffGeo.rotateY(Math.PI);
    addPart(group, diffGeo, accentGlowMat, edgeMat, -1.01, 0.04, -0.05, 0, 0, 0, 24);

    // 16 plated through-hole header pads along the bottom edge (1..16, right-to-left)
    const pinPad = new THREE.CylinderGeometry(0.026, 0.026, 0.082, 10);
    for (let i = 0; i < 16; i++) {
      addPart(group, pinPad, accentGlowMat, edgeMat, -0.6 + i * 0.105, 0.002, 0.48, 0, 0, 0, 38);
    }
    // Side A / K backlight solder pads on the far left edge
    addPart(group, new THREE.BoxGeometry(0.08, 0.025, 0.09), accentGlowMat, edgeMat, -1.16, 0.04, -0.14, 0, 0, 0, 30);
    addPart(group, new THREE.BoxGeometry(0.08, 0.025, 0.09), accentGlowMat, edgeMat, -1.16, 0.04, 0.06, 0, 0, 0, 30);

    // BACK SIDE (matched directly to 179329.jpg!):
    // Two iconic domed black epoxy COB blobs (U1 & U2) across the center
    const blobGeo = new THREE.SphereGeometry(0.24, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
    blobGeo.scale(1.0, 0.34, 1.0);
    blobGeo.rotateX(Math.PI);
    addPart(group, blobGeo, detailMat, edgeMat, -0.34, -0.036, 0.0, 0, 0, 0, 32);
    addPart(group, blobGeo.clone(), detailMat, edgeMat, 0.42, -0.036, -0.02, 0, 0, 0, 32);

    // 6 twisted metal bezel retention tabs sticking through PCB slots (3 top, 3 bottom)
    const tabGeo = new THREE.BoxGeometry(0.14, 0.06, 0.035);
    for (const tx of [-0.74, 0.02, 0.78]) {
      addPart(group, tabGeo, accentGlowMat, edgeMat, tx, -0.062, -0.37, 0.25, 0.28, 0.1, 28);
      addPart(group, tabGeo, accentGlowMat, edgeMat, tx, -0.062, 0.27, -0.25, 0.28, -0.1, 28);
    }

    // SMD resistor column on right side (R1..R5, R7) + R6/C3 + R8
    const smdGeo = extrudeFlat(makeRoundedRectShape(0.1, 0.055, 0.008), 0.032, 0.004, 0.004, 1);
    for (let i = 0; i < 6; i++) {
      addPart(group, smdGeo, detailMat, edgeMat, 0.94, -0.065, -0.22 + i * 0.085, 0, 0, 0, 28);
    }
    addPart(group, smdGeo.clone(), detailMat, edgeMat, 0.74, -0.065, 0.14, 0, 0, 0, 28);
    addPart(group, smdGeo.clone(), detailMat, edgeMat, 0.74, -0.065, 0.24, 0, 0, 0, 28);
    addPart(group, smdGeo.clone(), detailMat, edgeMat, -0.62, -0.065, -0.26, 0, 0, 0, 28);

    group.rotation.x = 0.26;
    group.scale.setScalar(0.95);
  } else if (id === 'buzzer') {
    // Matched directly to image_21d194.jpg (top) & image_3dac37.jpg (bottom)
    // Vertical rectangular PCB with 2 punched mounting holes at bottom corners
    const holes: [number, number, number][] = [
      [-0.4, 0.52, 0.085],
      [0.4, 0.52, 0.085],
    ];
    const pcbGeo = extrudeFlat(makeRoundedRectShape(1.12, 1.38, 0.06, holes), 0.075, 0.01, 0.008, 2);
    addPart(group, pcbGeo, bodyMat, edgeMat, 0, -0.038, 0, 0, 0, 0, 22);

    const padGeo = new THREE.TorusGeometry(0.105, 0.018, 8, 20);
    padGeo.rotateX(Math.PI / 2);
    for (const [hx, hz] of holes) {
      addPart(group, padGeo.clone(), detailMat, edgeMat, hx, 0.045, hz, 0, 0, 0, 32);
    }

    // Wide matte-black round cylindrical piezo buzzer occupying almost full PCB width
    const buzzerProfile = [
      new THREE.Vector2(0.08, 0.0),
      new THREE.Vector2(0.49, 0.0),
      new THREE.Vector2(0.49, 0.44),
      new THREE.Vector2(0.45, 0.48),
      new THREE.Vector2(0.16, 0.48),
      new THREE.Vector2(0.11, 0.44),
      new THREE.Vector2(0.11, 0.34),
      new THREE.Vector2(0.0, 0.34),
    ];
    const piezoGeo = new THREE.LatheGeometry(buzzerProfile, 36);
    addPart(group, piezoGeo, detailMat, edgeMat, 0, 0.045, 0.14, 0, 0, 0, 24);

    // Bright diaphragm visible inside the center acoustic hole
    const diaphGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.025, 24);
    addPart(group, diaphGeo, accentGlowMat, edgeMat, 0, 0.4, 0.14, 0, 0, 0, 32);

    // Small polarity '+' circle emblem embossed on upper face (matching image_21d194.jpg!)
    const plusRing = new THREE.TorusGeometry(0.075, 0.012, 8, 20);
    plusRing.rotateX(Math.PI / 2);
    addPart(group, plusRing, accentGlowMat, edgeMat, 0, 0.53, -0.14, 0, 0, 0, 32);

    // 3-pin right-angle header (S / center / -) sticking straight out TOP edge (-Z)
    const hBase = extrudeFlat(makeRoundedRectShape(0.48, 0.12, 0.02), 0.11, 0.008, 0.008, 1);
    addPart(group, hBase, detailMat, edgeMat, 0, 0.045, -0.62, 0, 0, 0, 24);
    const pinGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8);
    pinGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 3; i++) {
      addPart(group, pinGeo, accentGlowMat, edgeMat, -0.15 + i * 0.15, 0.1, -0.88, 0, 0, 0, 36);
    }

    group.scale.setScalar(1.1);
  } else {
    // road-camera: Matched directly to image_6611ca.jpg (front) & image_bdfa38.jpg (back)
    // Raspberry Pi Camera Rev 1.3 — 25 × 24 mm PCB with EXACT asymmetric 4 mounting holes
    const holes: [number, number, number][] = [
      [-0.14, 0.52, 0.068],
      [0.56, 0.52, 0.068],
      [-0.14, -0.52, 0.068],
      [0.56, -0.52, 0.068],
    ];
    const pcbGeo = extrudeFlat(makeRoundedRectShape(1.38, 1.32, 0.04, holes), 0.07, 0.01, 0.008, 2);
    addPart(group, pcbGeo, bodyMat, edgeMat, 0, -0.035, 0, 0, 0, 0, 22);

    const padGeo = new THREE.TorusGeometry(0.085, 0.016, 8, 20);
    padGeo.rotateX(Math.PI / 2);
    for (const [hx, hz] of holes) {
      addPart(group, padGeo.clone(), detailMat, edgeMat, hx, 0.045, -hz, 0, 0, 0, 32);
    }

    // Square black sensor housing centered slightly left-of-middle (matching image_6611ca.jpg)
    const housingGeo = extrudeFlat(makeRoundedRectShape(0.56, 0.56, 0.04), 0.16, 0.016, 0.014, 2);
    addPart(group, housingGeo, detailMat, edgeMat, -0.08, 0.045, 0.0, 0, 0, 0, 20);

    // Lathe-turned circular stepped lens barrel & glass optic
    const barrelProfile = [
      new THREE.Vector2(0.12, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.24, 0.08),
      new THREE.Vector2(0.2, 0.1),
      new THREE.Vector2(0.2, 0.18),
      new THREE.Vector2(0.14, 0.2),
      new THREE.Vector2(0.1, 0.18),
      new THREE.Vector2(0.1, 0.08),
    ];
    addPart(group, new THREE.LatheGeometry(barrelProfile, 32), bodyMat, edgeMat, -0.08, 0.22, 0.0, 0, 0, 0, 22);
    const opticGeo = new THREE.SphereGeometry(0.095, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.45);
    addPart(group, opticGeo, accentGlowMat, edgeMat, -0.08, 0.31, 0.0, 0, 0, 0, 38);

    // SHORT flex connector tail going to the RIGHT (`J2` Sunny connector pad, matching image_6611ca.jpg!)
    const j2Flex = extrudeFlat(makeRoundedRectShape(0.26, 0.26, 0.015), 0.025, 0.004, 0.004, 1);
    addPart(group, j2Flex, accentGlowMat, edgeMat, 0.3, 0.06, 0.0, 0, 0, 0, 24);
    const j2Pad = extrudeFlat(makeRoundedRectShape(0.32, 0.44, 0.03), 0.06, 0.008, 0.008, 1);
    addPart(group, j2Pad, detailMat, edgeMat, 0.46, 0.045, 0.0, 0, 0, 0, 24);

    // BACK SIDE (`image_bdfa38.jpg`):
    // Tall J1 15-pin ZIF FFC connector along the LEFT edge (-X)
    const j1Zif = extrudeFlat(makeRoundedRectShape(0.22, 1.08, 0.02), 0.12, 0.008, 0.008, 1);
    addPart(group, j1Zif, detailMat, edgeMat, -0.58, -0.155, 0.0, 0, 0, 0, 24);

    // Wide flat white FFC ribbon cable exiting straight to the LEFT (-X)
    const ribbonGeo = new THREE.BoxGeometry(0.95, 0.018, 0.86);
    addPart(group, ribbonGeo, bodyMat, edgeMat, -1.14, -0.09, 0.0, 0, 0, 0, 28);
    // Blue stiffener tab band where the ribbon inserts into J1
    const tabGeo = new THREE.BoxGeometry(0.14, 0.022, 0.86);
    addPart(group, tabGeo, accentGlowMat, edgeMat, -0.74, -0.09, 0.0, 0, 0, 0, 30);

    // Backside tiny silver crystal oscillator (Y1) & IC trio (U1, U2, U3)
    const y1 = extrudeFlat(makeRoundedRectShape(0.18, 0.14, 0.015), 0.045, 0.006, 0.006, 1);
    addPart(group, y1, accentGlowMat, edgeMat, 0.28, -0.08, 0.42, 0, 0, 0, 26);
    const icGeo = extrudeFlat(makeRoundedRectShape(0.14, 0.16, 0.015), 0.04, 0.005, 0.005, 1);
    addPart(group, icGeo, detailMat, edgeMat, 0.06, -0.08, -0.34, 0, 0, 0, 26);
    addPart(group, icGeo.clone(), detailMat, edgeMat, 0.08, -0.08, -0.06, 0, 0, 0, 26);
    addPart(group, icGeo.clone(), detailMat, edgeMat, 0.08, -0.08, 0.2, 0, 0, 0, 26);

    group.rotation.x = 0.24;
    group.scale.setScalar(1.06);
  }

  return group;
}

interface ThreeHardwareComponentsProps {
  activeId: ComponentId;
  overview: boolean;
  onSelect: (id: ComponentId) => void;
  onFallback?: (reason: string) => void;
}

export function ThreeHardwareComponents({
  activeId,
  overview,
  onSelect,
  onFallback,
}: ThreeHardwareComponentsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<any>(null);
  const sceneRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const frameRef = useRef(0);

  const azimuthRef = useRef(DEFAULT_AZIMUTH);
  const polarRef = useRef(DEFAULT_POLAR);
  const distanceRef = useRef(overview ? OVERVIEW_DISTANCE : FOCUS_DISTANCE);
  const zoomOffsetRef = useRef(0);
  const isPointerDownRef = useRef(false);
  const pointerMovedRef = useRef(false);
  const downXRef = useRef(0);
  const downYRef = useRef(0);
  const lastXRef = useRef(0);
  const lastYRef = useRef(0);

  const raycasterRef = useRef<any>(null);
  const pointerVecRef = useRef<any>(null);
  const groupsRef = useRef<Map<ComponentId, any>>(new Map());
  const modelsRef = useRef<Map<ComponentId, any>>(new Map());
  const pickMeshesRef = useRef<any[]>([]);
  const pickMetaRef = useRef<Map<any, ComponentId>>(new Map());
  const pedestalsRef = useRef<Map<ComponentId, any>>(new Map());

  const activeIdRef = useRef(activeId);
  const overviewRef = useRef(overview);
  const onSelectRef = useRef(onSelect);
  const onFallbackRef = useRef(onFallback);
  const reducedRef = useRef(prefersReducedMotion());

  activeIdRef.current = activeId;
  overviewRef.current = overview;
  onSelectRef.current = onSelect;
  onFallbackRef.current = onFallback;

  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  const updateCamera = useCallback(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    const baseDist = overviewRef.current ? OVERVIEW_DISTANCE : FOCUS_DISTANCE;
    const desiredDistance = Math.max(2.4, Math.min(13.5, baseDist + zoomOffsetRef.current));

    if (reducedRef.current) {
      distanceRef.current = desiredDistance;
    } else {
      distanceRef.current += (desiredDistance - distanceRef.current) * 0.14;
    }

    const r = distanceRef.current;
    const x = r * Math.cos(polarRef.current) * Math.sin(azimuthRef.current);
    const y = r * Math.sin(polarRef.current);
    const z = r * Math.cos(polarRef.current) * Math.cos(azimuthRef.current);
    camera.position.set(x, y + 0.18, z);
    camera.lookAt(0, 0.08, 0);
  }, []);

  const resetView = useCallback(() => {
    azimuthRef.current = DEFAULT_AZIMUTH;
    polarRef.current = DEFAULT_POLAR;
    zoomOffsetRef.current = 0;
    updateCamera();
  }, [updateCamera]);

  const nudgeOrbit = useCallback(
    (dAzimuth: number, dZoom = 0) => {
      azimuthRef.current += dAzimuth;
      zoomOffsetRef.current = Math.max(-2.0, Math.min(4.5, zoomOffsetRef.current + dZoom));
      updateCamera();
    },
    [updateCamera],
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches;
      setReduced(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    raycasterRef.current = new THREE.Raycaster();
    pointerVecRef.current = new THREE.Vector2();

    let renderer: any;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch (err) {
      onFallbackRef.current?.(err instanceof Error ? err.message : 'WebGL initialization failed');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    cameraRef.current = camera;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frameRef.current);
      onFallbackRef.current?.('WebGL context lost');
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    const resize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 390;
      rendererRef.current.setSize(w, h, false);
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    scene.add(new THREE.HemisphereLight(0xd4ecff, 0x0b1730, 1.0));
    const keyLight = new THREE.DirectionalLight(0xf6efdc, 1.25);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x5ce1ff, 0.62);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    const groups = new Map<ComponentId, any>();
    const models = new Map<ComponentId, any>();
    const pedestals = new Map<ComponentId, any>();
    const pickMeshes: any[] = [];
    const pickMeta = new Map<any, ComponentId>();

    for (const def of HARDWARE_COMPONENTS) {
      const holder = new THREE.Group();
      holder.name = def.id;

      const ringGeo = new THREE.RingGeometry(0.96, 1.04, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x5ce1ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.34;
      holder.add(ring);
      pedestals.set(def.id, ring);

      const model = buildComponentModel(def);
      holder.add(model);
      models.set(def.id, model);

      model.traverse((obj: any) => {
        if (obj.isMesh && obj.userData.isSilhouetteBody) {
          pickMeshes.push(obj);
          pickMeta.set(obj, def.id);
        }
      });

      const isFocused = def.id === activeIdRef.current;
      holder.visible = overviewRef.current || isFocused;
      if (overviewRef.current) {
        holder.position.set(...def.overviewPos);
        holder.scale.setScalar(0.68);
      } else {
        holder.position.set(0, 0, 0);
        holder.scale.setScalar(1.0);
      }

      scene.add(holder);
      groups.set(def.id, holder);
    }

    groupsRef.current = groups;
    modelsRef.current = models;
    pedestalsRef.current = pedestals;
    pickMeshesRef.current = pickMeshes;
    pickMetaRef.current = pickMeta;

    const onPointerDown = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      isPointerDownRef.current = true;
      pointerMovedRef.current = false;
      downXRef.current = event.clientX;
      downYRef.current = event.clientY;
      lastXRef.current = event.clientX - rect.left;
      lastYRef.current = event.clientY - rect.top;
      if (container.setPointerCapture) {
        try {
          container.setPointerCapture(event.pointerId);
        } catch {
          // Ignore synthetic pointer events without active capture.
        }
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!isPointerDownRef.current) return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (Math.hypot(event.clientX - downXRef.current, event.clientY - downYRef.current) > 6) {
        pointerMovedRef.current = true;
      }
      azimuthRef.current -= (x - lastXRef.current) * 0.008;
      polarRef.current += (y - lastYRef.current) * 0.007;
      polarRef.current = Math.max(-0.45, Math.min(Math.PI / 2 - 0.1, polarRef.current));
      lastXRef.current = x;
      lastYRef.current = y;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!isPointerDownRef.current) return;
      isPointerDownRef.current = false;

      if (!pointerMovedRef.current && cameraRef.current && raycasterRef.current && pointerVecRef.current) {
        const rect = container.getBoundingClientRect();
        const pv = pointerVecRef.current;
        pv.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pv.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycasterRef.current.setFromCamera(pv, cameraRef.current);
        const visibleTargets = pickMeshesRef.current.filter((m) => {
          let cur: any = m;
          while (cur) {
            if (!cur.visible) return false;
            cur = cur.parent;
          }
          return true;
        });
        const hits = raycasterRef.current.intersectObjects(visibleTargets, false);
        if (hits.length > 0) {
          const hitId = pickMetaRef.current.get(hits[0].object);
          if (hitId) onSelectRef.current(hitId);
        }
      }
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoomOffsetRef.current = Math.max(-2.0, Math.min(4.5, zoomOffsetRef.current + event.deltaY * 0.004));
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointercancel', onPointerUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    updateCamera();
    setReady(true);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      scene.traverse((obj: any) => {
        if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m: any) => m.dispose?.());
          else obj.material.dispose?.();
        }
      });
      scene.clear();
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
    };
  }, [updateCamera]);

  useEffect(() => {
    if (!ready) return;
    zoomOffsetRef.current = 0;
    updateCamera();
  }, [overview, ready, updateCamera]);

  useEffect(() => {
    if (!ready) return;
    for (const def of HARDWARE_COMPONENTS) {
      const model = modelsRef.current.get(def.id);
      if (!model) continue;
      const isHighlighted = !overview || def.id === activeId;
      const { bodyMat, detailMat, edgeMat, baseColor } = model.userData;
      if (bodyMat) {
        bodyMat.color.setHex(isHighlighted ? 0x3b76ad : baseColor);
        bodyMat.emissive.setHex(isHighlighted ? 0x5ce1ff : 0x050c1a);
        bodyMat.emissiveIntensity = isHighlighted ? 0.24 : 0.12;
      }
      if (detailMat) {
        detailMat.color.setHex(isHighlighted ? 0x224b75 : 0x162942);
        detailMat.emissive.setHex(isHighlighted ? 0x2c6896 : 0x040a16);
        detailMat.emissiveIntensity = isHighlighted ? 0.18 : 0.1;
      }
      if (edgeMat) {
        edgeMat.color.setHex(isHighlighted ? 0xf3d98b : 0x5ce1ff);
        edgeMat.opacity = isHighlighted ? 0.8 : 0.3;
      }
    }
  }, [activeId, overview, ready]);

  useEffect(() => {
    if (!ready || !rendererRef.current || !sceneRef.current || !cameraRef.current) return;

    const loop = (now: number) => {
      const scene = sceneRef.current;
      const camera = cameraRef.current;
      const renderer = rendererRef.current;
      if (!scene || !camera || !renderer) return;

      const isReduced = reducedRef.current;
      const isOverview = overviewRef.current;

      if (!isPointerDownRef.current && !isReduced) {
        azimuthRef.current += isOverview ? 0.0012 : 0.0022;
      }
      updateCamera();

      for (const def of HARDWARE_COMPONENTS) {
        const holder = groupsRef.current.get(def.id);
        const ring = pedestalsRef.current.get(def.id);
        if (!holder) continue;

        const isActive = def.id === activeIdRef.current;
        holder.visible = isOverview || isActive;

        const tx = isOverview ? def.overviewPos[0] : 0;
        const ty = isOverview ? def.overviewPos[1] : 0;
        const tz = isOverview ? def.overviewPos[2] : 0;
        const ts = isOverview ? (isActive ? 0.8 : 0.66) : 1.04;

        if (isReduced) {
          holder.position.set(tx, ty, tz);
          holder.scale.setScalar(ts);
        } else {
          holder.position.x += (tx - holder.position.x) * 0.14;
          holder.position.y += (ty - holder.position.y) * 0.14;
          holder.position.z += (tz - holder.position.z) * 0.14;
          const nextS = holder.scale.x + (ts - holder.scale.x) * 0.14;
          holder.scale.setScalar(nextS);
        }

        if (ring && ring.material) {
          ring.material.color.setHex(isActive ? 0xf3d98b : 0x5ce1ff);
          const pulse = !isReduced && isActive ? 0.14 * Math.sin(now * 0.004) : 0;
          ring.material.opacity = isActive ? 0.64 + pulse : 0.24;
        }
      }

      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [ready, updateCamera]);

  const activeDef = HARDWARE_COMPONENTS.find((c) => c.id === activeId) ?? HARDWARE_COMPONENTS[0];

  return (
    <div className="enclosure-viewer">
      <div
        ref={containerRef}
        className="enclosure-stage"
        role="img"
        aria-label={
          overview
            ? 'Interactive 3D overview of all six vehicle-unit hardware components'
            : `Interactive 3D model of ${activeDef.name}`
        }
      >
        <canvas ref={canvasRef} className="enclosure-canvas" aria-hidden="true" />
        {!ready && (
          <div className="enclosure-loading" role="status">
            Loading offline 3D hardware components…
          </div>
        )}
        <p className="enclosure-hint">
          {reduced
            ? 'Drag to rotate · scroll to zoom · use controls below'
            : overview
              ? 'Drag to rotate · scroll to zoom · tap any 3D component'
              : `Drag to rotate · scroll to zoom · viewing ${activeDef.name}`}
        </p>
      </div>

      <div className="enclosure-controls" role="group" aria-label="3D component camera controls">
        <button type="button" onClick={() => nudgeOrbit(-0.35)} aria-label="Rotate component view left">
          Rotate left
        </button>
        <button type="button" onClick={() => nudgeOrbit(0.35)} aria-label="Rotate component view right">
          Rotate right
        </button>
        <button type="button" onClick={() => nudgeOrbit(0, -0.8)} aria-label="Zoom in on component">
          Zoom in
        </button>
        <button type="button" onClick={() => nudgeOrbit(0, 0.8)} aria-label="Zoom out of component">
          Zoom out
        </button>
        <button type="button" onClick={resetView} aria-label="Reset component camera view">
          Reset view
        </button>
      </div>
    </div>
  );
}

/* eslint-enable @typescript-eslint/no-explicit-any */
