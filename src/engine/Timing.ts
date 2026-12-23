export interface ClockState {
  overallMs: number;
  sectionMs: number;
  speakerMs?: number;
  runningSince: number | null;
}

export const initialClock: ClockState = { overallMs: 0, sectionMs: 0, speakerMs: 0, runningSince: null };

export function readClock(clock: ClockState, now: number) {
  const elapsed = clock.runningSince === null ? 0 : Math.max(0, now - clock.runningSince);
  return { overallMs: clock.overallMs + elapsed, sectionMs: clock.sectionMs + elapsed };
}

export function readSpeakerMs(clock: ClockState, now: number) {
  const elapsed = clock.runningSince === null ? 0 : Math.max(0, now - clock.runningSince);
  return (clock.speakerMs ?? 0) + elapsed;
}

export function toggleClock(clock: ClockState, now: number): ClockState {
  return {
    ...readClock(clock, now),
    speakerMs: readSpeakerMs(clock, now),
    runningSince: clock.runningSince === null ? now : null,
  };
}

export function beginSection(clock: ClockState, now: number): ClockState {
  return {
    overallMs: readClock(clock, now).overallMs,
    sectionMs: 0,
    speakerMs: 0,
    runningSince: clock.runningSince === null ? null : now,
  };
}

export function beginSpeaker(clock: ClockState, now: number): ClockState {
  const current = readClock(clock, now);
  return {
    overallMs: current.overallMs,
    sectionMs: current.sectionMs,
    speakerMs: 0,
    runningSince: clock.runningSince === null ? null : now,
  };
}

export function formatTime(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}
