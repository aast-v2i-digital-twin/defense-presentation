/*
 * ThreeEnclosure.tsx
 *
 * Offline, WebGL-based interactive viewer for the four-layer vehicle-unit
 * enclosure concept. Zero remote dependencies: Three.js core is vendored
 * locally under src/vendor/three and the GLB model lives in public/models.
 *
 * Features:
 *   - Orbit / zoom camera controls (mouse drag, touch, wheel, keyboard/buttons)
 *   - Assembled <-> exploded toggle with cumulative bounding-box clearance
 *   - Clickable/tappable 3D hotspots synced with accessible HTML controls
 *   - prefers-reduced-motion: disables auto-rotation and animates instantly
 *   - Distinct resting layer tints + active layer highlighting
 *   - Graceful fallback callback on WebGL context loss or model load error
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useRef, useEffect, useState, useCallback } from 'react';
import * as _THREE from '../vendor/three/three.module.js';

const THREE: any = _THREE as any;

const MODEL_URL = './models/vehicle-enclosure.glb';

// Bottom -> top layer ids (matches stl-to-glb.cjs LAYERS order).
export const LAYER_IDS = ['camera-base', 'compute-layer', 'sensor-carrier', 'top-shell'] as const;
export type LayerId = (typeof LAYER_IDS)[number];

export interface HotspotDef {
  id: string;
  name: string;
  label: string;
  layer: LayerId;
  /** Offset as a fraction of the layer bounding-box size relative to layer center. */
  off: [number, number, number];
  color: number;
}

export const ENCLOSURE_HOTSPOTS: HotspotDef[] = [
  { id: 'raspberry-pi', name: 'Raspberry Pi 4B / 3B', label: 'Edge compute, signing & status', layer: 'compute-layer', off: [0, 0.65, 0], color: 0xf3d98b },
  { id: 'mpu6050', name: 'MPU6050 IMU', label: '3-axis motion / impact sensing', layer: 'sensor-carrier', off: [-0.22, 0.72, 0.12], color: 0xd4af5a },
  { id: 'neo7-gps', name: 'NEO-7 GPS', label: 'GPS antenna & sky window', layer: 'top-shell', off: [0, 1.85, 0.08], color: 0x5ce1ff },
  { id: 'lcd', name: 'LCD', label: 'Driver status display', layer: 'camera-base', off: [-0.26, 0.12, -0.60], color: 0xa8823a },
  { id: 'buzzer', name: 'Buzzer', label: 'Audible accident alert', layer: 'camera-base', off: [0.34, 0.12, -0.60], color: 0xffc079 },
  { id: 'road-camera', name: 'Road-facing Camera', label: 'MobileNetV2 verification frames', layer: 'camera-base', off: [0, 0.12, 0.60], color: 0x5ce1ff },
];

// Subtle per-layer resting tints so layers remain distinct even when assembled.
const LAYER_BASE_COLORS: Record<LayerId, number> = {
  'camera-base': 0x1b314d,
  'compute-layer': 0x223e60,
  'sensor-carrier': 0x284a70,
  'top-shell': 0x2f5680,
};

// Default elevated 3/4 isometric camera framing.
const DEFAULT_AZIMUTH = 0.65;
const DEFAULT_POLAR = 0.44;
const ASSEMBLED_DISTANCE = 6.8;
const EXPLODED_DISTANCE = 12.8;

// Clear vertical air gap between consecutive layers in exploded view (scene units).
const EXPLODED_AIR_GAP = 0.72;

const TYPED: Record<number, any> = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
};

const COMP_COUNT: Record<string, number> = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
};

