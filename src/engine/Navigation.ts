import type { Scene } from './SceneContract';

export interface Position { index: number; step: number }
export type Direction = 1 | -1;

export function move(registry: Scene[], position: Position, direction: Direction, entireScene = false): Position {
  const { index, step } = position;
  const lastStep = registry[index].steps.length;
  if (!entireScene && direction === 1 && step < lastStep) return { index, step: step + 1 };
  if (!entireScene && direction === -1 && step > 0) return { index, step: step - 1 };
  const next = index + direction;
  if (next < 0 || next >= registry.length) return position;
  return { index: next, step: direction === -1 && !entireScene ? registry[next].steps.length : 0 };
}

export function fromHash(registry: Scene[], fragment: string): Position {
  const [id, stepText] = fragment.split('/');
  const index = Math.max(0, registry.findIndex((scene) => scene.id === id));
  const step = Number(stepText);
  return { index, step: Number.isInteger(step) ? Math.max(0, Math.min(registry[index].steps.length, step)) : 0 };
}
