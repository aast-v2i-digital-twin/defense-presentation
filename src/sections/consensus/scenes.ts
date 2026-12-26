import type { Scene } from '../../engine/SceneContract';

const scope = { section: 'consensus', owner: 'Ehab', assets: [] };
export const consensusScenes: Scene[] = [
  {
    ...scope, id: 'consensus-start', title: 'Raft-inspired Consensus',
    seconds: 15, visual: 'transition', steps: [], sources: ['Canva 11'], evidence: 'concept',
    content: ['What happens when cameras disagree?', 'The roadside unit (RSU) leads a vote among nearby vehicles.'],
  },
  {
    ...scope, id: 'roadside-check', title: 'How the RSU decides',
    seconds: 135, visual: 'votes', sources: ['Canva 12–13'], evidence: 'illustrative',
    steps: ['Collect camera reports', 'Check distance and time', 'One vote per vehicle', 'Check the majority'],
    content: ['A verified alert starts collection. Position, angle, distance and occlusion affect camera scores.',
      'Keep one timely, nearby report per vehicle with visual evidence. Count yes/no votes only with sufficient reports.'],
  },
  {
    ...scope, id: 'roadside-decision', title: 'Three possible outcomes',
    seconds: 90, visual: 'text', steps: [], sources: ['Canva 13'], evidence: 'concept',
    content: [
      'Confirmed', 'Enough reports and a Yes majority.',
      'Not confirmed', 'Enough reports and a No majority.',
      'Unresolved', 'Too few eligible reports or no majority.',
      'The RSU returns the decision, vote counts, average score and supporting evidence.',
      'Neither “Not confirmed” nor “Unresolved” rules out a crash.',
      'A verified message can still contain a mistaken observation.',
    ],
  },
];
