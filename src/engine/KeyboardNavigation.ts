import { useEffect } from 'react';
import type { Direction } from './Navigation';

export function useKeyboardNavigation(move: (direction: Direction, scene?: boolean) => void, fullscreen: () => void, black: () => void) {
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (event.target instanceof HTMLElement && event.target.closest('button,input,textarea,select,a,video,[contenteditable]')) return;
      switch (event.key.toLowerCase()) {
        case 'arrowright': case 'arrowdown': case ' ': move(1); break;
        case 'arrowleft': case 'arrowup': move(-1); break;
        case 'pagedown': move(1, true); break;
        case 'pageup': move(-1, true); break;
        case 'f': fullscreen(); break;
        case 'b': black(); break;
        default: return;
      }
      event.preventDefault();
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [move, fullscreen, black]);
}
