import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaEase } from '../../components/cinematicMotion';
import './consensus.css';

const DURATION = 19.0;
const LOOP = 21.4;

type OutcomeScenario = 'confirmed' | 'not-confirmed' | 'unresolved';

const BEATS = [
  { start: 0, end: 4.0, label: 'Diverging viewpoints', caption: 'Position, angle, distance, and an occluding truck give nearby vehicles different camera scores.' },
  { start: 4.0, end: 8.2, label: 'Collect & filter', caption: 'A verified alert starts collection; the RSU filters by proximity and time, dropping distant or stale reports.' },
  { start: 8.2, end: 12.6, label: 'One vote + evidence', caption: 'The RSU keeps one report per vehicle, separates visual evidence from voting, and maps scores to Yes/No.' },
  { start: 12.6, end: DURATION, label: 'RSU decision', caption: 'Majority decides only with enough reports. Not confirmed or unresolved never proves no accident occurred.' },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

const STEP_STARTS = [0, 4.0, 8.2, 12.6] as const;

export function VoteExhibit({ step, audience = false, preview = false }: { step: number; audience?: boolean; preview?: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const [lockedOutcome, setLockedOutcome] = useState<OutcomeScenario | null>(null);
  const [time, setTime] = useState(() => (reduced || preview ? [2.8, 6.8, 10.8, 15.6][Math.min(3, step)] : STEP_STARTS[Math.min(3, step)] ?? 0));
  const [playing, setPlaying] = useState(() => !reduced && !preview);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    const idx = Math.min(3, Math.max(0, step));
    if (reduced || preview) {
      setTime([2.8, 6.8, 10.8, 15.6][idx]);
      setPlaying(false);
    } else {
      setTime(STEP_STARTS[idx]);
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
  const beatIdx = Math.max(0, BEATS.findIndex((b) => t >= b.start && t < b.end));
  const beat = BEATS[beatIdx] ?? BEATS[BEATS.length - 1];

  // Auto-cycle through all 3 RSU decision outcomes during Beat 4 unless locked by user
  const outcome: OutcomeScenario =
    lockedOutcome ?? (t >= 17.0 ? 'unresolved' : t >= 15.0 ? 'not-confirmed' : 'confirmed');

  const votes =
    outcome === 'confirmed'
      ? { a: 'Yes', b: 'No', c: 'Yes', yes: 2, no: 1, avg: '0.63', label: 'Confirmed' }
      : outcome === 'not-confirmed'
        ? { a: 'Yes', b: 'No', c: 'No', yes: 1, no: 2, avg: '0.41', label: 'Not confirmed' }
        : { a: 'Yes', b: '—', c: '—', yes: 1, no: 0, avg: '0.86', label: 'Unresolved' };

  const showCones = t >= 0.4;
  const showPackets = t >= 4.0;
  const showFilter = t >= 6.0;
  const showVotes = t >= 8.2;
  const showDecision = t >= 12.6;

  const pktT = clamp01(((t - 4.0) % 2.6) / 2.6);

  const cam =
    beatIdx === 0
      ? { scale: 1.15, x: -30, y: -22 }
      : beatIdx === 1
        ? { scale: 1.06, x: -16, y: -10 }
        : { scale: 1.04, x: -12, y: -8 };

  return (
    <div className="ehab-film">
      <div className="ehab-stage">
        <div className="ehab-hud-top">
          <div className="ehab-beat-pill">
            <b>0{beatIdx + 1}</b>
            <span>{beat.label}</span>
          </div>
          <span className="ehab-tag">Raft-inspired RSU adaptation · Illustrative viewpoints</span>
        </div>

        <svg
          className="ehab-canvas"
          viewBox="0 0 1200 500"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Animated multi-vehicle road incident showing occluded camera views, RSU filtering, Yes/No votes, and Confirmed, Not confirmed, and Unresolved outcomes"
        >
          <motion.g
            animate={{ scale: cam.scale, x: cam.x, y: cam.y }}
            transition={reduced ? { duration: 0 } : { duration: 0.85, ease: cinemaEase }}
            style={{ originX: 0, originY: 0 }}
          >
            {/* Two-lane roadway */}
            <rect x="40" y="138" width="700" height="224" rx="6" fill="#102441" stroke="#28436B" strokeWidth="2" />
            <line x1="48" y1="250" x2="732" y2="250" stroke="#7A95BD" strokeWidth="2" strokeDasharray="16 14" />

            {/* Incident site in center */}
            <g transform="translate(380 220)">
              <circle r="38" fill="rgba(255, 121, 136, 0.16)" stroke="#FF7988" strokeWidth="1.5" strokeDasharray="5 4" />
              <rect x="-24" y="-14" width="48" height="28" rx="4" fill="#D4AF5A" stroke="#071022" strokeWidth="2" transform="rotate(-14)" />
              <text x="0" y="-44" textAnchor="middle" fill="#FF7988" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)">
                INCIDENT
              </text>
            </g>

            {/* Occluding Truck blocking Vehicle B's line of sight */}
            <g transform="translate(268 296)">
              <rect x="-32" y="-16" width="64" height="32" rx="3" fill="#2A3E5E" stroke="#6F89AE" strokeWidth="1.5" />
              <text x="0" y="4" textAnchor="middle" fill="#9FB0CC" fontSize="9.5" fontFamily="var(--font-mono)">
                TRUCK
              </text>
            </g>

            {/* Camera Field-of-View Cones */}
            {showCones && (
              <g>
                {/* Vehicle A: clear close view */}
                <polygon points="154,188 378,176 364,254" fill="#5CE1FF" opacity="0.2" />
                {/* Vehicle B: partially occluded by truck */}
                <polygon points="148,314 252,276 258,324" fill="#FFC079" opacity="0.22" />
                <polygon points="296,262 372,218 374,264" fill="#FF7988" opacity="0.08" stroke="#FF7988" strokeDasharray="3 3" />
                {/* Vehicle C: oncoming clear view */}
                <polygon points="622,226 394,184 398,258" fill="#5CE1FF" opacity="0.2" />
              </g>
            )}

            {/* Vehicles A, B, C + Distant/Late Vehicle D (filtered out) */}
            {[
              { id: 'VEH-A', x: 154, y: 188, score: '0.86', vote: votes.a, color: '#5CE1FF', excluded: false },
              { id: 'VEH-B', x: 148, y: 314, score: '0.21 (blocked)', vote: votes.b, color: '#FFC079', excluded: outcome === 'unresolved' },
              { id: 'VEH-C', x: 622, y: 226, score: outcome === 'not-confirmed' ? '0.38' : '0.82', vote: votes.c, color: '#5CE1FF', excluded: outcome === 'unresolved' },
              { id: 'VEH-D', x: 112, y: 108, score: 'stale / far', vote: 'DROP', color: '#758AA9', excluded: true },
            ].map((v) => (
              <g key={v.id} opacity={v.excluded && showFilter ? 0.36 : 1}>
                {/* Wireless report line to RSU */}
                {showPackets && !v.excluded && (
                  <>
                    <line x1={v.x} y1={v.y} x2="578" y2="88" stroke={v.color} strokeWidth="1.5" strokeDasharray="5 5" opacity="0.7" />
                    {!reduced && (
                      <circle
                        cx={v.x + (578 - v.x) * pktT}
                        cy={v.y + (88 - v.y) * pktT}
                        r="4.5"
                        fill={v.color}
                      />
                    )}
                  </>
                )}
                <rect x={v.x - 20} y={v.y - 10} width="40" height="20" rx="4" fill={v.color} stroke="#071022" strokeWidth="1.5" />
                <text x={v.x} y={v.y + 23} textAnchor="middle" fill="#F6EFDC" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
                  {v.id}
                </text>
                <text x={v.x} y={v.y + 36} textAnchor="middle" fill="#9FB0CC" fontSize="9.5" fontFamily="var(--font-mono)">
                  {showVotes ? `${v.score} → ${v.vote}` : v.score}
                </text>
              </g>
            ))}

            {/* RSU Leader Node */}
            <g transform="translate(578 88)">
              <circle r="20" fill="#0B1730" stroke="#D4AF5A" strokeWidth="2.4" />
              <path d="M 0 -8 L 0 8 M -5 8 L 5 8 M -6 -4 A 7 7 0 0 1 6 -4" fill="none" stroke="#F3D98B" strokeWidth="1.6" />
              <text x="30" y="5" fill="#F3D98B" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)">
                RSU Leader
              </text>
            </g>
          </motion.g>

          {/* Diegetic Right-Side RSU Consensus Pipeline Panel */}
          <g transform="translate(768 68)">
            <rect width="388" height="346" rx="4" fill="#071226" fillOpacity="0.94" stroke="#34486A" strokeWidth="1.4" />
            <line x1="0" y1="0" x2="388" y2="0" stroke="#D4AF5A" strokeWidth="2.5" />
            <text x="18" y="28" fill="#F3D98B" fontSize="13.5" fontWeight="700" fontFamily="var(--font-body)">
              How the RSU decides
            </text>

            {/* 4 Pipeline stages */}
            {[
              { step: '1. Collect', desc: 'Verified alert triggers roadside check', active: showPackets },
              { step: '2. Filter', desc: 'Keep nearby, timely reports (VEH-D dropped)', active: showFilter },
              { step: '3. One vote each', desc: '1 report/vehicle · visual evidence separated', active: showVotes },
              { step: '4. Vote & decide', desc: 'Camera scores → Yes/No · quorum required', active: showDecision },
            ].map((row, i) => (
              <g key={row.step} transform={`translate(18 ${44 + i * 44})`} opacity={row.active ? 1 : 0.32}>
                <rect width="352" height="36" rx="2" fill="#0D203C" stroke={row.active ? '#5CE1FF' : '#263D62'} strokeWidth="1" />
                <text x="12" y="15" fill="#F6EFDC" fontSize="11" fontWeight="700" fontFamily="var(--font-body)">
                  {row.step}
                </text>
                <text x="12" y="29" fill="#9FB0CC" fontSize="9.5" fontFamily="var(--font-body)">
                  {row.desc}
                </text>
              </g>
            ))}

            {/* RSU Output Summary Box */}
            <g transform="translate(18 228)" opacity={showDecision ? 1 : 0.35}>
              <rect
                width="352"
                height="102"
                rx="3"
                fill="#0B1933"
                stroke={outcome === 'confirmed' ? '#7DE0A8' : outcome === 'not-confirmed' ? '#FF7988' : '#FFC079'}
                strokeWidth="1.5"
              />
              <text x="14" y="22" fill="#9FB0CC" fontSize="10" fontFamily="var(--font-mono)">
                RSU DECISION OUTPUT
              </text>
              <text
                x="338"
                y="22"
                textAnchor="end"
                fill={outcome === 'confirmed' ? '#7DE0A8' : outcome === 'not-confirmed' ? '#FF7988' : '#FFC079'}
                fontSize="12.5"
                fontWeight="700"
                fontFamily="var(--font-body)"
              >
                {votes.label}
              </text>
              <text x="14" y="48" fill="#F6EFDC" fontSize="11.5" fontFamily="var(--font-mono)">
                Votes: {votes.yes} Yes · {votes.no} No  |  Avg score: {votes.avg}
              </text>
              <text x="14" y="69" fill="#5CE1FF" fontSize="10" fontFamily="var(--font-body)">
                Supporting evidence: attached per eligible vehicle
              </text>
              <text x="14" y="90" fill="#FFC079" fontSize="9.5" fontFamily="var(--font-body)">
                Not confirmed / unresolved ≠ proof of no accident
              </text>
            </g>
          </g>
        </svg>

        <div className="ehab-caption">
          <p>{beat.caption}</p>
          <span
            className={`ehab-outcome-pill ${
              outcome === 'confirmed'
                ? 'is-confirmed'
                : outcome === 'not-confirmed'
                  ? 'is-not-confirmed'
                  : 'is-unresolved'
            }`}
          >
            {votes.label} ({votes.yes}Y / {votes.no}N)
          </span>
        </div>
        <div className="ehab-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(clamp01(t / DURATION) * 100)}%` }} />
        </div>
      </div>

      <div className={`ehab-transport ${audience ? '' : 'ehab-transport--discreet'}`} aria-label="Consensus simulation controls">
        <div className="ehab-btn-group">
          <button type="button" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => { setLockedOutcome(null); setTime(0); setPlaying(!reduced); }}>
            Replay
          </button>
        </div>
        <div className="ehab-btn-group" role="group" aria-label="RSU outcome scenario">
          {(['confirmed', 'not-confirmed', 'unresolved'] as const).map((sc) => (
            <button
              key={sc}
              type="button"
              aria-pressed={outcome === sc}
              onClick={() => {
                setLockedOutcome(sc);
                setTime(14.0);
              }}
            >
              {sc === 'confirmed' ? 'Confirmed' : sc === 'not-confirmed' ? 'Not confirmed' : 'Unresolved'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
