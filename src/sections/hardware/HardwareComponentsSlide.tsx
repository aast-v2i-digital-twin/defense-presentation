import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ThreeHardwareComponents,
  HARDWARE_COMPONENTS,
  type ComponentId,
} from '../../components/ThreeHardwareComponents';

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

export function HardwareComponentsSlide({
  audience,
  step = 0,
}: {
  audience: boolean;
  step?: number;
}) {
  const [selection, setSelection] = useState<number | null>(null);
  const [overview, setOverview] = useState(false);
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

  const activeIndex = selection ?? Math.min(step, HARDWARE_COMPONENTS.length - 1);
  const active = HARDWARE_COMPONENTS[activeIndex] ?? HARDWARE_COMPONENTS[0];

  const handleSelect = useCallback((id: ComponentId) => {
    const idx = HARDWARE_COMPONENTS.findIndex((item) => item.id === id);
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
      <p>{active.importance}</p>
      <dl className="component-breakdown component-breakdown--wide">
        <div>
          <dt>What is it</dt>
          <dd>{active.whatIsIt}</dd>
        </div>
        <div>
          <dt>Why we use it</dt>
          <dd>{active.whyWeUseIt}</dd>
        </div>
        <div>
          <dt>How we use it</dt>
          <dd>{active.howWeUseIt}</dd>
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
                Loading offline 3D hardware components…
              </div>
            ) : webgl ? (
              <ThreeHardwareComponents
                activeId={active.id}
                overview={overview}
                onSelect={handleSelect}
                onFallback={handleFallback}
              />
            ) : (
              <svg
                viewBox="0 0 450 320"
                role="img"
                aria-label="Schematic overview of the six vehicle-unit hardware components"
              >
                {HARDWARE_COMPONENTS.map((item, i) => {
                  const col = i % 3;
                  const row = Math.floor(i / 3);
                  const x = 35 + col * 135;
                  const y = 42 + row * 126;
                  const selected = item.id === active.id;
                  return (
                    <g
                      key={item.id}
                      transform={`translate(${x} ${y})`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSelect(item.id)}
                    >
                      <rect
                        width="112"
                        height="92"
                        rx="8"
                        fill={selected ? 'rgba(212, 175, 90, 0.85)' : 'rgba(26, 52, 88, 0.9)'}
                        stroke={selected ? '#f3d98b' : '#5ce1ff'}
                        strokeWidth={selected ? '2.4' : '1.4'}
                      />
                      <text
                        x="56"
                        y="44"
                        textAnchor="middle"
                        fill={selected ? '#071022' : '#f6efdc'}
                        fontSize="11.5"
                        fontWeight="700"
                      >
                        {item.shortName}
                      </text>
                      <text
                        x="56"
                        y="64"
                        textAnchor="middle"
                        fill={selected ? '#0b1730' : '#9fb0cc'}
                        fontSize="9.2"
                      >
                        {selected ? 'Selected' : 'Tap to inspect'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}

            <div className="hotspot-chips" role="group" aria-label="Hardware component selector">
              {HARDWARE_COMPONENTS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className="hotspot-chip"
                  aria-pressed={activeIndex === i && !overview}
                  onClick={() => handleSelect(item.id)}
                >
                  {item.shortName}
                </button>
              ))}
            </div>

            <figcaption>
              {webgl === true
                ? 'Hardware components concept · interactive offline 3D models (WebGL).'
                : `Hardware components concept · static schematic fallback${fallbackReason ? ` (${fallbackReason})` : ''}.`}
            </figcaption>
          </figure>

          <div className="exhibit-aside">
            <div className="button-row" style={{ marginBottom: '0.6rem' }}>
              <button
                type="button"
                aria-pressed={overview}
                onClick={() => setOverview((prev) => !prev)}
              >
                {overview ? 'Focus selected component' : 'Show all components'}
              </button>
            </div>
            <h2>Core hardware components</h2>
            <ol className="layer-select">
              {HARDWARE_COMPONENTS.map((item, i) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={activeIndex === i}
                    onClick={() => handleSelect(item.id)}
                  >
                    {item.name}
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
          <svg
            viewBox="0 0 450 320"
            role="img"
            aria-label="Schematic preview of the six vehicle-unit hardware components"
          >
            {HARDWARE_COMPONENTS.map((item, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const x = 35 + col * 135;
              const y = 42 + row * 126;
              const selected = item.id === active.id;
              return (
                <g key={item.id} transform={`translate(${x} ${y})`}>
                  <rect
                    width="112"
                    height="92"
                    rx="8"
                    fill={selected ? '#d4af5a' : '#223e5f'}
                    stroke={selected ? '#f3d98b' : '#9fb0cc'}
                    strokeWidth="2"
                  />
                  <text
                    x="56"
                    y="50"
                    textAnchor="middle"
                    fill={selected ? '#071022' : '#f6efdc'}
                    fontSize="11.5"
                    fontWeight="700"
                  >
                    {item.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
          <figcaption>Hardware components concept · presenter preview</figcaption>
        </figure>
        <div className="exhibit-aside">
          <h2>Core hardware components</h2>
          <ol className="layer-select">
            {HARDWARE_COMPONENTS.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={activeIndex === i}
                  onClick={() => setSelection(i)}
                >
                  {item.name}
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
