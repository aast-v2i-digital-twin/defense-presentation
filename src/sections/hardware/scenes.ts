import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'hardware', owner: 'Mahmoud' };
export const hardwareScenes: Scene[] = [
  { ...scope, steps: [], assets: [], id: "hardware-start", title: "Hardware", seconds: 15, visual: "transition", sources: ["Canva 31"], evidence: "concept", content: ["Two edge nodes, one four-layer enclosure concept."] },
  { ...scope, steps: ["Inspect the sensor carrier","Inspect the compute layer","Inspect the camera and power base"], assets: [{"path":"evidence/enclosure.jpeg","status":"local"}], id: "vehicle-unit", title: "Enclosure design concept", seconds: 155, visual: "hardware", sources: ["Canva 32"], evidence: "concept", content: ["Vehicle 1 uses Raspberry Pi 4B. Vehicle 2 uses Pi 3B. Both include an MPU6050 for motion and impact, NEO-7 GPS for position and speed, an LCD for status and a buzzer for alerts."] },
  { ...scope, steps: ["Bridge the vehicle messages","Forward verified reports","Update incident records"], assets: [], id: "hardware-link", title: "From sensor to backend", seconds: 130, visual: "flow", sources: ["Canva 33"], evidence: "concept", content: ["The reused router provides roadside Wi-Fi and local bridging. IEEE 802.11s carries vehicle messages locally. TLS protects forwarded verified reports, and the backend updates incident records and the proposed dashboard."], diagram: ["Two vehicle edge nodes","Roadside router","TLS to backend","Proposed dashboard"] },
];
