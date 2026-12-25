import './future-work.css';

const GROUPS = [
  'RSU–DVU integration & dashboard',
  'Production line, datasets & Raft',
  'Confidence & predictive AI',
  'Compact PCB architecture',
];
const CHECKS = [
  ['Camera AI', 'Public dashcam videos', 'Footage from our own project'],
  ['Accident sensor (IMU)', 'Recorded clips', 'Trials on a physical vehicle'],
  ['Traffic forecasting', 'One simulated map', 'Field tests'],
  ['Network and security', 'Simulation: IEEE 802.11p, modeled cryptography', 'Prototype: IEEE 802.11s, measured cryptography'],
  ['Raspberry Pi 3', 'Not measured yet', 'Speed on the device'],
];

/** Two directions per group; each click highlights the next group. */
export function FutureDirections({ lines, step }: { lines: string[]; step: number }) {
  return <ol className="directions">
    {GROUPS.map((title, group) => <li key={title} aria-current={group === step ? 'step' : undefined}>
      <h2>{title}</h2>
      {lines.slice(group * 2, group * 2 + 2).map((line, i) => <p key={line}><b>{group * 2 + i + 1}</b>{line}</p>)}
    </li>)}
  </ol>;
}

export function Limitations() {
  return <table className="limitations">
    <thead><tr><th scope="col">Part</th><th scope="col">Tested so far</th><th scope="col">Still to do</th></tr></thead>
    <tbody>{CHECKS.map(([part, tested, next]) => <tr key={part}><th scope="row">{part}</th><td>{tested}</td><td>{next}</td></tr>)}</tbody>
  </table>;
}
