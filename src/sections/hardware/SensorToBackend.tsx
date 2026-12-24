import { Fragment } from 'react';
import './sensor-to-backend.css';

const ICONS = {
  car: 'M4 28v-7l5-2 5-8h15l7 8 6 2v7h-5a4.5 4.5 0 0 0-9 0H18a4.5 4.5 0 0 0-9 0zM17 14l-3 5h8v-5zm8 0v5h8l-4-5zM10 29a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M29 29a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0',
  router: 'M6 25h34v10H6zM12 25V11M34 25V11M17 13a9 9 0 0 1 12 0M20 17a4.5 4.5 0 0 1 6 0M12 30h.1M18 30h.1',
  server: 'M9 6h28v10H9zM9 18h28v10H9zM9 30h28v10H9zM14 11h.1M14 23h.1M14 35h.1M22 11h10M22 23h10M22 35h10',
  record: 'M11 5h17l8 8v28H11zM28 5v8h8M16 21h15M16 27h15M16 33h9',
  dashboard: 'M5 8h36v24H5zM17 40h12M23 32v8M11 26v-5M18 26V15M25 26v-8M32 26V13',
};
// One caption per click; caption 0 is the overview.
const CAPTIONS = [
  'Each vehicle unit senses motion, impact, position and speed, and runs on its own Raspberry Pi.',
  'The reused router gives roadside Wi-Fi and carries the vehicle messages locally over IEEE 802.11s.',
  'Verified reports are forwarded to the backend, and TLS protects them on the way.',
  'The backend updates the incident records and the proposed dashboard.',
];
const LINKS = ['IEEE 802.11s', 'TLS', 'Updates'];

function Node({ icon, title, note }: { icon: keyof typeof ICONS; title: string; note: string }) {
  return <div className="s2b-node">
    <svg viewBox="0 0 46 46" aria-hidden="true"><path d={ICONS[icon]} /></svg>
    <div><strong>{title}</strong><span>{note}</span></div>
  </div>;
}

export function SensorToBackend({ step }: { step: number }) {
  const stages = [
    <><Node icon="car" title="Vehicle 1" note="Raspberry Pi 4B" /><Node icon="car" title="Vehicle 2" note="Raspberry Pi 3B" />
      <ul className="s2b-parts"><li>MPU6050 · motion and impact</li><li>NEO-7 GPS · position and speed</li><li>LCD and buzzer · driver alerts</li></ul></>,
    <Node icon="router" title="Roadside router" note="Wi-Fi and local bridging" />,
    <Node icon="server" title="Backend" note="Receives verified reports" />,
    <><Node icon="record" title="Incident records" note="Updated" /><Node icon="dashboard" title="Dashboard" note="Proposed" /></>,
  ];
  return <div className="s2b">
    <ol className="s2b-chain">
      {stages.map((stage, i) => <Fragment key={i}>
        {i > 0 && <li className="s2b-link" data-state={i === step ? 'now' : i < step ? 'done' : 'next'}><span>{LINKS[i - 1]}</span><i aria-hidden="true" /></li>}
        <li className="s2b-stage" data-state={i === step ? 'now' : i < step ? 'done' : 'next'} aria-current={i === step ? 'step' : undefined}>{stage}</li>
      </Fragment>)}
    </ol>
    <p className="s2b-caption" aria-live="polite">{CAPTIONS[step]}</p>
  </div>;
}
