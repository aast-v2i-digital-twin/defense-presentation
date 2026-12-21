import type { Scene } from '../../engine/SceneContract';
export const hardwareScenes: Scene[] = [
  { id: 'hardware-start', section: 'hardware', owner: 'Mahmoud', title: 'Hardware', seconds: 15, sources: ['Team hardware brief'], content: ['A four-layer vehicle-unit enclosure concept.'], steps: [], assets: [], evidence: 'concept', visual: 'transition' },
  { id: 'vehicle-unit', section: 'hardware', owner: 'Mahmoud', title: 'Enclosure design concept', seconds: 285, sources: ['Team hardware brief'], content: ['Raspberry Pi 4B and 3B variants, MPU6050 IMU, NEO-7 GPS, camera, status indicator, buzzer and power components.', 'A reused router serves as the roadside access point. The original enclosure image is pending.'], steps: ['Explode the assembly', 'Inspect the vehicle mounting', 'Trace sensor data to the backend'], assets: [], evidence: 'concept', visual: 'hardware', placeholder: true },
];
