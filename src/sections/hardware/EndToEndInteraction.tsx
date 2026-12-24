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
      viewBox="0 0 600 240"
      role="img"
      aria-label="End-to-end pipeline from two vehicle edge nodes through roadside router, TLS backend, and digital twin to proposed dashboard"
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

      {[
        { x1: 112, cx: 122, x2: 132, label: '802.11s', color: '#9fb0cc' },
        { x1: 228, cx: 238, x2: 248, label: 'TLS', color: '#f3d98b' },
        { x1: 344, cx: 354, x2: 364, label: 'Sync', color: '#5ce1ff' },
        { x1: 460, cx: 470, x2: 480, label: 'View', color: '#9fb0cc' },
      ].map((arc) => (
        <g key={arc.label}>
          <path
            d={`M ${arc.x1} 116 Q ${arc.cx} 82 ${arc.x2} 116`}
            fill="none"
            stroke={arc.label === 'TLS' ? '#f3d98b' : '#5ce1ff'}
            strokeWidth={arc.label === 'TLS' ? '2.2' : '2'}
            strokeDasharray="4 3"
            markerEnd="url(#e2e-arrow)"
          />
          <text
            x={arc.cx}
            y="74"
            textAnchor="middle"
            fill={arc.color}
            fontSize="8.8"
            fontWeight="700"
          >
            {arc.label}
          </text>
        </g>
      ))}

      {PIPELINE_STAGES.map((stage, i) => {
        const x = 18 + i * 116;
        const selected = stage.id === activeId;
        return (
          <g
            key={stage.id}
            transform={`translate(${x} 88)`}
            style={{ cursor: onSelect ? 'pointer' : 'default' }}
            onClick={() => onSelect?.(stage.id)}
          >
            <rect
              width="92"
              height="68"
              rx="8"
              fill={selected ? 'rgba(212, 175, 90, 0.88)' : 'rgba(26, 52, 88, 0.92)'}
              stroke={selected ? '#f3d98b' : '#5ce1ff'}
              strokeWidth={selected ? '2.4' : '1.4'}
            />
            <text
              x="46"
              y="32"
              textAnchor="middle"
              fill={selected ? '#071022' : '#f6efdc'}
              fontSize="9.8"
              fontWeight="700"
            >
              {stage.shortName}
            </text>
            <text
              x="46"
              y="50"
              textAnchor="middle"
              fill={selected ? '#0b1730' : '#9fb0cc'}
              fontSize="8"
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
  preview = false,
  step = 0,
}: {
  audience: boolean;
  preview?: boolean;
  step?: number;
}) {
  const [selection, setSelection] = useState<number | null>(null);
  const [overview, setOverview] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const checked = useRef(false);

  useEffect(() => {
    if (preview || checked.current) return;
    checked.current = true;
    const ok = shouldUseWebGL();
    setWebgl(ok);
    if (!ok) setFallbackReason('WebGL unavailable or constrained device detected');
  }, [preview]);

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

  const asideDetails = (
    <>
      <p className="hotspot-active-note">
        <strong>{active.name}</strong> — {active.subtitle}
      </p>
      <dl className="aside-breakdown" aria-live="polite">
        <div>
          <dt>What</dt>
          <dd>{active.whatHappens}</dd>
        </div>
        <div>
          <dt>Link</dt>
          <dd>{active.protocolLink}</dd>
        </div>
        <div>
          <dt>Why</dt>
          <dd>{active.whyItMatters}</dd>
        </div>
      </dl>
    </>
  );

  if (audience || (!preview && webgl !== false)) {
    return (
      // Match HardwareConcept layout: mouse clicks must not steal projector keyboard focus.
      <div
        className="exhibit-split enclosure-exhibit"
        onMouseDown={audience ? undefined : (event) => event.preventDefault()}
      >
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
          <ol className="layer-select layer-select--two-col">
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
          {asideDetails}
        </div>
      </div>
    );
  }

  return (
    <div className="exhibit-split enclosure-exhibit">
      <figure className="enclosure-plate">
        <PipelineFallbackSvg activeId={active.id} onSelect={handleSelect} />
        <figcaption>End-to-end interaction concept · presenter preview</figcaption>
      </figure>
      <div className="exhibit-aside">
        <h2>Pipeline stages</h2>
        <ol className="layer-select layer-select--two-col">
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
        {asideDetails}
      </div>
    </div>
  );
}
