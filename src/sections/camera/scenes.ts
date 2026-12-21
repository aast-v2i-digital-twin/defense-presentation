import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'introduction', owner: 'Morsy' };
export const cameraScenes: Scene[] = [
  { ...scope, steps: [], assets: [], id: "camera-handover", title: "AI Cameras", seconds: 10, visual: "transition", sources: ["Canva 03, 10"], evidence: "concept", content: ["Two frames show what has changed in front of the vehicle."], provisional: true },
  { ...scope, steps: ["Compare with the earlier frame","Apply the five-of-eight alert rule"], assets: [], id: "camera-review", title: "Two frames, one observation", seconds: 135, visual: "camera-model", sources: ["Canva 10"], evidence: "concept", content: ["Current frame and frame −0.2 s form six channels at 160 × 160. MobileNetV2 width 0.35 produces a sigmoid score. The TensorFlow Lite export is 558 KB.","A 0.77 threshold in five of eight frames produces an alert and a 15 s cooldown. The proposed workflow uses YOLOv8n to localize vehicles."], provisional: true },
];
