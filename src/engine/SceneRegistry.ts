import { introductionScenes } from '../sections/introduction/scenes';
import { cameraScenes } from '../sections/camera/scenes';
import { consensusScenes } from '../sections/consensus/scenes';
import { protocolScenes } from '../sections/protocols/scenes';
import { simulationScenes } from '../sections/simulation/scenes';
import { dashboardScenes } from '../sections/dashboard-triggering/scenes';
import { cameraEvaluationScenes } from '../sections/evaluation-camera/scenes';
import { networkEvaluationScenes } from '../sections/evaluation-network/scenes';
import { omarEvaluationScenes } from '../sections/evaluation-omar/scenes';
import { hardwareScenes } from '../sections/hardware/scenes';
import { futureScenes } from '../sections/future-work/scenes';
import type { Scene, Section } from './SceneContract';


export const scenes: Scene[] = [
  ...introductionScenes, ...cameraScenes, ...consensusScenes, ...protocolScenes,
  ...simulationScenes, ...dashboardScenes, ...cameraEvaluationScenes,
  ...networkEvaluationScenes, ...omarEvaluationScenes, ...hardwareScenes, ...futureScenes,
];

export function validateRegistry(registry: Scene[], schedule: Section[], assetExists: (path: string) => boolean) {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const scene of registry) {
    if (seen.has(scene.id)) errors.push('Duplicate scene: ' + scene.id);
    seen.add(scene.id);
    const section = schedule.find(({ id }) => id === scene.section);
    if (!section || !Object.hasOwn(section.speakers, scene.owner)) errors.push('Invalid section or owner: ' + scene.id);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(scene.id) || !scene.title.trim()
      || !scene.sources.length || !scene.content.length || [...scene.sources, ...scene.content, ...scene.steps].some((line) => !line.trim())
      || (scene.visual === 'flow' && scene.diagram?.length !== scene.steps.length + 1)
      || (scene.evidence === 'pending' && !scene.placeholder) || (scene.visual === 'video' && scene.assets.length !== 1)) {
      errors.push('Incomplete scene: ' + scene.id);
    }
    if (!Number.isInteger(scene.seconds) || scene.seconds <= 0) errors.push('Invalid duration: ' + scene.id);
    for (const asset of scene.assets) {
      if (!/^(branding|fonts|images|data|demos|evidence)\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(asset.path)
        || (asset.path.startsWith('evidence/') !== (asset.status === 'local'))
        || asset.path.split('/').some((part) => part === '..' || !part)) errors.push('Invalid asset path: ' + asset.path);
      else if (asset.status === 'required' && !assetExists(asset.path)) errors.push('Missing asset: ' + asset.path);
    }
  }
  for (const section of schedule) {
    const sceneGroup = registry.filter((scene) => scene.section === section.id);
    if (sceneGroup.reduce((sum, scene) => sum + scene.seconds, 0) !== section.seconds) errors.push('Section timing: ' + section.id);
    for (const [speaker, seconds] of Object.entries(section.speakers)) {
      if (sceneGroup.filter((scene) => scene.owner === speaker).reduce((sum, scene) => sum + scene.seconds, 0) !== seconds) {
        errors.push('Speaker timing: ' + section.id + ' / ' + speaker);
      }
    }
  }
  if (schedule.reduce((sum, section) => sum + section.seconds, 0) !== 2160) errors.push('Total timing must be 36 minutes');
  return errors;
}
