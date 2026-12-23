import type { Scene } from '../../engine/SceneContract';
const common = { section: 'evaluation', owner: 'Omar', sources: ['Content lock · Omar B'], steps: [], assets: [] };
export const omarEvaluationScenes: Scene[] = [
  { ...common, id: 'forecast-results', title: 'Spatial inputs improve the forecast', seconds: 55, content: ['Lower mean absolute error (MAE) is better.', 'The experiment uses simulated data on one map. Real-world generalization remains future work.'], evidence: 'measured', visual: 'forecast-results' },
  { ...common, id: 'imu-results', title: 'Higher recall, lower precision', seconds: 55, content: ['V2 detects more crash clips, with higher normal activation and lower precision.', 'V2 was evaluated retrospectively on a previously accessed test benchmark. A fresh independent test and physical hardware validation are pending.'], evidence: 'measured', visual: 'imu-results' },
  { ...common, id: 'omar-handover', title: 'From experiments to hardware', seconds: 10, content: ['The forecasting experiment demonstrates predictive potential in simulation. The IMU detector identifies candidate events for further review.', 'Mahmoud continues with the vehicle-unit enclosure concept.'], evidence: 'measured', visual: 'transition' },
];
