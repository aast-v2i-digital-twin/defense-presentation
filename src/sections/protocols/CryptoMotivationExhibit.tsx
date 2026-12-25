import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import './protocols.css';

const DURATION = 16.0;
const LOOP = 18.2;

const BEATS = [
  {
    start: 0,
    end: 3.8,
    label: 'Embedded OBU constraint',
    caption: 'OBUs (Raspberry Pi 3B/4B) send 10 Hz V2I messages under tight CPU and RAM limits — crypto must not exhaust the device.',
  },
  {
    start: 3.8,
    end: 8.0,
    label: 'Security services',
    caption: 'We require authentication, integrity, freshness/replay protection, and pseudonym privacy with minimal computation cost.',
  },
  {
    start: 8.0,
    end: 12.2,
    label: 'Ed25519 (RFC 8032)',
    caption: 'Twisted Edwards curve edwards25519 (pF = 2^255 - 19, SHA-512) gives 32 B keys, 64 B signatures, and deterministic signing.',
  },
  {
    start: 12.2,
    end: DURATION,
    label: 'OMNeT++ scalability bridge',
    caption: 'Next, Abdallah evaluates this lightweight design in OMNeT++ to measure how many vehicles one RSU can support.',
  },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export function CryptoMotivationExhibit({ audience = false, preview = false }: { audience?: boolean; preview?: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const [time, setTime] = useState(() => (reduced || preview ? 14.8 : 0));
  const [playing, setPlaying] = useState(() => !reduced && !preview);
  const lastRef = useRef<number | null>(null);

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

  const servicesActive = t >= 3.8;
  const curveActive = t >= 8.0;
  const bridgeActive = t >= 12.2;

  const streamPhase = (t * 0.85) % 1;
  const bridgePulse = clamp01(((t - 12.2) % 2.4) / 2.4);

  return (
    <div className="mark-film">
      <div className="mark-stage">
        <div className="mark-hud-top">
          <div className="mark-beat-pill">
            <b>0{beatIdx + 1}</b>
            <span>{beat.label}</span>
          </div>
          <span className="mark-tag">Motivation · Embedded OBU → Ed25519 → OMNeT++ Scalability</span>
        </div>

        <svg
          className="mark-canvas"
          viewBox="0 0 1200 500"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Motivation for lightweight Ed25519 cryptography on embedded OBUs, required V2I security services, RFC 8032 parameters, and bridge to OMNeT++ RSU scalability evaluation"
        >
          {/* Subtle technical grid */}
          <g stroke="#1A3256" strokeWidth="0.6" opacity="0.3">
            {Array.from({ length: 24 }, (_, i) => (
              <line key={`v-${i}`} x1={i * 50} y1="0" x2={i * 50} y2="500" />
            ))}
            {Array.from({ length: 10 }, (_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 50} x2="1200" y2={i * 50} />
            ))}
          </g>

          {/* LEFT: EMBEDDED OBU / VEHICLE CONSTRAINT */}
          <g transform="translate(46 76)">
            <rect width="292" height="318" rx="5" fill="#0B1E3B" stroke="#5CE1FF" strokeWidth="1.8" />
            <rect width="292" height="4" fill="#5CE1FF" />

            <text x="18" y="28" fill="#5CE1FF" fontSize="14" fontWeight="700" fontFamily="var(--font-body)">
              1. Embedded OBU Constraint
            </text>
            <text x="18" y="48" fill="#9FB0CC" fontSize="11" fontFamily="var(--font-mono)">
              VEH-04 · Raspberry Pi 3B / 4B
            </text>

            {/* Vehicle + OBU chip */}
            <g transform="translate(18 60)">
              <rect width="256" height="78" rx="4" fill="#102546" stroke="#34486A" />
              <rect x="14" y="14" width="66" height="28" rx="6" fill="#5CE1FF" stroke="#071022" strokeWidth="1.4" />
              <rect x="54" y="19" width="12" height="18" rx="2" fill="#0B1730" opacity="0.78" />
              <text x="94" y="26" fill="#F6EFDC" fontSize="12" fontWeight="700" fontFamily="var(--font-body)">
                Limited Compute
              </text>
              <text x="94" y="44" fill="#9FB0CC" fontSize="10.5" fontFamily="var(--font-body)">
                1 GB RAM (Pi 3B) · CPU-only
              </text>
              <text x="14" y="64" fill="#F3D98B" fontSize="10.5" fontFamily="var(--font-mono)">
                No GPU · Must not exhaust CPU
              </text>
            </g>

            {/* 10 Hz Traffic Stream */}
            <g transform="translate(18 148)">
              <rect width="256" height="90" rx="4" fill="#102546" stroke="#D4AF5A" strokeOpacity="0.6" />
              <text x="14" y="22" fill="#F3D98B" fontSize="12" fontWeight="700" fontFamily="var(--font-body)">
                High-Rate V2I Traffic
              </text>
              <text x="14" y="43" fill="#F6EFDC" fontSize="11" fontFamily="var(--font-body)">
                • Periodic STATE beacons: <tspan fill="#5CE1FF" fontFamily="var(--font-mono)">10 Hz / car</tspan>
              </text>
              <text x="14" y="62" fill="#F6EFDC" fontSize="11" fontFamily="var(--font-body)">
                • Event HAZARD alerts (camera/IMU)
              </text>
              <text x="14" y="80" fill="#9FB0CC" fontSize="10" fontFamily="var(--font-mono)">
                IEEE 802.11p (sim) / 802.11s (HW)
              </text>
            </g>

            {/* Goal badge */}
            <g transform="translate(18 250)">
              <rect width="256" height="48" rx="4" fill="rgba(255, 198, 109, 0.1)" stroke="#FFC66D" />
              <text x="128" y="21" textAnchor="middle" fill="#FFC66D" fontSize="11.5" fontWeight="700" fontFamily="var(--font-body)">
                Goal: Minimum Computation Cost
              </text>
              <text x="128" y="38" textAnchor="middle" fill="#F6EFDC" fontSize="10" fontFamily="var(--font-body)">
                Keep latency low &amp; OBU/RSU unblocked
              </text>
            </g>
          </g>

          {/* Animated 10 Hz beacon stream Left -> Center */}
          <line x1="338" y1="235" x2="378" y2="235" stroke="#5CE1FF" strokeWidth="2" strokeDasharray="4 4" />
          {!reduced && (
            <circle cx={342 + streamPhase * 32} cy="235" r="4.5" fill="#5CE1FF" />
          )}

          {/* CENTER TOP: REQUIRED SECURITY SERVICES (X, Y, Z) */}
          <g transform="translate(378 76)" opacity={servicesActive ? 1 : 0.25}>
            <rect width="444" height="142" rx="5" fill="#0B1C38" stroke={servicesActive ? '#D4AF5A' : '#34486A'} strokeWidth="1.8" />
            <rect width="444" height="4" fill={servicesActive ? '#D4AF5A' : '#34486A'} />
            <text x="18" y="25" fill="#F3D98B" fontSize="14" fontWeight="700" fontFamily="var(--font-body)">
              2. Required Security Services (at Minimum Cost)
            </text>

            {/* 4 service tiles (2x2) */}
            <g transform="translate(18 36)">
              <rect width="198" height="42" rx="3" fill="#13294D" stroke="#5CE1FF" strokeOpacity="0.55" />
              <text x="10" y="18" fill="#5CE1FF" fontSize="11.5" fontWeight="700" fontFamily="var(--font-body)">
                Authentication
              </text>
              <text x="10" y="34" fill="#CBD7EB" fontSize="9.5" fontFamily="var(--font-body)">
                TA credential Ĉ_V + vehicle sig σ_V
              </text>
            </g>

            <g transform="translate(228 36)">
              <rect width="198" height="42" rx="3" fill="#13294D" stroke="#5CE1FF" strokeOpacity="0.55" />
              <text x="10" y="18" fill="#5CE1FF" fontSize="11.5" fontWeight="700" fontFamily="var(--font-body)">
                Message Integrity
              </text>
              <text x="10" y="34" fill="#CBD7EB" fontSize="9.5" fontFamily="var(--font-body)">
                Deterministic CBOR + Ed25519 sig
              </text>
            </g>

            <g transform="translate(18 86)">
              <rect width="198" height="42" rx="3" fill="#13294D" stroke="#7DE0A8" strokeOpacity="0.55" />
              <text x="10" y="18" fill="#7DE0A8" fontSize="11.5" fontWeight="700" fontFamily="var(--font-body)">
                Freshness &amp; Replay
              </text>
              <text x="10" y="34" fill="#CBD7EB" fontSize="9.5" fontFamily="var(--font-body)">
                Timestamp + seq q + window W
              </text>
            </g>

            <g transform="translate(228 86)">
              <rect width="198" height="42" rx="3" fill="#13294D" stroke="#F3D98B" strokeOpacity="0.55" />
              <text x="10" y="18" fill="#F3D98B" fontSize="11.5" fontWeight="700" fontFamily="var(--font-body)">
                Identity Privacy
              </text>
              <text x="10" y="34" fill="#CBD7EB" fontSize="9.5" fontFamily="var(--font-body)">
                128-bit PID_V · mTLS backend
              </text>
            </g>
          </g>

          {/* CENTER BOTTOM: WHY ED25519 (RFC 8032) & PARAMETERS */}
          <g transform="translate(378 228)" opacity={curveActive ? 1 : 0.25}>
            <rect width="444" height="166" rx="5" fill="#0B1E3B" stroke={curveActive ? '#7DE0A8' : '#34486A'} strokeWidth="1.8" />
            <rect width="444" height="4" fill={curveActive ? '#7DE0A8' : '#34486A'} />

            <text x="18" y="25" fill="#7DE0A8" fontSize="14" fontWeight="700" fontFamily="var(--font-body)">
              3. Lightweight Choice: Ed25519 (RFC 8032)
            </text>

            {/* Curve & Parameters box */}
            <g transform="translate(18 35)">
              <rect width="408" height="65" rx="4" fill="#0E2344" stroke="#34486A" />
              <text x="12" y="18" fill="#F3D98B" fontSize="10.8" fontWeight="700" fontFamily="var(--font-mono)">
                Curve: edwards25519 · -x² + y² = 1 + d·x²y² (mod pF)
              </text>
              <text x="12" y="36" fill="#F6EFDC" fontSize="10.3" fontFamily="var(--font-mono)">
                pF = 2^255 - 19 · ac = -1 · dc = -121665·121666⁻¹ mod pF
              </text>
              <text x="12" y="54" fill="#5CE1FF" fontSize="10.3" fontFamily="var(--font-mono)">
                ℓ = 2^252 + 27742317... · hc = 8 · Hash = SHA-512
              </text>
            </g>

            {/* Compact sizes strip */}
            <g transform="translate(18 108)">
              <rect width="128" height="46" rx="3" fill="#13294D" stroke="#5CE1FF" strokeOpacity="0.6" />
              <text x="64" y="20" textAnchor="middle" fill="#5CE1FF" fontSize="14.5" fontWeight="700" fontFamily="var(--font-mono)">
                32 B
              </text>
              <text x="64" y="37" textAnchor="middle" fill="#CBD7EB" fontSize="10" fontFamily="var(--font-body)">
                Seed &amp; PubKey
              </text>

              <rect x="140" width="128" height="46" rx="3" fill="#13294D" stroke="#7DE0A8" strokeOpacity="0.6" />
              <text x="204" y="20" textAnchor="middle" fill="#7DE0A8" fontSize="14.5" fontWeight="700" fontFamily="var(--font-mono)">
                64 B
              </text>
              <text x="204" y="37" textAnchor="middle" fill="#CBD7EB" fontSize="10" fontFamily="var(--font-body)">
                Signature σ
              </text>

              <rect x="280" width="128" height="46" rx="3" fill="#13294D" stroke="#D4AF5A" strokeOpacity="0.7" />
              <text x="344" y="20" textAnchor="middle" fill="#F3D98B" fontSize="13.5" fontWeight="700" fontFamily="var(--font-mono)">
                341 / 367 B
              </text>
              <text x="344" y="37" textAnchor="middle" fill="#CBD7EB" fontSize="10" fontFamily="var(--font-body)">
                STATE / HAZARD
              </text>
            </g>
          </g>

          {/* Animated bridge Center -> Right */}
          <path
            d="M 822 235 L 862 235"
            fill="none"
            stroke={bridgeActive ? '#F3D98B' : '#34486A'}
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
          {bridgeActive && !reduced && (
            <circle cx={824 + bridgePulse * 36} cy="235" r="4.5" fill="#F3D98B" />
          )}

          {/* RIGHT: BRIDGE TO ABDALLAH'S OMNeT++ SCALABILITY */}
          <g transform="translate(862 76)" opacity={bridgeActive ? 1 : 0.25}>
            <rect width="292" height="318" rx="5" fill="#0B1E3B" stroke={bridgeActive ? '#F3D98B' : '#34486A'} strokeWidth="1.8" />
            <rect width="292" height="4" fill={bridgeActive ? '#F3D98B' : '#34486A'} />

            <text x="18" y="28" fill="#F3D98B" fontSize="14" fontWeight="700" fontFamily="var(--font-body)">
              4. Bridge to OMNeT++
            </text>
            <text x="18" y="48" fill="#9FB0CC" fontSize="11" fontFamily="var(--font-mono)">
              Next section: Abdallah
            </text>

            {/* RSU Queue box */}
            <g transform="translate(18 60)">
              <rect width="256" height="92" rx="4" fill="#102546" stroke="#5CE1FF" strokeOpacity="0.6" />
              <text x="14" y="22" fill="#5CE1FF" fontSize="12" fontWeight="700" fontFamily="var(--font-body)">
                RSU Verification Queue
              </text>
              <text x="14" y="43" fill="#F6EFDC" fontSize="11" fontFamily="var(--font-body)">
                • Every V1 packet needs 2 checks
              </text>
              <text x="14" y="62" fill="#F6EFDC" fontSize="11" fontFamily="var(--font-body)">
                • (TA credential + vehicle sig)
              </text>
              <text x="14" y="80" fill="#9FB0CC" fontSize="10" fontFamily="var(--font-mono)">
                Modeled in OMNeT++ / Veins / SUMO
              </text>
            </g>

            {/* Scalability Question */}
            <g transform="translate(18 164)">
              <rect width="256" height="134" rx="4" fill="rgba(212, 175, 90, 0.1)" stroke="#D4AF5A" />
              <text x="14" y="23" fill="#F3D98B" fontSize="12.5" fontWeight="700" fontFamily="var(--font-body)">
                Scalability Question
              </text>
              <text x="14" y="46" fill="#F6EFDC" fontSize="11" fontFamily="var(--font-body)">
                How many vehicles can one RSU
              </text>
              <text x="14" y="64" fill="#F6EFDC" fontSize="11" fontFamily="var(--font-body)">
                support under real traffic?
              </text>
              <text x="14" y="92" fill="#7DE0A8" fontSize="10.5" fontFamily="var(--font-mono)">
                • Limits: p95 &lt; 100 ms, loss &lt; 10%
              </text>
              <text x="14" y="112" fill="#5CE1FF" fontSize="10.5" fontFamily="var(--font-mono)">
                • 10,650 runs vs MAC &amp; ECDSA
              </text>
            </g>
          </g>
        </svg>

        <div className="mark-caption">
          <p>{beat.caption}</p>
          <span className={`mark-pill ${bridgeActive ? 'is-ok' : ''}`}>
            {beat.label}
          </span>
        </div>
        <div className="mark-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(clamp01(t / DURATION) * 100)}%` }} />
        </div>
      </div>

      <div className={`mark-transport ${audience ? '' : 'mark-transport--discreet'}`} aria-label="Crypto motivation animation controls">
        <div className="mark-btn-group">
          <button type="button" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => { setTime(0); setPlaying(!reduced); }}>
            Replay
          </button>
        </div>
        <span className="mark-tag">OBU Constraint → Security Services → Ed25519 (RFC 8032) → OMNeT++ Scalability</span>
      </div>
    </div>
  );
}
