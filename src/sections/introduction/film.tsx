import { useEffect, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import '../camera/camera.css';
import './intro.css';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;

/** Progress of a beat: finished once its phase has passed, eased while its phase plays, empty before it. */
export type Beat = (step: number, from: number, length: number) => number;
export interface Frame { t: number; step: number; beat: Beat }

/* Plays every phase in order without a key press, then holds the last picture. */
export function usePhases(durations: number[], hold: number, speed = 1) {
  const reduced = Boolean(useReducedMotion());
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing || reduced) return;
    let request = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const dt = last === null ? 0 : Math.min(0.08, (now - last) / 1000);
      last = now;
      setTime((t) => t + dt * speed);
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, reduced, speed]);

  let index = 0;
  let t = time;
  while (index < durations.length - 1 && (reduced || t >= durations[index] + hold)) t -= durations[index++] + hold;
  return {
    index, time, t: reduced ? durations[index] : Math.min(t, durations[index]),
    controls: <div className="cam-controls">
      <button type="button" onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>
      <button type="button" onClick={() => { setTime(0); setPlaying(true); }}>Replay</button>
    </div>,
  };
}

export function Film({ durations, hold = 1, speed, label, captions, backdrop, children }: {
  durations: number[]; hold?: number; speed?: number; label: string; captions: string[];
  backdrop?: (frame: Frame) => ReactNode; children: (frame: Frame) => ReactNode;
}) {
  const { index, time, t, controls } = usePhases(durations, hold, speed);
  const beat: Beat = (at, from, length) => {
    if (index !== at) return index > at ? 1 : 0;
    const u = clamp((t - from) / length);
    return u * u * (3 - 2 * u);
  };
  const frame = { t: time, step: index, beat };
  return <div className="cam-film intro-film">
    <div className="cam-stage">
      {backdrop?.(frame)}
      <svg viewBox="0 0 1600 600" role="img" aria-label={label}>{children(frame)}</svg>
    </div>
    {controls}
    <p className="cam-caption">{captions[index]}</p>
  </div>;
}
