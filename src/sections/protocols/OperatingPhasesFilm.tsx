import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import './protocols.css';

const DURATION = 20.0;
const LOOP = 22.2;

const PHASES = [
  {
    num: 1,
    start: 0,
    end: 3.8,
    title: 'Prepare the network',
    short: 'Vehicles, RSUs, backend & AI model ready before deployment.',
  },
  {
    num: 2,
    start: 3.8,
    end: 7.6,
    title: 'Enroll approved vehicles',
    short: 'Trusted authority checks VEH-04 and issues its pseudonym credential.',
  },
  {
    num: 3,
    start: 7.6,
    end: 11.4,
    title: 'Share routine updates',
    short: 'VEH-04 transmits signed routine observations to keep twin state live.',
  },
  {
    num: 4,
    start: 11.4,
    end: 16.0,
    title: 'Warn drivers & gather reports',
    short: 'Positive camera check warns nearby drivers IMMEDIATELY — without waiting for consensus — while RSU aggregates reports.',
  },
  {
    num: 5,
    start: 16.0,
    end: DURATION,
    title: 'Update the twin & dashboard',
    short: 'RSU forwards decision + supporting reports over TLS; backend verifies and updates twin state & incident records.',
  },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export function OperatingPhasesFilm({ step, audience = false, preview = false }: { step: number; audience?: boolean; preview?: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const [time, setTime] = useState(() => (reduced || preview ? PHASES[Math.min(4, step)].start + 1.5 : PHASES[Math.min(4, step)].start));
  const [playing, setPlaying] = useState(() => !reduced && !preview);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    const idx = Math.min(4, Math.max(0, step));
    if (reduced || preview) {
      setTime(PHASES[idx].start + 1.5);
      setPlaying(false);
    } else {
      setTime(PHASES[idx].start);
      setPlaying(true);
    }
  }, [step, reduced, preview]);

  useEffect(() => {
    if (!playing || reduced || preview) {
      lastRef.current = null;
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = Math.min(0.08, (now - lastRef.current) / 1000);
      lastRef.current = now;
      setTime((prev) => (prev + dt >= LOOP ? 0 : prev + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduced, preview]);

  const t = Math.min(time, DURATION);
  const activeIdx = Math.max(0, PHASES.findIndex((p) => t >= p.start && t < p.end));
  const phase = PHASES[activeIdx] ?? PHASES[PHASES.length - 1];

  // Persistent VEH-04 smoothly progresses across the continuous 5-phase track
  const carX = 128 + clamp01(t / DURATION) * 760;
  const isPhase4 = activeIdx === 3;
  const isPhase5 = activeIdx === 4;

  return (
    <div className="mark-film">
      <div className="mark-stage">
        <div className="mark-hud-top">
          <div className="mark-beat-pill">
            <b>Phase {phase.num}</b>
            <span>{phase.title}</span>
          </div>
          <span className="mark-tag">Continuous 5-phase lifecycle · Persistent VEH-04</span>
        </div>

        <svg
          className="mark-canvas"
          viewBox="0 0 1200 500"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Continuous five-phase operating sequence showing network preparation, enrollment, routine updates, immediate driver warning with RSU aggregation, and backend twin update"
        >
          {/* Continuous 5-Phase Horizontal Spine */}
          <line x1="90" y1="150" x2="1110" y2="150" stroke="#264068" strokeWidth="3" />
          <line
            x1="90"
            y1="150"
            x2={90 + clamp01(t / DURATION) * 1020}
            y2="150"
            stroke="#5CE1FF"
            strokeWidth="3.5"
          />

          {/* 5 Phase Nodes along the spine */}
          {PHASES.map((p, i) => {
            const cx = 130 + i * 235;
            const current = i === activeIdx;
            const done = i < activeIdx;
            return (
              <g key={p.num} transform={`translate(${cx} 150)`}>
                <circle
                  r={current ? 22 : 16}
                  fill={current ? '#0F2744' : '#0B1730'}
                  stroke={current ? '#F3D98B' : done ? '#5CE1FF' : '#34486A'}
                  strokeWidth={current ? 2.8 : 1.6}
                />
                <text
                  y="5"
                  textAnchor="middle"
                  fill={current ? '#F3D98B' : done ? '#5CE1FF' : '#9FB0CC'}
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  0{p.num}
                </text>
                <text
                  y="-34"
                  textAnchor="middle"
                  fill={current ? '#F6EFDC' : '#9FB0CC'}
                  fontSize="12"
                  fontWeight={current ? '700' : '500'}
                  fontFamily="var(--font-body)"
                >
                  {p.title}
                </text>
              </g>
            );
          })}

          {/* Continuous Road Corridor below spine with Persistent VEH-04 + Credential */}
          <g transform="translate(64 238)">
            <rect width="1072" height="128" rx="6" fill="#0E203D" stroke="#28436B" strokeWidth="1.6" />
            <line x1="20" y1="64" x2="1052" y2="64" stroke="#4D6C9A" strokeWidth="1.6" strokeDasharray="14 12" />

            {/* Immediate Driver Warning Broadcast Ring during Phase 4 */}
            {isPhase4 && (
              <g transform={`translate(${carX - 64} 64)`}>
                <circle r="54" fill="rgba(255, 192, 121, 0.14)" stroke="#FFC079" strokeWidth="1.8" strokeDasharray="5 4" />
                <text x="0" y="-60" textAnchor="middle" fill="#FFC079" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)">
                  IMMEDIATE DRIVER WARNING (no wait for consensus)
                </text>
              </g>
            )}

            {/* Persistent VEH-04 moving continuously through all 5 phases */}
            <g transform={`translate(${carX - 64} 64)`}>
              <rect x="-24" y="-12" width="48" height="24" rx="5" fill="#5CE1FF" stroke="#071022" strokeWidth="1.6" />
              <rect x="6" y="-8" width="8" height="16" rx="2" fill="#0B1730" opacity="0.72" />
              <text x="0" y="28" textAnchor="middle" fill="#F6EFDC" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
                VEH-04
              </text>
              {/* Gold credential badge attaches from Phase 2 onward */}
              {activeIdx >= 1 && (
                <g transform="translate(0 -26)">
                  <rect x="-28" y="-10" width="56" height="16" rx="2" fill="#17243F" stroke="#D4AF5A" />
                  <text x="0" y="2" textAnchor="middle" fill="#F3D98B" fontSize="8.5" fontFamily="var(--font-mono)">
                    CRED+SIG
                  </text>
                </g>
              )}
            </g>

            {/* RSU & Backend Twin targets on the right of the corridor */}
            <g transform="translate(888 22)">
              <rect width="160" height="84" rx="4" fill="#071226" stroke={isPhase5 ? '#7DE0A8' : '#D4AF5A'} strokeWidth="1.6" />
              <text x="80" y="26" textAnchor="middle" fill={isPhase5 ? '#7DE0A8' : '#F3D98B'} fontSize="12" fontWeight="700" fontFamily="var(--font-body)">
                {isPhase5 ? 'Backend & Twin' : 'RSU Aggregation'}
              </text>
              <text x="80" y="48" textAnchor="middle" fill="#9FB0CC" fontSize="9.5" fontFamily="var(--font-mono)">
                {isPhase5 ? 'TLS verified update' : 'Gathers & decides'}
              </text>
              <text x="80" y="68" textAnchor="middle" fill="#5CE1FF" fontSize="9.5" fontFamily="var(--font-mono)">
                {isPhase5 ? 'Incident + Twin state' : 'Routine + Alert'}
              </text>
            </g>
          </g>
        </svg>

        <div className="mark-caption">
          <p>{phase.short}</p>
          <span className={`mark-pill ${isPhase4 ? 'is-warn' : isPhase5 ? 'is-ok' : ''}`}>
            {isPhase4 ? 'Immediate warning' : isPhase5 ? 'Twin updated' : `Phase ${phase.num} of 5`}
          </span>
        </div>
        <div className="mark-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(clamp01(t / DURATION) * 100)}%` }} />
        </div>
      </div>

      <div className={`mark-transport ${audience ? '' : 'mark-transport--discreet'}`} aria-label="Operating phases controls">
        <div className="mark-btn-group">
          <button type="button" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => { setTime(0); setPlaying(!reduced); }}>
            Replay
          </button>
        </div>
        <div className="mark-btn-group">
          {PHASES.map((p, i) => (
            <button key={p.num} type="button" aria-pressed={activeIdx === i} onClick={() => setTime(p.start)}>
              P{p.num}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
