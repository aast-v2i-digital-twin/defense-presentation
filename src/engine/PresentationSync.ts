import { useCallback, useEffect, useRef, useState } from 'react';
import { scenes } from './SceneRegistry';
import { beginSection, beginSpeaker, initialClock, type ClockState } from './Timing';
import type { Position } from './Navigation';

interface Snapshot {
  position: Position;
  clock: ClockState;
  black: boolean;
  replayNonce: number;
  revision: number;
  author: string;
}
type SyncMessage = { type: 'request' } | { type: 'snapshot'; state: Snapshot };

export function usePresentationSync(position: Position) {
  const [state, setState] = useState<Snapshot>(() => ({
    position, clock: initialClock, black: false, replayNonce: 0, revision: 0, author: '',
  }));
  const [author] = useState(() => crypto.randomUUID());
  const latest = useRef(state);
  const channel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const connection = new BroadcastChannel('aast-v2i-defense-v1');
    channel.current = connection;
    connection.onmessage = ({ data }: MessageEvent<SyncMessage>) => {
      if (data?.type === 'request') {
        if (latest.current.revision) connection.postMessage({ type: 'snapshot', state: latest.current });
        return;
      }
      if (data?.type !== 'snapshot') return;
      const remote = data.state;
      const scene = scenes[remote?.position?.index];
      if (!scene || !Number.isInteger(remote.position.step) || remote.position.step < 0 || remote.position.step > scene.steps.length) return;
      const local = latest.current;
      if (remote.revision < local.revision || (remote.revision === local.revision && remote.author <= local.author)) return;
      latest.current = remote;
      setState(remote);
    };
    connection.postMessage({ type: 'request' });
    return () => { channel.current = null; connection.close(); };
  }, []);

  const update = useCallback((change: (current: Snapshot, now: number) => Partial<Snapshot>) => {
    const current = latest.current;
    const now = Date.now();
    const patch = change(current, now);
    if (!Object.keys(patch).length) return;
    const next = { ...current, ...patch, revision: Math.max(now, current.revision + 1), author };
    const prevScene = scenes[current.position.index];
    const nextScene = scenes[next.position.index];
    if (nextScene.section !== prevScene.section) {
      next.clock = beginSection(next.clock, now);
    } else if (nextScene.owner !== prevScene.owner) {
      next.clock = beginSpeaker(next.clock, now);
    }
    latest.current = next;
    setState(next);
    channel.current?.postMessage({ type: 'snapshot', state: next });
  }, [author]);
  return { state, update };
}
