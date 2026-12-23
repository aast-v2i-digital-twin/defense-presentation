// Continuous choreography timeline for Abdallah's V1 authentication film.
// Total native animation duration: 20.5 seconds, structured into 8 beats across
// 3 presenter-aligned chapters (steps 0, 1, 2) before step 3's OMNeT++ recording.

export type FilmBeatId =
  | 'campus-intro'
  | 'traffic-flow'
  | 'rsu-deploy'
  | 'vehicle-focus'
  | 'packet-assemble'
  | 'packet-flight'
  | 'rsu-checks'
  | 'verdict';

export interface FilmBeat {
  id: FilmBeatId;
  chapter: 0 | 1 | 2;
  start: number;
  end: number;
  label: string;
  caption: string;
}

export interface CameraKeyframe {
  scale: number;
  /** World-space focal point to keep centered in the 1200x520 viewport */
  focusX: number;
  focusY: number;
}

export const FILM_DURATION = 20.5;
export const FILM_HOLD_SECONDS = 2.2;
export const FILM_LOOP_DURATION = FILM_DURATION + FILM_HOLD_SECONDS;

export const FILM_BEATS: FilmBeat[] = [
  {
    id: 'campus-intro',
    chapter: 0,
    start: 0.0,
    end: 2.2,
    label: 'AAST Sheraton',
    caption: 'Real AAST Sheraton campus road network modeled from OpenStreetMap.',
  },
  {
    id: 'traffic-flow',
    chapter: 0,
    start: 2.2,
    end: 4.2,
    label: 'Vehicle traffic',
    caption: 'SUMO generates vehicle movement across the surrounding Sheraton grid.',
  },
  {
    id: 'rsu-deploy',
    chapter: 0,
    start: 4.2,
    end: 6.4,
    label: 'Roadside unit',
    caption: 'One RSU covers roughly 300 m, receiving 10 signed messages per vehicle per second.',
  },
  {
    id: 'vehicle-focus',
    chapter: 1,
    start: 6.4,
    end: 8.2,
    label: 'Focus vehicle',
    caption: 'Focus on a single vehicle preparing an authenticated V1 position report.',
  },
  {
    id: 'packet-assemble',
    chapter: 1,
    start: 8.2,
    end: 11.4,
    label: 'V1 message',
    caption: 'V1 carries vehicle data, a trusted authority credential, and a vehicle signature.',
  },
  {
    id: 'packet-flight',
    chapter: 1,
    start: 11.4,
    end: 13.6,
    label: 'Transmission',
    caption: 'The signed packet travels over simulated IEEE 802.11p toward the roadside unit.',
  },
  {
    id: 'rsu-checks',
    chapter: 2,
    start: 13.6,
    end: 16.4,
    label: 'Two RSU checks',
    caption: 'The RSU queues verification: check 1 validates the credential; check 2 validates the signature.',
  },
  {
    id: 'verdict',
    chapter: 2,
    start: 16.4,
    end: FILM_DURATION,
    label: 'Accept / reject',
    caption: 'Valid reports are accepted into the twin; tampered or forged signatures are rejected.',
  },
];

export const CHAPTER_RANGES: Record<0 | 1 | 2, { start: number; reducedTime: number; label: string }> = {
  0: { start: 0.0, reducedTime: 5.4, label: 'Map & RSU' },
  1: { start: 6.4, reducedTime: 11.8, label: 'V1 packet' },
  2: { start: 13.6, reducedTime: 17.6, label: 'RSU checks' },
};

export function getBeatAt(time: number): FilmBeat {
  const clamped = Math.max(0, Math.min(FILM_DURATION - 0.001, time));
  return FILM_BEATS.find((beat) => clamped >= beat.start && clamped < beat.end) ?? FILM_BEATS[FILM_BEATS.length - 1];
}

export function getCameraForBeat(beatId: FilmBeatId): CameraKeyframe {
  switch (beatId) {
    case 'campus-intro':
      return { scale: 2.15, focusX: 512, focusY: 220 };
    case 'traffic-flow':
      return { scale: 1.24, focusX: 585, focusY: 244 };
    case 'rsu-deploy':
      return { scale: 1.16, focusX: 598, focusY: 252 };
    case 'vehicle-focus':
      return { scale: 1.78, focusX: 552, focusY: 252 };
    case 'packet-assemble':
      return { scale: 1.6, focusX: 662, focusY: 244 };
    case 'packet-flight':
      return { scale: 1.5, focusX: 598, focusY: 248 };
    case 'rsu-checks':
      return { scale: 1.56, focusX: 706, focusY: 238 };
    case 'verdict':
      return { scale: 1.46, focusX: 690, focusY: 232 };
  }
}

/** Convert world focal point & scale into SVG transform translate/scale for a 1200x520 viewport. */
export function cameraTransform(frame: CameraKeyframe): { x: number; y: number; scale: number } {
  const cx = 600;
  const cy = 260;
  return {
    x: cx - frame.focusX * frame.scale,
    y: cy - frame.focusY * frame.scale,
    scale: frame.scale,
  };
}
