import { useCallback, useEffect, useState } from 'react';
import { scenes } from './SceneRegistry';
import { fromHash, move, type Direction } from './Navigation';
import { usePresentationSync } from './PresentationSync';
import { useKeyboardNavigation } from './KeyboardNavigation';
import { initialClock, toggleClock } from './Timing';
import { ProjectorMode } from '../modes/ProjectorMode';
import { PresenterMode } from '../modes/PresenterMode';

function readRoute() {
  const [mode, ...parts] = location.hash.slice(1).split('/');
  return { mode: mode === 'presenter' ? 'presenter' : 'projector', fragment: parts.join('/') } as const;
}

export function PresentationController() {
  const [mode, setMode] = useState(readRoute().mode);
  const { state, update } = usePresentationSync(fromHash(scenes, readRoute().fragment));
  const scene = scenes[state.position.index];
  const step = state.position.step;

  useEffect(() => {
    function routeChange() {
      const route = readRoute();
      setMode(route.mode);
      update(() => ({ position: fromHash(scenes, route.fragment) }));
    }
    window.addEventListener('hashchange', routeChange);
    return () => window.removeEventListener('hashchange', routeChange);
  }, [update]);

  useEffect(() => {
    history.replaceState(null, '', `#${mode}/${scene.id}/${step}`);
  }, [mode, scene.id, step]);

  const navigate = useCallback((direction: Direction, entireScene = false) => update((current) => {
    const position = move(scenes, current.position, direction, entireScene);
    return position === current.position ? {} : { position };
  }), [update]);
  const toggleBlack = useCallback(() => update((current) => ({ black: !current.black })), [update]);
  const replay = useCallback(() => update((current) => ({ replayNonce: (current.replayNonce ?? 0) + 1 })), [update]);
  const fullscreen = useCallback(() => {
    if (mode !== 'projector') return;
    const operation = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    void operation?.catch(() => undefined);
  }, [mode]);

  useKeyboardNavigation(navigate, fullscreen, toggleBlack);
  return mode === 'presenter'
    ? <PresenterMode position={state.position} clock={state.clock} black={state.black} replayNonce={state.replayNonce}
        navigate={navigate}
        jump={(index) => update(() => ({ position: { index, step: 0 } }))}
        replay={replay}
        toggleTimer={() => update((current, now) => ({ clock: toggleClock(current.clock, now) }))}
        resetTimer={() => update(() => ({ clock: initialClock }))} toggleBlack={toggleBlack} />
    : <ProjectorMode scene={scene} step={step} black={state.black} replayNonce={state.replayNonce} />;
}
