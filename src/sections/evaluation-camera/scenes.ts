import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'evaluation', owner: 'Morsy' };
export const cameraEvaluationScenes: Scene[] = [
  { ...scope, steps: [], assets: [], id: "camera-evaluation", title: "Camera performance at 0.77", seconds: 50, visual: "camera-metrics", sources: ["Canva 26"], evidence: "measured", content: ["5,107 test samples. AUC improved from 0.733 with one frame to 0.782 with two. Recall was 21.3%."], provisional: true },
  { ...scope, steps: [], assets: [{"path":"evidence/camera-clips.png","status":"local"}], id: "camera-clips", title: "What the clips reveal", seconds: 35, visual: "camera-clips", sources: ["Canva 27"], evidence: "measured", content: ["Highest scores in the three source clips were 0.55, 0.44 and 0.15. None reached 0.77. The limitations include crashes outside the camera vehicle’s direct involvement."], provisional: true },
  { ...scope, steps: [], assets: [], id: "camera-data-limits", title: "Data and limitations", seconds: 35, visual: "camera-data", sources: ["Canva 26, 27, 36"], evidence: "measured", content: ["The camera uses two public dashcam datasets, CCD and Nexar, without project camera footage. Results come from 5,107 test samples.","Limitations: recall 21.3%. None of the three source clips reached 0.77. Crashes outside the camera vehicle’s direct involvement remain a limitation. Raspberry Pi 3 runtime was not measured."], provisional: true },
];
