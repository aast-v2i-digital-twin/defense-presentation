import type { Scene } from '../../engine/SceneContract';
export const cameraScenes: Scene[] = [
  { id: 'camera-handover', section: 'introduction', owner: 'Morsy', title: 'AI Cameras', seconds: 10, sources: ['Content lock · Introduction'], content: ['Camera observations help explain why vehicle reports can differ.'], steps: [], assets: [], evidence: 'concept', visual: 'transition' },
  { id: 'camera-review', section: 'introduction', owner: 'Morsy', title: 'Camera review', seconds: 135, sources: ['Content lock · Introduction'], content: ['Camera evidence will be presented here.'], steps: [], assets: [], evidence: 'pending', visual: 'text', placeholder: true },
];
