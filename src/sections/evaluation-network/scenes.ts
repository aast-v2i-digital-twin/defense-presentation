import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'evaluation', owner: 'Abdallah' };
export const networkEvaluationScenes: Scene[] = [
  { ...scope, steps: ["Inspect the delay limit and capacity"], assets: [{"path":"evidence/packet-loss.png","status":"local"},{"path":"evidence/network-delay.png","status":"local"}], id: "network-evaluation", title: "The cost of verification", seconds: 120, visual: "network-results", sources: ["Canva 28","Approved network benchmark notes"], evidence: "measured", content: ["150 runs per point · 10,650 in total. PC verification timings ×20 model the workload. Raspberry Pi measurements remain pending.","Two V1 checks increase queueing cost. Credential caching is future work."] },
];
