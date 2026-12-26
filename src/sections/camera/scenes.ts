import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'introduction', owner: 'Morsy', topic: 'AI Camera Model' };
export const cameraScenes: Scene[] = [
  { ...scope, steps: [], assets: [], id: "camera-intro", title: "AI Camera Model", seconds: 5, visual: "intro-film", sources: ["Canva 10"], evidence: "concept", content: ["How the camera recognises an accident."], provisional: true },
  { ...scope, steps: [], assets: [], id: "camera-review", title: "Two frames, one observation", seconds: 20, visual: "camera-model", sources: ["Canva 10"], evidence: "concept", content: ["The camera keeps the current frame and the frame 0.2 s earlier, so the model can see what changed. The proposed workflow uses YOLOv8n to localize vehicles."], provisional: true },
  { ...scope, steps: [], assets: [], id: "camera-score", title: "Two frames become one score", seconds: 20, visual: "camera-model", sources: ["Canva 10"], evidence: "concept", content: ["The two frames form six channels at 160 × 160. MobileNetV2 width 0.35 produces a sigmoid score from 0 to 1. The TensorFlow Lite export is 558 KB."], provisional: true },
  { ...scope, steps: [], assets: [], id: "camera-alert", title: "When does it raise an alert?", seconds: 20, visual: "camera-model", sources: ["Canva 10"], evidence: "illustrative", content: ["A 0.77 threshold in five of eight frames produces an alert and a 15 s cooldown. The scores shown are illustrative."], provisional: true },
  { ...scope, steps: [], assets: [{ path: "demos/camera-demo.mp4", status: "pending" }], id: "camera-demo", title: "Demo: the camera model running", seconds: 40, visual: "video", sources: ["Camera demo recording, 4th training", "Dash Cam Owners Australia"], evidence: "pending", content: ["The camera model runs on a dashcam clip of a crash. The score rises to 0.55 near the contact and stays below the 0.77 alert level."], placeholder: true },
];
