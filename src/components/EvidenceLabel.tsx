import type { Evidence } from '../engine/SceneContract';

const labels = { concept: 'Concept', illustrative: 'Illustrative', measured: 'Measured results', published: 'Published data', pending: 'Pending asset' };
export function EvidenceLabel({ evidence }: { evidence: Evidence }) {
  return <span className={'evidence evidence--' + evidence}>{labels[evidence]}</span>;
}
