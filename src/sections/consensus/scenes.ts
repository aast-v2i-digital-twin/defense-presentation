import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'consensus', owner: 'Ehab' };
export const consensusScenes: Scene[] = [
  { ...scope, steps: [], assets: [], id: "consensus-start", title: "Raft-inspired Consensus", seconds: 15, visual: "transition", sources: ["Canva 11"], evidence: "concept", content: ["The RSU leads a Raft-inspired decision process adapted for nearby vehicle observations."] },
  { ...scope, steps: ["Inspect the camera viewpoints","Collect eligible reports","Convert eligible reports into yes/no votes"], assets: [], id: "roadside-check", title: "One road, different views", seconds: 135, visual: "votes", sources: ["Canva 12–13"], evidence: "illustrative", content: ["A verified alert starts collection. Angle, camera position, distance and occlusion change the observations.","The RSU keeps one nearby, timely report per vehicle with supporting visual evidence."] },
  { ...scope, steps: [], assets: [], id: "roadside-decision", title: "What the roadside unit returns", seconds: 90, visual: "text", sources: ["Canva 13"], evidence: "concept", content: ["The RSU uses a majority only when sufficient reports exist. It returns confirmed, not confirmed or unresolved, with vote counts, average score and evidence.","Not confirmed and unresolved leave open the possibility of an accident. A verified message establishes message checks, while the physical observation still needs evidence."] },
];
