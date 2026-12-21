import type { Section } from './SceneContract';

export const sections: Section[] = [
  { id: 'introduction', title: 'Introduction and AI Cameras', seconds: 360, speakers: { Morsy: 360 } },
  { id: 'consensus', title: 'Raft-inspired Consensus', seconds: 240, speakers: { Ehab: 240 } },
  { id: 'protocols', title: 'Communication Protocols', seconds: 240, speakers: { Mark: 240 } },
  { id: 'simulation', title: 'Simulation', seconds: 300, speakers: { Abdallah: 300 } },
  { id: 'dashboard', title: 'AI Dashboard and Triggering', seconds: 240, speakers: { Omar: 240 } },
  { id: 'evaluation', title: 'Performance Evaluation', seconds: 360, speakers: { Morsy: 120, Abdallah: 120, Omar: 120 } },
  { id: 'hardware', title: 'Hardware', seconds: 300, speakers: { Mahmoud: 300 } },
  { id: 'future-work', title: 'Future Work and Conclusion', seconds: 120, speakers: { Mahmoud: 120 } },
];
