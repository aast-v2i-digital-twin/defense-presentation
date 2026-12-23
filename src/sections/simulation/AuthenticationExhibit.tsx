import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaEase } from '../../components/cinematicMotion';
import { LocalVideo } from '../../components/LocalVideo';
import {
  AAST_CAMPUS_POLYGON,
  AAST_CENTER,
  CITY_BLOCKS,
  MAP_VIEWBOX,
  RSU_POS,
  RSU_RANGE_RADIUS,
  SHERATON_ROADS,
  VEHICLE_TRACKS,
  sampleTrack,
} from './sheratonMapData';
import {
  CHAPTER_RANGES,
  FILM_BEATS,
  FILM_DURATION,
  FILM_LOOP_DURATION,
  cameraTransform,
  getBeatAt,
  getCameraForBeat,
} from './v1Timeline';
import './authentication.css';

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `0:${String(s).padStart(2, '0')}`;
}

const CHAPTER_WINDOWS: Array<{ chapter: 0 | 1 | 2; start: number; end: number; label: string }> = [
  { chapter: 0, start: 0, end: 6.4, label: 'Map & RSU' },
  { chapter: 1, start: 6.4, end: 13.6, label: 'V1 packet' },
  { chapter: 2, start: 13.6, end: FILM_DURATION, label: 'RSU checks' },
];

