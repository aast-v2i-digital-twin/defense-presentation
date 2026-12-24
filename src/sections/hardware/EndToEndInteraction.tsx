import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ThreeEndToEndFlow,
  PIPELINE_STAGES,
  type PipelineStageId,
} from '../../components/ThreeEndToEndFlow';

function shouldUseWebGL(): boolean {
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 1) return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function PipelineFallbackSvg({
  activeId,
  onSelect,
}: {
  activeId: PipelineStageId;
  onSelect?: (id: PipelineStageId) => void;
}) {
  return (
    <svg
      viewBox="0 0 540 240"
      role="img"
      aria-label="End-to-end pipeline from two vehicle edge nodes through roadside router and TLS backend to proposed dashboard"
    >
      <defs>
        <marker
          id="e2e-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#5ce1ff" />
        </marker>
      </defs>

      {/* Connecting arcs */}
      <path
        d="M 122 112 Q 142 78 158 112"
        fill="none"
        stroke="#5ce1ff"
        strokeWidth="2"
        strokeDasharray="4 3"
        markerEnd="url(#e2e-arrow)"
      />
      <path
        d="M 254 112 Q 274 78 290 112"
        fill="none"
        stroke="#f3d98b"
        strokeWidth="2.2"
        strokeDasharray="5 3"
        markerEnd="url(#e2e-arrow)"
      />
      <path
        d="M 386 112 Q 406 78 422 112"
        fill="none"
        stroke="#5ce1ff"
        strokeWidth="2"
        strokeDasharray="4 3"
        markerEnd="url(#e2e-arrow)"
      />

      {/* Link labels */}
      <text x="140" y="72" textAnchor="middle" fill="#9fb0cc" fontSize="9" fontWeight="600">
        802.11s
      </text>
      <text x="272" y="72" textAnchor="middle" fill="#f3d98b" fontSize="9" fontWeight="700">
        TLS
      </text>
      <text x="404" y="72" textAnchor="middle" fill="#9fb0cc" fontSize="9" fontWeight="600">
        Update
      </text>

      {PIPELINE_STAGES.map((stage, i) => {
        const x = 22 + i * 132;
        const selected = stage.id === activeId;
        return (
          <g
            key={stage.id}
            transform={`translate(${x} 86)`}
            style={{ cursor: onSelect ? 'pointer' : 'default' }}
            onClick={() => onSelect?.(stage.id)}
          >
            <rect
              width="100"
              height="68"
              rx="8"
              fill={selected ? 'rgba(212, 175, 90, 0.88)' : 'rgba(26, 52, 88, 0.92)'}
              stroke={selected ? '#f3d98b' : '#5ce1ff'}
              strokeWidth={selected ? '2.4' : '1.4'}
            />
            <text
              x="50"
              y="32"
              textAnchor="middle"
              fill={selected ? '#071022' : '#f6efdc'}
              fontSize="10.5"
              fontWeight="700"
            >
              {stage.shortName}
            </text>
            <text
              x="50"
              y="50"
              textAnchor="middle"
              fill={selected ? '#0b1730' : '#9fb0cc'}
              fontSize="8.2"
            >
              {selected ? 'Active stage' : `Stage ${i + 1}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function EndToEndInteraction({
  audience,
  step = 0,
}: {
  audience: boolean;
  step?: number;
}) {
  const [selection, setSelection] = useState<number | null>(null);
  const [overview, setOverview] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const checked = useRef(false);

  useEffect(() => {
    if (!audience || checked.current) return;
    checked.current = true;
    const ok = shouldUseWebGL();
    setWebgl(ok);
    if (!ok) setFallbackReason('WebGL unavailable or constrained device detected');
  }, [audience]);

  useEffect(() => {
    setSelection(null);
  }, [step]);

  const activeIndex = selection ?? Math.min(step, PIPELINE_STAGES.length - 1);
  const active = PIPELINE_STAGES[activeIndex] ?? PIPELINE_STAGES[0];

  const handleSelect = useCallback((id: PipelineStageId) => {
    const idx = PIPELINE_STAGES.findIndex((item) => item.id === id);
    if (idx >= 0) {
      setSelection(idx);
      setOverview(false);
    }
  }, []);

  const handleFallback = useCallback((reason: string) => {
    setFallbackReason(reason);
    setWebgl(false);
  }, []);

  const explanationCard = (
    <div className="hardware-callout hardware-callout--wide" aria-live="polite">
      <div className="hardware-callout-head">
        <h3>{active.name}</h3>
        <span className="hotspot-active-note">{active.subtitle}</span>
      </div>
      <p>{active.summary}</p>
      <dl className="component-breakdown component-breakdown--wide">
        <div>
          <dt>What happens</dt>
          <dd>{active.whatHappens}</dd>
        </div>
        <div>
          <dt>Protocol / link</dt>
          <dd>{active.protocolLink}</dd>
        </div>
        <div>
          <dt>Why it matters</dt>
          <dd>{active.whyItMatters}</dd>
        </div>
      </dl>
      <small>{active.spec}</small>
    </div>
  );

  if (audience) {
    return (
      <div className="hardware-components-layout">
        <div className="exhibit-split enclosure-exhibit">
          <figure className="enclosure-plate">
            {webgl === null ? (
              <div className="enclosure-loading-placeholder" role="status">
                Loading offline 3D end-to-end pipeline…
              </div>
            ) : webgl ? (
              <ThreeEndToEndFlow
                activeId={active.id}
                overview={overview}
                playing={playing}
                onSelect={handleSelect}
                onFallback={handleFallback}
              />
            ) : (
              <PipelineFallbackSvg activeId={active.id} onSelect={handleSelect} />
            )}

            <div className="hotspot-chips" role="group" aria-label="Pipeline stage selector">
              {PIPELINE_STAGES.map((stage, i) => (
                <button
                  key={stage.id}
                  type="button"
                  className="hotspot-chip"
                  aria-pressed={activeIndex === i && !overview}
                  onClick={() => handleSelect(stage.id)}
                >
                  {stage.shortName}
                </button>
              ))}
            </div>

            <figcaption>
              {webgl === true
                ? 'End-to-end interaction concept · interactive offline 3D pipeline (WebGL).'
                : `End-to-end interaction concept · static schematic fallback${fallbackReason ? ` (${fallbackReason})` : ''}.`}
            </figcaption>
          </figure>

          <div className="exhibit-aside">
            <div className="button-row" style={{ marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.45rem' }}>
              <button
                type="button"
                aria-pressed={overview}
                onClick={() => setOverview((prev) => !prev)}
              >
                {overview ? 'Focus selected stage' : 'Show full pipeline'}
              </button>
              {webgl === true && (
                <button
                  type="button"
                  aria-pressed={!playing}
                  onClick={() => setPlaying((prev) => !prev)}
                >
                  {playing ? 'Pause flow' : 'Play flow'}
                </button>
              )}
            </div>
            <h2>Pipeline stages</h2>
            <ol className="layer-select">
              {PIPELINE_STAGES.map((stage, i) => (
                <li key={stage.id}>
                  <button
                    type="button"
                    aria-pressed={activeIndex === i}
                    onClick={() => handleSelect(stage.id)}
                  >
                    {stage.name}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {explanationCard}
      </div>
    );
  }

  return (
    <div className="hardware-components-layout">
      <div className="exhibit-split enclosure-exhibit">
        <figure className="enclosure-plate">
          <PipelineFallbackSvg activeId={active.id} onSelect={handleSelect} />
          <figcaption>End-to-end interaction concept · presenter preview</figcaption>
        </figure>
        <div className="exhibit-aside">
          <h2>Pipeline stages</h2>
          <ol className="layer-select">
            {PIPELINE_STAGES.map((stage, i) => (
              <li key={stage.id}>
                <button
                  type="button"
                  aria-pressed={activeIndex === i}
                  onClick={() => setSelection(i)}
                >
                  {stage.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {explanationCard}
    </div>
  );
}
