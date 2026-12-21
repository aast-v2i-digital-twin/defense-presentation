import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'simulation', owner: 'Abdallah' };
export const simulationScenes: Scene[] = [
  { ...scope, steps: [], assets: [], id: "simulation-start", title: "Simulation", seconds: 15, visual: "transition", sources: ["Canva 19"], evidence: "concept", content: ["One road network and the same traffic across four authentication conditions."] },
  { ...scope, steps: [], assets: [{"path":"evidence/sheraton-map.png","status":"local"}], id: "simulation-setup", title: "AAST Sheraton simulation setup", seconds: 105, visual: "simulation-map", sources: ["Canva 20","Approved simulation brief"], evidence: "concept", content: ["SUMO moves vehicles over an OpenStreetMap-derived map. OMNeT++ with Veins simulates IEEE 802.11p. One RSU receives 10 position messages per second per vehicle within roughly 300 m and queues verification.","Compare no authentication, shared-key MAC, ECDSA and V1 under the same traffic. Message sizes and checking times model cryptography. PC times ×20 are simulation inputs."] },
  { ...scope, steps: ["Build and send the message","Check credential and signature","Play the original OMNeT++ recording"], assets: [{"path":"evidence/sheraton-map.png","status":"local"},{"path":"evidence/v1-recording.mp4","status":"local"}], id: "simulation-demo", title: "Our method V1 in action", seconds: 180, visual: "authentication", sources: ["Canva 21"], evidence: "illustrative", content: ["V1 carries the vehicle data, trusted authority credential and vehicle signature."] },
];