export function AuthenticationExhibit({ step, audience, preview }: { step: number; audience: boolean; preview: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const clampedChapter = (Math.min(2, Math.max(0, step)) as 0 | 1 | 2);

  // Manual scenario lock: null during unguided auto-play (which shows valid then invalid in Beat 8),
  // or 'valid' / 'invalid' once the presenter or audience explicitly selects a scenario.
  const [lockedScenario, setLockedScenario] = useState<'valid' | 'invalid' | null>(step === 2 ? 'valid' : null);
  const [time, setTime] = useState<number>(() =>
    reduced || preview ? CHAPTER_RANGES[clampedChapter].reducedTime : CHAPTER_RANGES[clampedChapter].start,
  );
  const [playing, setPlaying] = useState<boolean>(() => !reduced && !preview && step < 3);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  // Sync timeline when the presenter advances or reverses steps
  useEffect(() => {
    if (step >= 3) {
      setPlaying(false);
      return;
    }
    const ch = Math.min(2, Math.max(0, step)) as 0 | 1 | 2;
    if (ch === 2) {
      setLockedScenario((current) => current ?? 'valid');
    } else {
      setLockedScenario(null);
    }
    if (reduced || preview) {
      setTime(CHAPTER_RANGES[ch].reducedTime);
      setPlaying(false);
    } else {
      setTime(CHAPTER_RANGES[ch].start);
      setPlaying(true);
    }
  }, [step, reduced, preview]);

  // Continuous choreography clock: plays smoothly, holds briefly at the end, then loops automatically
  useEffect(() => {
    if (!playing || reduced || preview || step >= 3) {
      lastFrameRef.current = null;
      return;
    }
    const loopStart = step === 0 ? 0 : CHAPTER_RANGES[clampedChapter].start;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = Math.min(0.08, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      setTime((prev) => {
        const next = prev + dt;
        if (next >= FILM_LOOP_DURATION) {
          return loopStart;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
    };
  }, [playing, reduced, preview, step, clampedChapter]);

  // Clamp visual clock during the end-of-film hold before automatic replay
  const displayTime = Math.min(time, FILM_DURATION);

  // Active beat & scenario resolution (computed before early return to obey React Rules of Hooks)
  const beat = getBeatAt(displayTime);
  const beatIndex = FILM_BEATS.findIndex((b) => b.id === beat.id) + 1;
  const effectiveScenario: 'valid' | 'invalid' =
    lockedScenario ?? (displayTime >= 18.4 ? 'invalid' : 'valid');

  // Camera framing
  const camera = useMemo(() => {
    const frame = getCameraForBeat(beat.id);
    return cameraTransform(frame);
  }, [beat.id]);

  // Vehicle positions at current timeline clock
  const vehicles = useMemo(
    () =>
      VEHICLE_TRACKS.map((track) => {
        const travelT = track.phase + (displayTime / FILM_DURATION) * track.speed;
        const pos = sampleTrack(track.waypoints, travelT);
        const distToRsu = Math.hypot(pos.x - RSU_POS.x, pos.y - RSU_POS.y);
        return { ...track, ...pos, inRange: distToRsu <= RSU_RANGE_RADIUS };
      }),
    [displayTime],
  );

  // Step 3: Transition into the authentic OMNeT++ recording starting at 15.5s
  if (step === 3) {
    return (
      <div className="v1-recording-stage">
        <div className="v1-recording-header">
          <p className="exhibit-note">Original OMNeT++ recording · authentic simulation playback at 2×</p>
          <span className="v1-mode-tag">Source cut · 15.5 s – 30.0 s</span>
        </div>
        <LocalVideo path="evidence/v1-recording.mp4" startAt={15.5} audience={audience} preview={preview} />
      </div>
    );
  }

  const heroVehicle = vehicles.find((v) => v.role === 'hero') ?? vehicles[0];
  const forgedVehicle = vehicles.find((v) => v.role === 'forged') ?? vehicles[1];
  const activeSender = effectiveScenario === 'invalid' && displayTime >= 13.6 ? forgedVehicle : heroVehicle;

  // Derived animation progress values for each beat (clamped during end-of-film hold)
  const mapReveal = easeOutCubic((displayTime - 0.1) / 1.8);
  const trafficOpacity = clamp01((displayTime - 2.0) / 0.9);
  const rsuProgress = easeOutCubic((displayTime - 4.2) / 1.2);
  const showRsu = displayTime >= 4.2;
  const focusDimming = displayTime >= 6.4 && displayTime < 13.6;

  // V1 Packet assembly stages (Beats 4-6: 8.2s -> 11.4s)
  const showPacketAssembly = displayTime >= 7.8 && displayTime < 13.6;
  const part1Progress = easeOutCubic((displayTime - 8.2) / 0.75);
  const part2Progress = easeOutCubic((displayTime - 9.2) / 0.75);
  const part3Progress = easeOutCubic((displayTime - 10.2) / 0.75);

  // Packet flight along curved wireless arc (Beat 6: 11.4s -> 13.5s, plus quick pulse in Beat 7)
  const flightT =
    displayTime >= 11.4 && displayTime <= 13.6
      ? easeOutCubic((displayTime - 11.4) / 1.9)
      : displayTime >= 13.6 && displayTime <= 14.3
        ? easeOutCubic((displayTime - 13.6) / 0.65)
        : -1;

  const arcStart = activeSender;
  const arcControl = {
    x: (arcStart.x + RSU_POS.x) / 2,
    y: Math.min(arcStart.y, RSU_POS.y) - 62,
  };
  const packetPos =
    flightT >= 0
      ? {
          x: (1 - flightT) ** 2 * arcStart.x + 2 * (1 - flightT) * flightT * arcControl.x + flightT ** 2 * RSU_POS.x,
          y: (1 - flightT) ** 2 * arcStart.y + 2 * (1 - flightT) * flightT * arcControl.y + flightT ** 2 * RSU_POS.y,
        }
      : null;

  // RSU dual verification checks (Beats 7-8: 13.6s -> 20.5s)
  const showVerification = displayTime >= 13.6;
  const check1Progress = clamp01((displayTime - 14.1) / 0.95);
  const check2Progress = clamp01((displayTime - 15.2) / 0.95);
  const check1Done = check1Progress >= 0.98 || reduced;
  const check2Done = check2Progress >= 0.98 || reduced;
  const verdictReady = displayTime >= 16.2 || reduced || lockedScenario !== null;
  const isRejected = effectiveScenario === 'invalid';

  const statusText = showVerification && verdictReady
    ? isRejected
      ? 'Report rejected'
      : 'Report accepted'
    : beat.label;

  const captionText =
    showVerification && verdictReady
      ? isRejected
        ? 'Check 2 failed — tampered signature detected. RSU rejects the forged report.'
        : 'Both checks passed — authority credential and vehicle signature verified. Report accepted.'
      : beat.caption;

  function selectScenario(next: 'valid' | 'invalid') {
    setLockedScenario(next);
    if (reduced) {
      setTime(17.6);
      setPlaying(false);
    } else {
      // Jump to verification arrival so the user immediately sees the packet & dual check execute
      setTime(14.0);
      setPlaying(true);
    }
  }

  function jumpToChapter(chapter: 0 | 1 | 2) {
    if (chapter === 2) {
      setLockedScenario((cur) => cur ?? 'valid');
    } else {
      setLockedScenario(null);
    }
    if (reduced) {
      setTime(CHAPTER_RANGES[chapter].reducedTime);
      setPlaying(false);
    } else {
      setTime(CHAPTER_RANGES[chapter].start);
      setPlaying(true);
    }
  }

  function togglePlay() {
    if (reduced) return;
    if (time >= FILM_DURATION - 0.05) {
      setLockedScenario(null);
      setTime(0);
      setPlaying(true);
    } else {
      setPlaying((prev) => !prev);
    }
  }

  function replayFilm() {
    setLockedScenario(null);
    if (reduced) {
      setTime(CHAPTER_RANGES[clampedChapter].reducedTime);
      setPlaying(false);
    } else {
      setTime(0);
      setPlaying(true);
    }
  }

  // Diegetic overlay anchor positions in SVG world coordinates
  const packetCardPos = { x: 678, y: 146 };
  const verifyCardPos = { x: 718, y: 140 };

  return (
    <div className="v1-film">
      <div className="v1-stage">
        {/* Top subtle beat HUD */}
        <div className="v1-hud-top">
          <div className="v1-beat-pill">
            <span className="v1-beat-index">0{beatIndex}</span>
            <span>{beat.label}</span>
          </div>
          <span className="v1-mode-tag">
            {audience ? 'Interactive exhibit · AAST Sheraton' : 'AAST Sheraton · IEEE 802.11p · 10 msg/s'}
          </span>
        </div>

        {/* Full-canvas widescreen cartographic & cryptographic film */}
        <svg
          className="v1-canvas"
          viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Animated V1 vehicle-to-infrastructure authentication sequence on the AAST Sheraton road network"
        >
          <defs>
            <radialGradient id="v1-rsu-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D4AF5A" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#D4AF5A" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#D4AF5A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="v1-reject-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF7988" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FF7988" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="v1-accept-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7DE0A8" stopOpacity="0.44" />
              <stop offset="100%" stopColor="#7DE0A8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="v1-campus-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D3A6B" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#12264B" stopOpacity="0.86" />
            </linearGradient>
            <pattern id="v1-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1A3256" strokeWidth="0.6" strokeOpacity="0.35" />
            </pattern>
            <filter id="v1-glow-cyan" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle ambient cartographic grid */}
          <rect width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill="url(#v1-grid)" />

          {/* Dynamic Virtual Camera Layer */}
          <motion.g
            animate={{ x: camera.x, y: camera.y, scale: camera.scale }}
            transition={reduced ? { duration: 0 } : { duration: 0.9, ease: cinemaEase }}
            style={{ originX: 0, originY: 0 }}
          >
            {/* Sheraton city block footprints */}
            <g opacity={0.35 + mapReveal * 0.65}>
              {CITY_BLOCKS.map((b, idx) => (
                <rect
                  key={idx}
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx="2"
                  fill="#0F213E"
                  stroke="#1E365C"
                  strokeWidth="1"
                />
              ))}
            </g>

            {/* Sheraton road network (casing + inner roadway + arterial centerlines) */}
            <g opacity={0.3 + mapReveal * 0.7} strokeLinecap="round" strokeLinejoin="round" fill="none">
              {SHERATON_ROADS.map((road) => (
                <g key={road.id}>
                  <path
                    d={road.d}
                    stroke="#0A162C"
                    strokeWidth={road.kind === 'arterial' ? 16 : road.kind === 'primary' ? 11 : 8}
                  />
                  <path
                    d={road.d}
                    stroke={road.kind === 'arterial' ? '#24416D' : road.kind === 'primary' ? '#1B3459' : '#162C4D'}
                    strokeWidth={road.kind === 'arterial' ? 12 : road.kind === 'primary' ? 8 : 5.5}
                  />
                  {road.kind === 'arterial' && (
                    <path
                      d={road.d}
                      stroke="#395E91"
                      strokeWidth="1"
                      strokeDasharray="6 8"
                      opacity="0.7"
                    />
                  )}
                </g>
              ))}
            </g>

            {/* Arterial street labels */}
            <g opacity={mapReveal * 0.72} fill="#7B93B8" fontSize="10" fontFamily="var(--font-body)">
              <text transform="translate(262 115) rotate(52)">Al-Moshir Ahmed Ismail St</text>
              <text transform="translate(834 150) rotate(86)">Al-Shaheed Sayed Zakaria St</text>
            </g>

            {/* AAST Sheraton Campus landmark */}
            <g>
              <polygon
                points={AAST_CAMPUS_POLYGON}
                fill="url(#v1-campus-fill)"
                stroke="#D4AF5A"
                strokeWidth="2.4"
              />
              <polygon
                points={AAST_CAMPUS_POLYGON}
                fill="none"
                stroke="#F3D98B"
                strokeWidth="0.9"
                opacity="0.55"
                transform="scale(0.94)"
                style={{ transformOrigin: `${AAST_CENTER.x}px ${AAST_CENTER.y}px` }}
              />
              <text
                x={AAST_CENTER.x}
                y={AAST_CENTER.y + 6}
                textAnchor="middle"
                fill="#F3D98B"
                fontSize="18"
                fontWeight="700"
                fontFamily="var(--font-display)"
                letterSpacing="0.08em"
              >
                AAST
              </text>
              <text
                x={AAST_CENTER.x}
                y={AAST_CENTER.y + 22}
                textAnchor="middle"
                fill="#9FB0CC"
                fontSize="8.5"
                fontFamily="var(--font-body)"
              >
                Sheraton
              </text>
            </g>

            {/* RSU ~300 m coverage zone */}
            {showRsu && (
              <g>
                <circle
                  cx={RSU_POS.x}
                  cy={RSU_POS.y}
                  r={RSU_RANGE_RADIUS * rsuProgress}
                  fill="url(#v1-rsu-glow)"
                />
                <circle
                  cx={RSU_POS.x}
                  cy={RSU_POS.y}
                  r={RSU_RANGE_RADIUS * rsuProgress}
                  fill="none"
                  stroke="#D4AF5A"
                  strokeWidth="1.6"
                  strokeDasharray="8 7"
                  opacity={0.85 * rsuProgress}
                />
                {!reduced && playing && (
                  <circle
                    cx={RSU_POS.x}
                    cy={RSU_POS.y}
                    r={22 + ((time * 58) % (RSU_RANGE_RADIUS - 22))}
                    fill="none"
                    stroke="#5CE1FF"
                    strokeWidth="1.1"
                    opacity={Math.max(0, 0.32 * (1 - ((time * 58) % (RSU_RANGE_RADIUS - 22)) / RSU_RANGE_RADIUS))}
                  />
                )}
                {rsuProgress > 0.7 && (
                  <text
                    x={RSU_POS.x + 154}
                    y={RSU_POS.y - 172}
                    fill="#D4AF5A"
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                    opacity="0.9"
                  >
                    ~300 m range
                  </text>
                )}
              </g>
            )}

            {/* Ambient V2I communication links from in-range vehicles to RSU */}
            {showRsu && (
              <g>
                {vehicles
                  .filter((v) => v.inRange && v.role === 'traffic')
                  .map((v) => (
                    <line
                      key={`link-${v.id}`}
                      x1={v.x}
                      y1={v.y}
                      x2={RSU_POS.x}
                      y2={RSU_POS.y}
                      stroke="#5CE1FF"
                      strokeWidth="0.9"
                      strokeDasharray="3 5"
                      opacity={focusDimming || showVerification ? 0.12 : 0.34 * rsuProgress}
                    />
                  ))}
              </g>
            )}

            {/* Active wireless packet trajectory arc (Vehicle -> RSU) */}
            {(time >= 10.6 || (showVerification && !reduced)) && (
              <g>
                <path
                  d={`M ${arcStart.x} ${arcStart.y} Q ${arcControl.x} ${arcControl.y} ${RSU_POS.x} ${RSU_POS.y}`}
                  fill="none"
                  stroke={isRejected && showVerification ? '#FF7988' : '#5CE1FF'}
                  strokeWidth="2.2"
                  strokeDasharray="5 5"
                  opacity={flightT >= 0 ? 0.92 : 0.45}
                />
                {packetPos && (
                  <g filter="url(#v1-glow-cyan)">
                    <circle
                      cx={packetPos.x}
                      cy={packetPos.y}
                      r="7"
                      fill={isRejected && showVerification ? '#FF7988' : '#5CE1FF'}
                      stroke="#F6EFDC"
                      strokeWidth="1.8"
                    />
                    <circle
                      cx={packetPos.x}
                      cy={packetPos.y}
                      r="13"
                      fill="none"
                      stroke={isRejected && showVerification ? '#FF7988' : '#5CE1FF'}
                      strokeWidth="1.2"
                      opacity="0.55"
                    />
                  </g>
                )}
              </g>
            )}

            {/* Animated Vehicles */}
            <g opacity={trafficOpacity}>
              {vehicles.map((v) => {
                const isHero = v.role === 'hero';
                const isForged = v.role === 'forged';
                const highlighted =
                  (isHero && (!isRejected || !showVerification) && time >= 6.4) ||
                  (isForged && isRejected && showVerification);
                const dimmed = (focusDimming || showVerification) && !highlighted;
                const fill =
                  isForged && isRejected && showVerification
                    ? '#FF7988'
                    : isHero && time >= 6.4
                      ? '#5CE1FF'
                      : '#45A9D8';
                return (
                  <g
                    key={v.id}
                    transform={`translate(${v.x} ${v.y}) rotate(${v.angle})`}
                    opacity={dimmed ? 0.28 : 1}
                  >
                    {highlighted && (
                      <circle
                        r="18"
                        fill="none"
                        stroke={fill}
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        opacity="0.88"
                      />
                    )}
                    {/* Sleek top-down vehicle silhouette */}
                    <rect
                      x="-9"
                      y="-4.6"
                      width="18"
                      height="9.2"
                      rx="2.6"
                      fill={fill}
                      stroke="#071022"
                      strokeWidth="1.2"
                    />
                    <rect x="2" y="-3.2" width="3.4" height="6.4" rx="1" fill="#0B1730" opacity="0.72" />
                    <circle cx="8.4" cy="-2.6" r="0.9" fill="#F6EFDC" />
                    <circle cx="8.4" cy="2.6" r="0.9" fill="#F6EFDC" />
                  </g>
                );
              })}

              {/* Callout label on focused sender vehicle (flips below if near top edge) */}
              {time >= 6.4 && (
                <g
                  transform={`translate(${activeSender.x} ${
                    activeSender.y < 170 ? activeSender.y + 28 : activeSender.y - 24
                  })`}
                >
                  <rect
                    x="-34"
                    y="-12"
                    width="68"
                    height="17"
                    rx="2"
                    fill="#071022"
                    fillOpacity="0.88"
                    stroke={isRejected && showVerification ? '#FF7988' : '#5CE1FF'}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill={isRejected && showVerification ? '#FF7988' : '#F6EFDC'}
                    fontSize="9"
                    fontFamily="var(--font-mono)"
                    fontWeight="600"
                  >
                    {isRejected && showVerification ? 'FORGED' : activeSender.label}
                  </text>
                </g>
              )}
            </g>

            {/* RSU Tower node */}
            {showRsu && (
              <g transform={`translate(${RSU_POS.x} ${RSU_POS.y})`}>
                {showVerification && verdictReady && (
                  <circle
                    r="38"
                    fill={isRejected ? 'url(#v1-reject-glow)' : 'url(#v1-accept-glow)'}
                  />
                )}
                <circle
                  r={15 * rsuProgress}
                  fill="#0B1730"
                  stroke={
                    showVerification && verdictReady
                      ? isRejected
                        ? '#FF7988'
                        : '#7DE0A8'
                      : '#D4AF5A'
                  }
                  strokeWidth="2.4"
                />
                {/* Antenna mast icon */}
                <path
                  d="M 0 -7 L 0 7 M -4 7 L 4 7 M -5 -4 A 6 6 0 0 1 5 -4 M -8 -7 A 10 10 0 0 1 8 -7"
                  fill="none"
                  stroke="#F3D98B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <text
                  x="0"
                  y="27"
                  textAnchor="middle"
                  fill="#F3D98B"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  RSU
                </text>
              </g>
            )}

            {/* Diegetic Overlay 1: V1 Packet Assembly (Beats 4-6) */}
            {showPacketAssembly && (
              <g>
                <path
                  d={`M ${heroVehicle.x + 12} ${heroVehicle.y - 6} L ${packetCardPos.x - 16} ${packetCardPos.y + 42} L ${packetCardPos.x} ${packetCardPos.y + 42}`}
                  fill="none"
                  stroke="#5CE1FF"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                  opacity="0.75"
                />
                <g transform={`translate(${packetCardPos.x} ${packetCardPos.y})`}>
                  <rect
                    width="248"
                    height="168"
                    rx="3"
                    fill="#071226"
                    fillOpacity="0.93"
                    stroke="#34486A"
                    strokeWidth="1.2"
                  />
                  <line x1="0" y1="0" x2="248" y2="0" stroke="#5CE1FF" strokeWidth="2.4" />
                  <text x="14" y="23" fill="#F3D98B" fontSize="11.5" fontWeight="700" fontFamily="var(--font-body)">
                    V1 signed message
                  </text>
                  <text x="234" y="23" textAnchor="end" fill="#5CE1FF" fontSize="9.5" fontFamily="var(--font-mono)">
                    10 Hz
                  </text>

                  {/* Field 1: Vehicle data */}
                  <g opacity={part1Progress} transform={`translate(14 ${36 + (1 - part1Progress) * 10})`}>
                    <rect width="220" height="34" rx="2" fill="#0F2342" stroke="#5CE1FF" strokeWidth="1" />
                    <rect width="3.5" height="34" fill="#5CE1FF" />
                    <text x="12" y="15" fill="#F6EFDC" fontSize="10.5" fontWeight="600" fontFamily="var(--font-body)">
                      Vehicle data
                    </text>
                    <text x="12" y="27" fill="#9FB0CC" fontSize="8.8" fontFamily="var(--font-mono)">
                      position · speed · warnings
                    </text>
                  </g>

                  {/* Field 2: Trusted authority credential */}
                  <g opacity={part2Progress} transform={`translate(14 ${78 + (1 - part2Progress) * 10})`}>
                    <rect width="220" height="34" rx="2" fill="#17243F" stroke="#D4AF5A" strokeWidth="1" />
                    <rect width="3.5" height="34" fill="#D4AF5A" />
                    <text x="12" y="15" fill="#F3D98B" fontSize="10.5" fontWeight="600" fontFamily="var(--font-body)">
                      Authority credential
                    </text>
                    <text x="12" y="27" fill="#9FB0CC" fontSize="8.8" fontFamily="var(--font-mono)">
                      TA-issued pseudonym · pubKey
                    </text>
                  </g>

                  {/* Field 3: Vehicle signature */}
                  <g opacity={part3Progress} transform={`translate(14 ${120 + (1 - part3Progress) * 10})`}>
                    <rect width="220" height="34" rx="2" fill="#0F2744" stroke="#7DE0A8" strokeWidth="1" />
                    <rect width="3.5" height="34" fill="#7DE0A8" />
                    <text x="12" y="15" fill="#F6EFDC" fontSize="10.5" fontWeight="600" fontFamily="var(--font-body)">
                      Vehicle signature
                    </text>
                    <text x="12" y="27" fill="#9FB0CC" fontSize="8.8" fontFamily="var(--font-mono)">
                      signed with vehicle private key
                    </text>
                  </g>
                </g>
              </g>
            )}

            {/* Diegetic Overlay 2: RSU Dual Verification Pipeline (Beats 7-8) */}
            {showVerification && (
              <g>
                <path
                  d={`M ${RSU_POS.x + 18} ${RSU_POS.y - 6} L ${verifyCardPos.x - 14} ${verifyCardPos.y + 68} L ${verifyCardPos.x} ${verifyCardPos.y + 68}`}
                  fill="none"
                  stroke={verdictReady ? (isRejected ? '#FF7988' : '#7DE0A8') : '#D4AF5A'}
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                <g transform={`translate(${verifyCardPos.x} ${verifyCardPos.y})`}>
                  <motion.g
                    animate={
                      !reduced && verdictReady && isRejected
                        ? { x: [0, -5, 5, -3, 0] }
                        : { x: 0 }
                    }
                    transition={{ duration: 0.34, ease: cinemaEase }}
                  >
                  <rect
                    width="260"
                    height="182"
                    rx="3"
                    fill="#071226"
                    fillOpacity="0.94"
                    stroke={verdictReady ? (isRejected ? '#FF7988' : '#7DE0A8') : '#D4AF5A'}
                    strokeWidth="1.3"
                  />
                  <line
                    x1="0"
                    y1="0"
                    x2="260"
                    y2="0"
                    stroke={verdictReady ? (isRejected ? '#FF7988' : '#7DE0A8') : '#D4AF5A'}
                    strokeWidth="2.5"
                  />
                  <text x="14" y="23" fill="#F3D98B" fontSize="11.5" fontWeight="700" fontFamily="var(--font-body)">
                    RSU verification checks
                  </text>
                  <text x="246" y="23" textAnchor="end" fill="#9FB0CC" fontSize="9" fontFamily="var(--font-mono)">
                    queued
                  </text>

                  {/* Check 1: Authority credential */}
                  <g transform="translate(14 38)">
                    <rect width="232" height="44" rx="2" fill="#0E203C" stroke={check1Done ? '#7DE0A8' : '#34486A'} strokeWidth="1" />
                    <text x="12" y="18" fill="#F6EFDC" fontSize="10.5" fontWeight="600" fontFamily="var(--font-body)">
                      1. Check authority credential
                    </text>
                    <rect x="12" y="28" width="166" height="4" rx="2" fill="#1D3559" />
                    <rect x="12" y="28" width={166 * (reduced ? 1 : check1Progress)} height="4" rx="2" fill="#7DE0A8" />
                    {check1Done && (
                      <text x="220" y="25" textAnchor="end" fill="#7DE0A8" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
                        PASS
                      </text>
                    )}
                  </g>

                  {/* Check 2: Vehicle signature */}
                  <g transform="translate(14 90)">
                    <rect
                      width="232"
                      height="44"
                      rx="2"
                      fill="#0E203C"
                      stroke={check2Done ? (isRejected ? '#FF7988' : '#7DE0A8') : '#34486A'}
                      strokeWidth="1"
                    />
                    <text x="12" y="18" fill="#F6EFDC" fontSize="10.5" fontWeight="600" fontFamily="var(--font-body)">
                      2. Check vehicle signature
                    </text>
                    <rect x="12" y="28" width="166" height="4" rx="2" fill="#1D3559" />
                    <rect
                      x="12"
                      y="28"
                      width={166 * (reduced ? 1 : check2Progress)}
                      height="4"
                      rx="2"
                      fill={isRejected ? '#FF7988' : '#7DE0A8'}
                    />
                    {check2Done && (
                      <text
                        x="220"
                        y="25"
                        textAnchor="end"
                        fill={isRejected ? '#FF7988' : '#7DE0A8'}
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                      >
                        {isRejected ? 'FAIL' : 'PASS'}
                      </text>
                    )}
                  </g>

                  {/* Verdict banner */}
                  <g transform="translate(14 144)" opacity={verdictReady ? 1 : 0.35}>
                    <rect
                      width="232"
                      height="26"
                      rx="2"
                      fill={
                        verdictReady
                          ? isRejected
                            ? 'rgba(255,121,136,0.18)'
                            : 'rgba(125,224,168,0.16)'
                          : 'rgba(92,225,255,0.08)'
                      }
                      stroke={verdictReady ? (isRejected ? '#FF7988' : '#7DE0A8') : '#34486A'}
                      strokeWidth="1"
                    />
                    <text
                      x="116"
                      y="17"
                      textAnchor="middle"
                      fill={verdictReady ? (isRejected ? '#FF7988' : '#7DE0A8') : '#9FB0CC'}
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="var(--font-body)"
                    >
                      {verdictReady
                        ? isRejected
                          ? 'Report rejected · invalid signature'
                          : 'Report accepted · twin updated'
                        : 'Verifying packet…'}
                    </text>
                  </g>
                  </motion.g>
                </g>
              </g>
            )}
          </motion.g>

          {/* Subtle cartographic credit inside bottom-right of canvas */}
          <text
            x={MAP_VIEWBOX.width - 14}
            y={MAP_VIEWBOX.height - 46}
            textAnchor="end"
            fill="#6E84A8"
            fontSize="9.5"
            fontFamily="var(--font-body)"
          >
            Map © OpenStreetMap contributors · Illustrative overlay
          </text>
        </svg>

        {/* Synchronized narrative subtitle bar */}
        <div className="v1-caption-bar">
          <p className="v1-caption-text">{captionText}</p>
          <span
            role="status"
            className={`v1-verdict-badge ${
              showVerification && verdictReady
                ? isRejected
                  ? 'is-rejected'
                  : 'is-accepted'
                : 'is-neutral'
            }`}
          >
            {statusText}
          </span>
        </div>
        {/* Ultra-thin ambient timeline hairline along the bottom edge of the cinema viewport */}
        <div className="v1-progress-hairline" aria-hidden="true">
          <span style={{ width: `${Math.round(clamp01(displayTime / FILM_DURATION) * 100)}%` }} />
        </div>
      </div>

      {/* Interactive Film Transport & Scenario Rail (discreet on projector, prominent in audience mode) */}
      <div
        className={`v1-transport ${audience ? 'v1-transport--audience' : 'v1-transport--discreet'}`}
        aria-label="Authentication film controls"
      >
        <div className="v1-controls">
          <button type="button" onClick={togglePlay} disabled={reduced} aria-pressed={playing}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={replayFilm}>
            Replay
          </button>
          <span className="v1-timecode">
            {formatTime(displayTime)} / {formatTime(FILM_DURATION)}
          </span>
        </div>

        <div className="v1-chapters" role="group" aria-label="Animation chapters">
          {CHAPTER_WINDOWS.map((ch) => {
            const fill = clamp01((displayTime - ch.start) / (ch.end - ch.start));
            const active = beat.chapter === ch.chapter;
            return (
              <button
                key={ch.chapter}
                type="button"
                className={`v1-chapter-btn ${active ? 'is-active' : ''}`}
                onClick={() => jumpToChapter(ch.chapter)}
                aria-current={active ? 'step' : undefined}
              >
                <span className="v1-chapter-label">{ch.label}</span>
                <span className="v1-chapter-track">
                  <span className="v1-chapter-fill" style={{ width: `${Math.round(fill * 100)}%` }} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="v1-scenarios" role="group" aria-label="Verification scenario">
          <button
            type="button"
            className="v1-btn-valid"
            aria-pressed={effectiveScenario === 'valid'}
            onClick={() => selectScenario('valid')}
          >
            Valid
          </button>
          <button
            type="button"
            className="v1-btn-invalid"
            aria-pressed={effectiveScenario === 'invalid'}
            onClick={() => selectScenario('invalid')}
          >
            Invalid signature
          </button>
        </div>
      </div>
    </div>
  );
}
