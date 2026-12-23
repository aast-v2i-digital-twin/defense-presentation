/*
 * stl-to-glb.cjs
 *
 * Converts the Open CASCADE binary STL parts under chassis vol2/ into a single
 * web-optimized, offline GLB (glTF 2.0) of the four-layer vehicle-unit enclosure,
 * matched to the reference assembly in 00 PRINT ORDER - ONE CHASSIS.pdf:
 *
 *   - 01_Base (116 x 120 x 39 mm) at the bottom (y = 0)
 *   - 4 vertical walls (59.8 mm tall = 1.495 units) flush on the box perimeter
 *   - 08_Deck (104 x 108 x 2.6 mm) tucked INSIDE the cavity on 4x 03_Sleeve
 *   - 02_Lid (116 x 120 x 4 mm) resting directly on top of the walls (y = 1.495)
 *   - 2x 09_Hinge + 2x 10_Pad mounted ON TOP of 02_Lid flanking the GPS window
 *
 * Runs fully offline. Output: public/models/vehicle-enclosure.glb
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const STL_DIR = path.join(ROOT, 'chassis vol2', '02 STL ALTERNATIVE ONLY');
const OUT_DIR = path.join(__dirname, '..', 'public', 'models');
const OUT_FILE = path.join(OUT_DIR, 'vehicle-enclosure.glb');

// Scale millimeters to Three.js scene units (120 mm -> 3.0 units, 59.8 mm -> 1.495 units).
const SCALE = 0.025;

// Four enclosure layers ordered bottom -> top matching HardwareExplorer & ThreeEnclosure.
const LAYERS = [
  {
    id: 'camera-base',
    label: 'Camera & power base',
    parts: [
      // Bottom base tray (116 x 120 x 39 mm) by itself in the bottom layer.
      { prefix: '01_Base', gridDiv: 100, x: 0, y: 0, z: 0 },
      { prefix: '12_Cam_spacer', gridDiv: 30, x: 0.90, y: 0, z: 1.15 },
    ],
    assembledY: 0,
  },
  {
    id: 'compute-layer',
    label: 'Raspberry Pi compute layer',
    parts: [
      // All four vertical side walls together in one perimeter layer.
      { prefix: '05_Road_Camera', gridDiv: 90, rotateX: Math.PI / 2, x: 0, y: 0, z: 1.47 },
      { prefix: '04_Cabin_LCD', gridDiv: 90, rotateX: Math.PI / 2, x: 0, y: 0, z: -1.47 },
      { prefix: '06_USB_LAN', gridDiv: 80, rotateX: Math.PI / 2, rotateY: Math.PI / 2, x: 1.42, y: 0, z: 0 },
      { prefix: '07_Intake', gridDiv: 80, rotateX: Math.PI / 2, rotateY: -Math.PI / 2, x: -1.42, y: 0, z: 0 },
      { prefix: '11_LCD_spacer', gridDiv: 30, x: -0.90, y: 0.975, z: -1.15 },
    ],
    assembledY: 0,
  },
  {
    id: 'sensor-carrier',
    label: 'Sensor carrier plate',
    parts: [
      // 4x corner sleeves supporting the deck inside the enclosure cavity.
      { prefix: '03_Sleeve', gridDiv: 28, x: -1.02, y: 0, z: -1.06 },
      { prefix: '03_Sleeve', gridDiv: 28, x: 1.02, y: 0, z: -1.06 },
      { prefix: '03_Sleeve', gridDiv: 28, x: -1.02, y: 0, z: 1.06 },
      { prefix: '03_Sleeve', gridDiv: 28, x: 1.02, y: 0, z: 1.06 },
      // Rigid sensor deck (104 x 108 x 2.6 mm) resting on top of the 4 sleeves (19.4 mm = 0.485 units).
      { prefix: '08_Deck', gridDiv: 100, x: 0, y: 0.485, z: 0 },
    ],
    assembledY: 0.56,
  },
  {
    id: 'top-shell',
    label: 'Top shell & GPS window',
    parts: [
      // Top lid (116 x 120 x 4 mm) sitting directly on top of the 4 walls (59.8 mm = 1.495 units).
      // Rotated 180° around Y so the GPS window sits above the 06_USB_LAN side matching the PDF.
      { prefix: '02_Lid', gridDiv: 95, rotateY: Math.PI, x: 0, y: 0, z: 0 },
      // Pair of hinge + inverted-L pad brackets mounted ON TOP of the lid (y = 0.10),
      // facing symmetrically outward along -X (left) and +X (right) matching the reference PDF.
      { prefix: '09_Hinge', gridDiv: 40, rotateY: Math.PI, x: -0.92, y: 0.10, z: -0.78 },
      { prefix: '09_Hinge', gridDiv: 40, rotateY: 0, x: 0.92, y: 0.10, z: -0.78 },
      { prefix: '10_Pad', gridDiv: 36, rotateZ: Math.PI, rotateY: Math.PI, x: -1.808, y: 0.50, z: -0.78 },
      { prefix: '10_Pad', gridDiv: 36, rotateZ: Math.PI, rotateY: 0, x: 1.808, y: 0.50, z: -0.78 },
    ],
    assembledY: 1.495,
  },
];

function readStl(filePath) {
  const buf = fs.readFileSync(filePath);
  const triangleCount = buf.readUInt32LE(80);
  const positions = new Float32Array(triangleCount * 3 * 3);
  const normals = new Float32Array(triangleCount * 3 * 3);
  let pi = 0;
  let ni = 0;
  for (let t = 0; t < triangleCount; t++) {
    const off = 84 + t * 50;
    // CAD Z-up (x, y, z) -> glTF Y-up (x, z, -y)
    const nx = buf.readFloatLE(off);
    const ny = buf.readFloatLE(off + 4);
    const nz = buf.readFloatLE(off + 8);
    const gnx = nx;
    const gny = nz;
    const gnz = -ny;
    for (let v = 0; v < 3; v++) {
      const vo = off + 12 + v * 12;
      const vx = buf.readFloatLE(vo);
      const vy = buf.readFloatLE(vo + 4);
      const vz = buf.readFloatLE(vo + 8);
      positions[pi++] = vx * SCALE;
      positions[pi++] = vz * SCALE;
      positions[pi++] = -vy * SCALE;
      normals[ni++] = gnx;
      normals[ni++] = gny;
      normals[ni++] = gnz;
    }
  }
  return { positions, normals, count: triangleCount };
}

function centerXZAndSeatBottomY(positions) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] -= cx;
    positions[i + 1] -= minY;
    positions[i + 2] -= cz;
  }
  return { sx: maxX - minX, sy: maxY - minY, sz: maxZ - minZ };
}

function rotateXVec3(arr, angle) {
  if (!angle) return;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  for (let i = 0; i < arr.length; i += 3) {
    const y = arr[i + 1];
    const z = arr[i + 2];
    arr[i + 1] = y * c - z * s;
    arr[i + 2] = y * s + z * c;
  }
}

function rotateYVec3(arr, angle) {
  if (!angle) return;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  for (let i = 0; i < arr.length; i += 3) {
    const x = arr[i];
    const z = arr[i + 2];
    arr[i] = x * c + z * s;
    arr[i + 2] = -x * s + z * c;
  }
}

function rotateZVec3(arr, angle) {
  if (!angle) return;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  for (let i = 0; i < arr.length; i += 3) {
    const x = arr[i];
    const y = arr[i + 1];
    arr[i] = x * c - y * s;
    arr[i + 1] = x * s + y * c;
  }
}

function decimate(positions, normals, gridSize) {
  const map = new Map();
  const vertCount = positions.length / 3;
  const newPos = new Float32Array(positions.length);
  const newNorm = new Float32Array(normals.length);
  const newIdx = [];
  let nv = 0;

  function remap(i) {
    const ix = Math.round(positions[i * 3] / gridSize);
    const iy = Math.round(positions[i * 3 + 1] / gridSize);
    const iz = Math.round(positions[i * 3 + 2] / gridSize);
    const k = `${ix},${iy},${iz}`;
    let id = map.get(k);
    if (id === undefined) {
      id = nv++;
      newPos[id * 3] = positions[i * 3];
      newPos[id * 3 + 1] = positions[i * 3 + 1];
      newPos[id * 3 + 2] = positions[i * 3 + 2];
      newNorm[id * 3] = normals[i * 3];
      newNorm[id * 3 + 1] = normals[i * 3 + 1];
      newNorm[id * 3 + 2] = normals[i * 3 + 2];
      map.set(k, id);
    }
    return id;
  }

  for (let t = 0; t < vertCount; t += 3) {
    const a = remap(t);
    const b = remap(t + 1);
    const c = remap(t + 2);
    if (a === b || b === c || a === c) continue;
    newIdx.push(a, b, c);
  }

  for (let i = 0; i < nv; i++) {
    const ox = newNorm[i * 3];
    const oy = newNorm[i * 3 + 1];
    const oz = newNorm[i * 3 + 2];
    const len = Math.hypot(ox, oy, oz) || 1;
    newNorm[i * 3] = ox / len;
    newNorm[i * 3 + 1] = oy / len;
    newNorm[i * 3 + 2] = oz / len;
  }

  const indices = nv > 65535 ? new Uint32Array(newIdx) : new Uint16Array(newIdx);
  return {
    positions: newPos.slice(0, nv * 3),
    normals: newNorm.slice(0, nv * 3),
    indices,
  };
}

function minmaxVec3(arr) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < arr.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const v = arr[i + k];
      if (v < min[k]) min[k] = v;
      if (v > max[k]) max[k] = v;
    }
  }
  return { min, max };
}

function pad4(buf) {
  const pad = (4 - (buf.length % 4)) % 4;
  return pad ? Buffer.concat([buf, Buffer.alloc(pad, 0)]) : buf;
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const stlFiles = fs.readdirSync(STL_DIR);

  const layerMeshes = [];
  for (const layer of LAYERS) {
    const allPos = [];
    const allNorm = [];
    const allIdx = [];
    let indexBase = 0;

    for (const spec of layer.parts) {
      const found = stlFiles.find((f) => f.startsWith(spec.prefix) && f.endsWith('.stl'));
      if (!found) throw new Error(`No STL found for prefix ${spec.prefix}`);

      const stl = readStl(path.join(STL_DIR, found));
      rotateXVec3(stl.positions, spec.rotateX);
      rotateXVec3(stl.normals, spec.rotateX);
      rotateZVec3(stl.positions, spec.rotateZ);
      rotateZVec3(stl.normals, spec.rotateZ);
      rotateYVec3(stl.positions, spec.rotateY);
      rotateYVec3(stl.normals, spec.rotateY);

      const size = centerXZAndSeatBottomY(stl.positions);
      const extent = Math.max(size.sx, size.sy, size.sz) || 1;
      const gridSize = extent / (spec.gridDiv || 80);

      const d = decimate(stl.positions, stl.normals, gridSize);
      const tx = spec.x || 0;
      const ty = spec.y || 0;
      const tz = spec.z || 0;
      for (let i = 0; i < d.positions.length; i += 3) {
        allPos.push(d.positions[i] + tx, d.positions[i + 1] + ty, d.positions[i + 2] + tz);
      }
      for (let i = 0; i < d.normals.length; i++) allNorm.push(d.normals[i]);
      for (let i = 0; i < d.indices.length; i++) allIdx.push(indexBase + d.indices[i]);
      indexBase += d.positions.length / 3;
    }

    const positions = new Float32Array(allPos);
    const normals = new Float32Array(allNorm);
    const vertCount = positions.length / 3;
    const indices = vertCount > 65535 ? new Uint32Array(allIdx) : new Uint16Array(allIdx);
    const bounds = minmaxVec3(positions);

    layerMeshes.push({
      id: layer.id,
      label: layer.label,
      assembledY: layer.assembledY,
      positions,
      normals,
      indices,
      bounds,
      indexComponentType: indices instanceof Uint32Array ? 5125 : 5123,
    });
  }

  const binChunks = [];
  const bufferViews = [];
  const accessors = [];
  const meshes = [];
  const nodes = [];
  let byteOffset = 0;

  for (let li = 0; li < layerMeshes.length; li++) {
    const m = layerMeshes[li];
    const posBuf = pad4(Buffer.from(m.positions.buffer, m.positions.byteOffset, m.positions.byteLength));
    const normBuf = pad4(Buffer.from(m.normals.buffer, m.normals.byteOffset, m.normals.byteLength));
    const idxBuf = pad4(Buffer.from(m.indices.buffer, m.indices.byteOffset, m.indices.byteLength));

    const posAccessor = accessors.length;
    accessors.push({
      bufferView: bufferViews.length,
      componentType: 5126,
      count: m.positions.length / 3,
      type: 'VEC3',
      min: m.bounds.min,
      max: m.bounds.max,
    });
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: m.positions.byteLength,
      target: 34962,
    });
    binChunks.push(posBuf);
    byteOffset += posBuf.length;

    const normBounds = minmaxVec3(m.normals);
    const normAccessor = accessors.length;
    accessors.push({
      bufferView: bufferViews.length,
      componentType: 5126,
      count: m.normals.length / 3,
      type: 'VEC3',
      min: normBounds.min,
      max: normBounds.max,
    });
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: m.normals.byteLength,
      target: 34962,
    });
    binChunks.push(normBuf);
    byteOffset += normBuf.length;

    let idxMax = 0;
    for (let i = 0; i < m.indices.length; i++) if (m.indices[i] > idxMax) idxMax = m.indices[i];
    const idxAccessor = accessors.length;
    accessors.push({
      bufferView: bufferViews.length,
      componentType: m.indexComponentType,
      count: m.indices.length,
      type: 'SCALAR',
      min: [0],
      max: [idxMax],
    });
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: m.indices.byteLength,
      target: 34963,
    });
    binChunks.push(idxBuf);
    byteOffset += idxBuf.length;

    meshes.push({
      name: m.label,
      primitives: [
        {
          attributes: { POSITION: posAccessor, NORMAL: normAccessor },
          indices: idxAccessor,
          material: 0,
        },
      ],
    });
    nodes.push({
      name: m.id,
      mesh: li,
      translation: [0, m.assembledY, 0],
    });
  }

  const binBuf = Buffer.concat(binChunks);

  const gltf = {
    asset: { version: '2.0', generator: 'stl-to-glb.cjs (offline)' },
    scene: 0,
    scenes: [{ name: 'Enclosure', nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    materials: [
      {
        name: 'enclosure-concept',
        pbrMetallicRoughness: {
          baseColorFactor: [0.16, 0.27, 0.42, 1.0],
          metallicFactor: 0.25,
          roughnessFactor: 0.62,
        },
        emissiveFactor: [0.02, 0.03, 0.05],
      },
    ],
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuf.length }],
  };

  const jsonBytes = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jsonPad = (4 - (jsonBytes.length % 4)) % 4;
  const jsonPadded = Buffer.concat([jsonBytes, Buffer.alloc(jsonPad, 0x20)]);
  const binPad = (4 - (binBuf.length % 4)) % 4;
  const binPadded = Buffer.concat([binBuf, Buffer.alloc(binPad, 0x00)]);

  const header = Buffer.alloc(12);
  header.write('glTF', 0, 4, 'ascii');
  header.writeUInt32LE(2, 4);
  const totalLength = 12 + (8 + jsonPadded.length) + (8 + binPadded.length);
  header.writeUInt32LE(totalLength, 8);

  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(jsonPadded.length, 0);
  jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4);

  const binChunkHeader = Buffer.alloc(8);
  binChunkHeader.writeUInt32LE(binPadded.length, 0);
  binChunkHeader.writeUInt32LE(0x004e4942, 4);

  const glb = Buffer.concat([header, jsonChunkHeader, jsonPadded, binChunkHeader, binPadded]);
  fs.writeFileSync(OUT_FILE, glb);

  console.log(`Wrote ${OUT_FILE} (${(glb.length / 1024).toFixed(1)} KB)`);
  console.log(
    'Layers:\n  ' +
      layerMeshes
        .map(
          (m) =>
            `${m.id} (assembledY=${m.assembledY}, y=[${m.bounds.min[1].toFixed(2)}, ${m.bounds.max[1].toFixed(2)}], tris=${m.indices.length / 3})`,
        )
        .join('\n  '),
  );
}

main();
