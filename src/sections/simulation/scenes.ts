import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'simulation', owner: 'Abdallah' };
export const simulationScenes: Scene[] = [
  { ...scope, steps: [], assets: [], id: "simulation-start", title: "Simulation", seconds: 15, visual: "transition", sources: ["Canva 19"], evidence: "concept", content: ["One road network and the same traffic across four authentication conditions."] },
  { ...scope, steps: ["SUMO moves the cars", "OMNeT++ sends the messages", "One RSU checks every message", "Same traffic, four methods"], assets: [], id: "simulation-setup", title: "Simulation setup", seconds: 150, visual: "simulation-map", sources: ["Canva 20","Approved simulation brief","SUMO network and traces of the 25-car traffic"], evidence: "concept", content: ["SUMO moves vehicles over an OpenStreetMap-derived map. OMNeT++ with Veins simulates IEEE 802.11p. One RSU receives 10 position messages per second per vehicle within roughly 300 m and queues verification.","Compare no authentication, shared-key MAC, ECDSA and V1 under the same traffic. Message sizes and checking times model cryptography. PC times ×20 are simulation inputs."] },
  { ...scope, steps: [], assets: [{"path":"evidence/v1-recording.mp4","status":"local"}], id: "simulation-demo", title: "Demo: V1 on the AAST map", seconds: 135, visual: "video", sources: ["Canva 21"], evidence: "illustrative", content: ["First half: animation of V1. Second half: the original OMNeT++ recording at 2× speed."] },
];
