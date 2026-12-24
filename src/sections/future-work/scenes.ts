import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'future-work', owner: 'Mahmoud' };
export const futureScenes: Scene[] = [
  { ...scope, steps: ["Improve verification and detection","Validate sensors, consensus and forecasting"], assets: [], id: "future-work", title: "Future Work", seconds: 105, visual: "directions", sources: ["Canva 34–35"], evidence: "concept", content: ["Measure Ed25519 signing and verification, inference, frame rate and message size on both Raspberry Pis.","Evaluate credential caching and parallel workers, then check verification and first-contact replay handling.","Benchmark Falcon-512 / FN-DSA and ML-DSA and investigate the observed performance gap.","Collect project footage, improve camera models and cover incidents outside the camera vehicle.","Measure IMU delay, missed events and false alarms. Test roadside voting under packet loss and malicious reports.","Field-test forecasting, delayed reports, partial participation and the complete proposed dashboard."] },
  { ...scope, steps: [], assets: [], id: "questions", title: "Questions", seconds: 15, visual: "transition", sources: ["Canva 38"], evidence: "concept", content: ["Secure Digital Twin for Vehicle-to-Infrastructure Communication and AI-Based Accident Detection"] },
];
