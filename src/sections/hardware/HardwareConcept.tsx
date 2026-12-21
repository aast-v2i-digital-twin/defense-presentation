import { useId, useState } from 'react';

const layers = [
  { label: 'Top shell and GPS window', description: 'The window exposes the GPS antenna to the sky.', y: 340, h: 58 },
  { label: 'Sensor carrier plate', description: 'Carries the MPU6050 and NEO-7 GPS.', y: 411, h: 68 },
  { label: 'Raspberry Pi compute layer', description: 'Pi 4B in Vehicle 1 and Pi 3B in Vehicle 2.', y: 472, h: 57 },
  { label: 'Camera and power base', description: 'Houses the road-facing camera and power components.', y: 519, h: 64 },
];

export function HardwareConcept({ audience, step }: { audience: boolean; step: number }) {
  const [selection, setSelection] = useState<number | null>(null);
  const [missing, setMissing] = useState(false);
  const clipping = useId();
  const active = selection ?? Math.min(step, layers.length - 1);
  const layer = layers[active];
  return <div className="exhibit-split enclosure-exhibit">
    <figure className="enclosure-plate">
      {audience || missing ? <svg viewBox="0 0 450 330" role="img" aria-label="Schematic of four enclosure layers">
        {[72,127,182,237].map((y,i) => <path key={y} d={`M70 ${y}l125 -30 150 28-121 35z`} fill={active === i ? '#d4af5a' : '#223e5f'} stroke="#9fb0cc" strokeWidth="2" />)}
      </svg> : <svg className="original-enclosure" viewBox="94 335 176 252" role="img" aria-label="Original four-layer enclosure illustration, focused on the exploded view">
        <defs><clipPath id={clipping}><rect x="94" y="335" width="176" height="252" /></clipPath></defs>
        <g clipPath={`url(#${clipping})`}>
          <image href="./evidence/enclosure.jpeg" width="1076" height="605" onError={() => setMissing(true)} />
          <rect x="103" y={layer.y} width="160" height={layer.h} fill="none" stroke="#a8823a" strokeWidth="2.3" rx="3" />
        </g>
      </svg>}
      <figcaption>Enclosure design concept · {audience || missing ? 'schematic' : 'original assembly detail'}</figcaption>
    </figure>
    <div className="exhibit-aside">
      <h2>Four-layer assembly</h2>
      <ol className="layer-select">{layers.map(({ label }, i) => <li key={label}>
        <button aria-pressed={active === i} onClick={() => setSelection(i)}>{label}</button></li>)}</ol>
      <p aria-live="polite">{layer.description}</p>
    </div>
  </div>;
}