function parseGlb(buffer: ArrayBuffer) {
  const dv = new DataView(buffer);
  if (buffer.byteLength < 12) throw new Error('GLB header too short');
  const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
  if (magic !== 'glTF') throw new Error('Not a valid GLB file');
  const version = dv.getUint32(4, true);
  const length = dv.getUint32(8, true);
  if (version !== 2) throw new Error(`Unsupported glTF version ${version}`);

  let offset = 12;
  let jsonBytes: Uint8Array | null = null;
  let binBytes: Uint8Array = new Uint8Array(0);
  const limit = Math.min(length, buffer.byteLength);

  while (offset + 8 <= limit) {
    const chunkLength = dv.getUint32(offset, true);
    const chunkType = dv.getUint32(offset + 4, true);
    const start = offset + 8;
    const end = Math.min(start + chunkLength, buffer.byteLength);
    const data = new Uint8Array(buffer, start, end - start);
    if (chunkType === 0x4e4f534a) jsonBytes = data; // 'JSON'
    else if (chunkType === 0x004e4942) binBytes = data; // 'BIN'
    offset += 8 + chunkLength;
  }

  if (!jsonBytes) throw new Error('GLB missing JSON chunk');
  const json = JSON.parse(new TextDecoder().decode(jsonBytes));
  const binCopy = new ArrayBuffer(binBytes.byteLength);
  new Uint8Array(binCopy).set(binBytes);
  return { json, binBuffer: binCopy };
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface ThreeEnclosureProps {
  exploded: boolean;
  activeId: string;
  activeHotspotId?: string | null;
  onHotspot: (id: string, name: string, label: string) => void;
  onLayerHighlight: (layerId: string) => void;
  onFallback?: (reason: string) => void;
}

export function ThreeEnclosure({
  exploded,
  activeId,
  activeHotspotId = null,
  onHotspot,
  onLayerHighlight,
  onFallback,
}: ThreeEnclosureProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<any>(null);
  const sceneRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const frameRef = useRef(0);

  // Orbit / pointer state (kept in refs so the animation loop reads live values).
  const azimuthRef = useRef(DEFAULT_AZIMUTH);
  const polarRef = useRef(DEFAULT_POLAR);
  const distanceRef = useRef(exploded ? EXPLODED_DISTANCE : ASSEMBLED_DISTANCE);
  const zoomOffsetRef = useRef(0);
  const isPointerDownRef = useRef(false);
  const pointerMovedRef = useRef(false);
  const downXRef = useRef(0);
  const downYRef = useRef(0);
  const lastXRef = useRef(0);
  const lastYRef = useRef(0);

  // Scene object registries (stored in refs to avoid stale render closures).
  const raycasterRef = useRef<any>(null);
  const pointerVecRef = useRef<any>(null);
  const hotspotMeshesRef = useRef<any[]>([]);
  const hotspotMetaRef = useRef<Map<any, HotspotDef>>(new Map());
  const layerNodesRef = useRef<Map<string, any>>(new Map());
  const layerCenterRef = useRef<Map<string, any>>(new Map());
  const layerSizeRef = useRef<Map<string, any>>(new Map());
  const layerAssembledYRef = useRef<Map<string, number>>(new Map());
  const targetYRef = useRef<Record<string, number>>({});
  const stackCenterYRef = useRef(1.2);
  const targetVecRef = useRef<any>(null);
  const worldVecRef = useRef<any>(null);

  // Latest props in refs for event listeners.
  const activeIdRef = useRef(activeId);
  const activeHotspotRef = useRef(activeHotspotId);
  const explodedRef = useRef(exploded);
  const onHotspotRef = useRef(onHotspot);
  const onLayerHighlightRef = useRef(onLayerHighlight);
  const onFallbackRef = useRef(onFallback);
  const reducedRef = useRef(prefersReducedMotion());

  activeIdRef.current = activeId;
  activeHotspotRef.current = activeHotspotId;
  explodedRef.current = exploded;
  onHotspotRef.current = onHotspot;
  onLayerHighlightRef.current = onLayerHighlight;
  onFallbackRef.current = onFallback;

  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  // Compute non-overlapping layer Y targets using each layer's actual bounding box height.
  const computeTargets = useCallback((isExploded: boolean) => {
    const targets: Record<string, number> = {};
    let cursorY = 0;
    let maxTop = 0;
    LAYER_IDS.forEach((layerId, i) => {
      const assembledY = layerAssembledYRef.current.get(layerId) ?? i * 0.5;
      const height = layerSizeRef.current.get(layerId)?.y ?? 0.5;
      const y = isExploded ? cursorY : assembledY;
      targets[layerId] = y;
      if (y + height > maxTop) maxTop = y + height;
      cursorY += height + EXPLODED_AIR_GAP;
    });
    stackCenterYRef.current = maxTop / 2;
    return targets;
  }, []);

  const updateCamera = useCallback(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    if (!targetVecRef.current) targetVecRef.current = new THREE.Vector3(0, stackCenterYRef.current, 0);
    const target = targetVecRef.current;
    const desiredTargetY = stackCenterYRef.current;
    const desiredDistance = Math.max(
      4.2,
      Math.min(18, (explodedRef.current ? EXPLODED_DISTANCE : ASSEMBLED_DISTANCE) + zoomOffsetRef.current),
    );

    if (reducedRef.current) {
      target.y = desiredTargetY;
      distanceRef.current = desiredDistance;
    } else {
      target.y += (desiredTargetY - target.y) * 0.12;
      distanceRef.current += (desiredDistance - distanceRef.current) * 0.12;
    }

    const r = distanceRef.current;
    const x = r * Math.cos(polarRef.current) * Math.sin(azimuthRef.current);
    const y = r * Math.sin(polarRef.current);
    const z = r * Math.cos(polarRef.current) * Math.cos(azimuthRef.current);
    camera.position.set(target.x + x, target.y + y, target.z + z);
    camera.lookAt(target);
  }, []);

  const resetView = useCallback(() => {
    azimuthRef.current = DEFAULT_AZIMUTH;
    polarRef.current = DEFAULT_POLAR;
    zoomOffsetRef.current = 0;
    updateCamera();
  }, [updateCamera]);

  const nudgeOrbit = useCallback((dAzimuth: number, dZoom = 0) => {
    azimuthRef.current += dAzimuth;
    zoomOffsetRef.current = Math.max(-3.0, Math.min(5.5, zoomOffsetRef.current + dZoom));
    updateCamera();
  }, [updateCamera]);

  // Track OS prefers-reduced-motion changes live.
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

  // Mount: initialize renderer, scene, camera, input handlers, and load offline GLB.
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let disposed = false;
    raycasterRef.current = new THREE.Raycaster();
    pointerVecRef.current = new THREE.Vector2();
    worldVecRef.current = new THREE.Vector3();
    targetVecRef.current = new THREE.Vector3(0, 1.5, 0);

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

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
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
      azimuthRef.current -= (x - lastXRef.current) * 0.007;
      polarRef.current += (y - lastYRef.current) * 0.006;
      polarRef.current = Math.max(-0.25, Math.min(Math.PI / 2 - 0.12, polarRef.current));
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
        const hits = raycasterRef.current.intersectObjects(hotspotMeshesRef.current, false);
        if (hits.length > 0) {
          const hit = hotspotMetaRef.current.get(hits[0].object);
          if (hit) {
            onHotspotRef.current(hit.id, hit.name, hit.label);
            onLayerHighlightRef.current(hit.layer);
          }
        }
      }
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoomOffsetRef.current = Math.max(-3.0, Math.min(5.5, zoomOffsetRef.current + event.deltaY * 0.004));
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointercancel', onPointerUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    const disposeSceneResources = () => {
      scene.traverse((obj: any) => {
        if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m: any) => m.dispose?.());
          else obj.material.dispose?.();
        }
      });
      scene.clear();
      hotspotMeshesRef.current = [];
      hotspotMetaRef.current.clear();
      layerNodesRef.current.clear();
      layerCenterRef.current.clear();
      layerSizeRef.current.clear();
      layerAssembledYRef.current.clear();
    };

    const buildScene = (json: any, binBuffer: ArrayBuffer) => {
      disposeSceneResources();

      const accessorArrays: any[] = [];
      for (const acc of json.accessors || []) {
        const bv = json.bufferViews[acc.bufferView];
        const byteOffset = (bv.byteOffset || 0) + (acc.byteOffset || 0);
        const Ctor = TYPED[acc.componentType];
        if (!Ctor) throw new Error(`Unsupported glTF componentType ${acc.componentType}`);
        const compCount = COMP_COUNT[acc.type] || 1;
        accessorArrays.push(new Ctor(binBuffer, byteOffset, acc.count * compCount));
      }

      // Soft studio-style lighting matching the navy/gold/cyan institutional palette.
      scene.add(new THREE.HemisphereLight(0xd4ecff, 0x0b1730, 1.0));
      const keyLight = new THREE.DirectionalLight(0xf6efdc, 1.2);
      keyLight.position.set(6, 10, 7);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0x5ce1ff, 0.55);
      rimLight.position.set(-7, 5, -6);
      scene.add(rimLight);

      const nodeByName = new Map<string, any>();
      for (const n of json.nodes || []) {
        if (n.name) nodeByName.set(n.name, n);
      }

      // First pass: load geometries and capture exact bounding boxes.
      LAYER_IDS.forEach((layerId, mi) => {
        const nodeDef = nodeByName.get(layerId);
        const assembledY = Array.isArray(nodeDef?.translation) ? nodeDef.translation[1] : mi * 0.5;
        layerAssembledYRef.current.set(layerId, assembledY);

        const node = new THREE.Object3D();
        node.name = layerId;
        layerNodesRef.current.set(layerId, node);
        scene.add(node);

        const meshIdx = nodeDef?.mesh ?? mi;
        const meshDef = json.meshes?.[meshIdx];
        const prim = meshDef?.primitives?.[0];
        if (!prim) return;

        const posAttr = accessorArrays[prim.attributes.POSITION];
        const normAttr = prim.attributes.NORMAL !== undefined ? accessorArrays[prim.attributes.NORMAL] : null;
        const idxAttr = prim.indices !== undefined ? accessorArrays[prim.indices] : null;

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(posAttr, 3));
        if (normAttr) geometry.setAttribute('normal', new THREE.BufferAttribute(normAttr, 3));
        else geometry.computeVertexNormals();
        if (idxAttr) geometry.setIndex(new THREE.BufferAttribute(idxAttr, 1));
        geometry.computeBoundingBox();

        const isActive = layerId === activeIdRef.current;
        const material = new THREE.MeshStandardMaterial({
          color: isActive ? 0x3b76ad : LAYER_BASE_COLORS[layerId],
          emissive: isActive ? 0x5ce1ff : 0x050c1a,
          emissiveIntensity: isActive ? 0.28 : 0.12,
          roughness: 0.54,
          metalness: 0.24,
          side: THREE.DoubleSide,
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.name = `${layerId}-mesh`;
        node.add(mesh);

        const edgesGeo = new THREE.EdgesGeometry(geometry, 32);
        const edgesMat = new THREE.LineBasicMaterial({
          color: isActive ? 0xf3d98b : 0x5ce1ff,
          transparent: true,
          opacity: isActive ? 0.78 : 0.26,
        });
        const edges = new THREE.LineSegments(edgesGeo, edgesMat);
        edges.name = `${layerId}-edges`;
        node.add(edges);

        const box = geometry.boundingBox;
        if (box) {
          layerCenterRef.current.set(layerId, box.getCenter(new THREE.Vector3()));
          layerSizeRef.current.set(layerId, box.getSize(new THREE.Vector3()));
        } else {
          layerCenterRef.current.set(layerId, new THREE.Vector3());
          layerSizeRef.current.set(layerId, new THREE.Vector3(2.8, 0.5, 2.8));
        }
      });

      // Second pass: set initial non-overlapping Y targets from actual layer heights.
      const initialTargets = computeTargets(explodedRef.current);
      targetYRef.current = initialTargets;
      LAYER_IDS.forEach((layerId) => {
        const node = layerNodesRef.current.get(layerId);
        if (node) node.position.y = initialTargets[layerId] ?? 0;
      });
      targetVecRef.current = new THREE.Vector3(0, stackCenterYRef.current, 0);
      distanceRef.current = explodedRef.current ? EXPLODED_DISTANCE : ASSEMBLED_DISTANCE;

      // Hotspot spheres following their corresponding enclosure layer.
      const hotspotGeo = new THREE.SphereGeometry(0.115, 16, 16);
      ENCLOSURE_HOTSPOTS.forEach((def) => {
        const mat = new THREE.MeshBasicMaterial({ color: def.color });
        const sphere = new THREE.Mesh(hotspotGeo, mat);
        sphere.name = `hotspot-${def.id}`;
        sphere.renderOrder = 3;
        scene.add(sphere);
        hotspotMeshesRef.current.push(sphere);
        hotspotMetaRef.current.set(sphere, def);
      });
    };

    const loadModel = async () => {
      try {
        const res = await fetch(MODEL_URL);
        if (!res.ok) throw new Error(`Model fetch failed (${res.status})`);
        const buffer = await res.arrayBuffer();
        if (disposed) return;
        const { json, binBuffer } = parseGlb(buffer);
        buildScene(json, binBuffer);
        updateCamera();
        setReady(true);
      } catch (err) {
        if (disposed) return;
        onFallbackRef.current?.(err instanceof Error ? err.message : String(err));
      }
    };

    loadModel();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      disposeSceneResources();
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
    };
  }, [computeTargets, updateCamera]);

  // Update exploded/assembled layer target Y positions.
  useEffect(() => {
    if (!ready) return;
    const targets = computeTargets(exploded);
    targetYRef.current = targets;
    if (reducedRef.current) {
      layerNodesRef.current.forEach((node, layerId) => {
        node.position.y = targets[layerId] ?? 0;
      });
      updateCamera();
    }
  }, [exploded, ready, computeTargets, updateCamera]);

  // Highlight the active enclosure layer cleanly while keeping inactive layers distinct.
  useEffect(() => {
    if (!ready) return;
    layerNodesRef.current.forEach((node, layerId) => {
      const active = layerId === activeId;
      const baseHex = LAYER_BASE_COLORS[layerId as LayerId] ?? 0x1c314f;
      node.traverse((obj: any) => {
        if (obj.isMesh && obj.material?.isMeshStandardMaterial) {
          obj.material.color.setHex(active ? 0x3b76ad : baseHex);
          obj.material.emissive.setHex(active ? 0x5ce1ff : 0x050c1a);
          obj.material.emissiveIntensity = active ? 0.28 : 0.12;
        } else if (obj.isLineSegments && obj.material) {
          obj.material.color.setHex(active ? 0xf3d98b : 0x5ce1ff);
          obj.material.opacity = active ? 0.78 : 0.26;
        }
      });
    });
  }, [activeId, ready]);

  // Main render loop.
  useEffect(() => {
    if (!ready || !rendererRef.current || !sceneRef.current || !cameraRef.current) return;

    const loop = (now: number) => {
      const scene = sceneRef.current;
      const camera = cameraRef.current;
      const renderer = rendererRef.current;
      if (!scene || !camera || !renderer) return;

      const isReduced = reducedRef.current;
      layerNodesRef.current.forEach((node, layerId) => {
        const tar = targetYRef.current[layerId] ?? 0;
        if (isReduced) {
          node.position.y = tar;
        } else {
          const cur = node.position.y;
          const next = cur + (tar - cur) * 0.12;
          node.position.y = Math.abs(next - tar) < 0.004 ? tar : next;
        }
      });

      if (!isPointerDownRef.current && !isReduced) {
        azimuthRef.current += 0.0014;
      }
      updateCamera();

      const world = worldVecRef.current || new THREE.Vector3();
      hotspotMeshesRef.current.forEach((sphere) => {
        const def = hotspotMetaRef.current.get(sphere);
        if (!def) return;
        const node = layerNodesRef.current.get(def.layer);
        const center = layerCenterRef.current.get(def.layer);
        const size = layerSizeRef.current.get(def.layer);
        if (!node || !center || !size) return;

        node.getWorldPosition(world);
        sphere.position.set(
          world.x + center.x + def.off[0] * size.x,
          world.y + center.y + def.off[1] * size.y,
          world.z + center.z + def.off[2] * size.z,
        );
        const isHotspotActive = activeHotspotRef.current === def.id;
        const isLayerActive = def.layer === activeIdRef.current;
        const baseScale = isHotspotActive ? 1.45 : isLayerActive ? 1.18 : 0.92;
        const pulse = !isReduced && (isHotspotActive || isLayerActive) ? 0.14 * Math.sin(now * 0.004) : 0;
        sphere.scale.setScalar(baseScale + pulse);
        sphere.material.color.setHex(isHotspotActive ? 0xf3d98b : isLayerActive ? 0x5ce1ff : def.color);
      });

      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [ready, updateCamera]);

  return (
    <div className="enclosure-viewer">
      <div
        ref={containerRef}
        className="enclosure-stage"
        role="img"
        aria-label={`Interactive 3D concept model of the four-layer vehicle-unit enclosure, ${exploded ? 'exploded' : 'assembled'} view`}
      >
        <canvas ref={canvasRef} className="enclosure-canvas" aria-hidden="true" />
        {!ready && (
          <div className="enclosure-loading" role="status">
            Loading offline 3D enclosure model…
          </div>
        )}
        <p className="enclosure-hint">
          {reduced
            ? 'Drag to rotate · scroll to zoom · use controls below'
            : 'Drag to rotate · scroll to zoom · tap a sphere or hotspot chip'}
        </p>
      </div>

      <div className="enclosure-controls" role="group" aria-label="3D camera controls">
        <button type="button" onClick={() => nudgeOrbit(-0.35)} aria-label="Rotate enclosure left">
          Rotate left
        </button>
        <button type="button" onClick={() => nudgeOrbit(0.35)} aria-label="Rotate enclosure right">
          Rotate right
        </button>
        <button type="button" onClick={() => nudgeOrbit(0, -0.9)} aria-label="Zoom in on enclosure">
          Zoom in
        </button>
        <button type="button" onClick={() => nudgeOrbit(0, 0.9)} aria-label="Zoom out of enclosure">
          Zoom out
        </button>
        <button type="button" onClick={resetView} aria-label="Reset camera view">
          Reset view
        </button>
      </div>
    </div>
  );
}

/* eslint-enable @typescript-eslint/no-explicit-any */
