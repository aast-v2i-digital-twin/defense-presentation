import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaEase } from '../../components/cinematicMotion';
import { networkSeries } from './networkResults';
import './network.css';

const W = 900, H = 500, L = 78, R = 24, T = 22, B = 58;
const COLORS: Record<string, string> = { None: '#7DE0A8', ECDSA: '#5CE1FF', ECDSAcertfull: '#FF7988', Ed25519v1: '#D4AF5A' };
const CAPACITY = [{ key: 'Ed25519v1', cars: 25, label: 'V1 ≈ 25' }, { key: 'ECDSAcertfull', cars: 37, label: '≈ 37' }, { key: 'ECDSA', cars: 68, label: 'ECDSA ≈ 68' }];
const x = (cars: number) => L + ((cars - 8) / 100) * (W - L - R);
const lossY = (pct: number) => H - B - (pct / 18) * (H - T - B);
const delayY = (ms: number) => H - B - ((Math.log10(Math.max(ms, 0.1)) + 1) / 6) * (H - T - B); // 0.1 ms .. 100 s
const line = (xs: readonly number[], ys: readonly number[], y: (v: number) => number) => xs.map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)} ${y(ys[i]).toFixed(1)}`).join('');

// Value of one series at a given number of cars (linear between points; delay in log space).
function valueAt(xs: readonly number[], ys: readonly number[], cars: number, log: boolean) {
  if (cars <= xs[0]) return ys[0];
  if (cars >= xs[xs.length - 1]) return ys[ys.length - 1];
  const i = xs.findIndex((v) => v >= cars);
  const f = (cars - xs[i - 1]) / (xs[i] - xs[i - 1]);
  return log ? 10 ** (Math.log10(ys[i - 1]) + f * (Math.log10(ys[i]) - Math.log10(ys[i - 1]))) : ys[i - 1] + f * (ys[i] - ys[i - 1]);
}
const fmtDelay = (ms: number) => (ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : ms >= 10 ? Math.round(ms) + ' ms' : ms.toFixed(1) + ' ms');

export function NetworkFigures({ step }: { audience: boolean; step: number }) {
  const reduced = Boolean(useReducedMotion());
  const [selected, select] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const delay = (selected ?? Math.min(step, 1)) === 1;
  const y = delay ? delayY : lossY;
  const draw = (i: number) => ({ initial: reduced ? false : { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 },
    transition: { duration: 1.4, delay: 0.15 * i, ease: cinemaEase } } as const);

  function track(event: React.PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const cars = 8 + ((((event.clientX - box.left) / box.width) * W - L) / (W - L - R)) * 100;
    setHover(cars >= 12 && cars <= 104 ? cars : null);
  }

  return <div className="exhibit-split network-exhibit">
    <figure className="net-chart">
      <div className="button-row net-tabs"><button aria-pressed={!delay} onClick={() => select(0)}>Packet loss</button><button aria-pressed={delay} onClick={() => select(1)}>Delay</button></div>
      <svg key={delay ? 'd' : 'l'} viewBox={`0 0 ${W} ${H}`} role="img" onPointerMove={track} onPointerLeave={() => setHover(null)}
        aria-label={delay ? '95th-percentile delay against vehicles on a logarithmic scale with the 100 ms limit' : 'Packet loss against vehicles with ±1 standard deviation bands'}>
        <g className="net-axis">
          {(delay ? [0.1, 1, 10, 100, 1000, 10000] : [0, 5, 10, 15]).map((v) => <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
            <text x={L - 10} y={y(v) + 5} textAnchor="end">{delay ? fmtDelay(v) : v + '%'}</text>
          </g>)}
          {[20, 40, 60, 80, 100].map((v) => <text key={v} x={x(v)} y={H - B + 26} textAnchor="middle">{v}</text>)}
          <text x={(L + W - R) / 2} y={H - 8} textAnchor="middle">Vehicles on the map</text>
        </g>
        <line className="net-limit" x1={L} x2={W - R} y1={y(delay ? 100 : 10)} y2={y(delay ? 100 : 10)} />
        <text className="net-limit-label" x={W - R} y={y(delay ? 100 : 10) - 8} textAnchor="end">limit: {delay ? '100 ms' : '10%'}</text>

        {!delay && networkSeries.filter((s) => s.key === 'None' || s.key === 'Ed25519v1').map((s) =>
          <motion.path key={'band' + s.key} fill={COLORS[s.key]} fillOpacity="0.13" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.8 }}
            d={line(s.vehicles, s.lossHigh, y) + [...s.vehicles].reverse().map((v, i) => `L${x(v).toFixed(1)} ${y(s.lossLow[s.vehicles.length - 1 - i]).toFixed(1)}`).join('') + 'Z'} />)}

        {delay && CAPACITY.map((c, i) => <motion.g key={c.key} className="net-capacity" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 + 0.3 * i }}>
          <line x1={x(c.cars)} x2={x(c.cars)} y1={y(100)} y2={H - B} stroke={COLORS[c.key]} />
          <text x={x(c.cars) + 10} y={delayY(0.45) - 26 * i} fill={COLORS[c.key]}>{c.label} cars</text>
        </motion.g>)}

        {networkSeries.map((s, i) => <motion.path key={s.key} {...draw(i)} d={line(s.vehicles, delay ? s.delay : s.loss, y)} fill="none"
          stroke={COLORS[s.key]} strokeWidth={s.key === 'Ed25519v1' ? 5 : 2.6} strokeLinecap="round" strokeLinejoin="round" />)}

        {hover !== null && <g className="net-hover">
          <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} />
          {networkSeries.map((s) => <circle key={s.key} cx={x(hover)} cy={y(valueAt(s.vehicles, delay ? s.delay : s.loss, hover, delay))} r="6" fill={COLORS[s.key]} />)}
        </g>}
      </svg>
      <figcaption className="net-legend">
        {networkSeries.map((s) => <span key={s.key}><i style={{ background: COLORS[s.key] }} />{s.name}
          {hover !== null && <b>{delay ? fmtDelay(valueAt(s.vehicles, s.delay, hover, true)) : valueAt(s.vehicles, s.loss, hover, false).toFixed(1) + '%'}</b>}</span>)}
        {hover !== null && <em>at {Math.round(hover)} cars</em>}
      </figcaption>
    </figure>
    <div className="exhibit-aside">
      <h2>{delay ? 'Messages wait in line' : 'Loss stays low'}</h2>
      <p>{delay ? 'Delay is the 95th percentile, on a log scale. V1 makes two checks per message, so the RSU queue grows first.' : 'Messages lost by radio, for cars within 80 m of the RSU. All methods start near 6%; longer V1 messages lose more at high load.'}</p>
      <dl className="benchmark-values"><div><dt>V1</dt><dd>≈25 cars</dd></div><div><dt>ECDSA + certificate</dt><dd>≈37 cars</dd></div><div><dt>ECDSA</dt><dd>≈68 cars</dd></div></dl>
      <p className="net-note">Average of 150 runs per point, 10,650 in total. Shading ±1 standard deviation. Checking times are PC measurements ×20; Raspberry Pi measurements are pending. Credential caching is future work.</p>
    </div>
  </div>;
}
