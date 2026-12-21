import { useState } from 'react';
import { RehearsalImage } from '../../components/RehearsalImage';

export function NetworkFigures({ audience, step }: { audience: boolean; step: number }) {
  const [selected, select] = useState<number | null>(null);
  const plot = selected ?? Math.min(step, 1);
  const delay = plot === 1;
  return <div className="exhibit-split network-exhibit">
    <figure className="network-original">
      <RehearsalImage key={plot} file={delay ? 'network-delay.png' : 'packet-loss.png'} audience={audience}
        alt={delay ? 'Original 95th-percentile delay figure, logarithmic time scale with 100 ms limit' : 'Original packet loss versus vehicles figure with series and uncertainty shading'}
        fallback={<p>Original figure available in the local defense build when the source media are present.</p>} />
    </figure>
    <div className="exhibit-aside">
      <div className="button-row"><button aria-pressed={!delay} onClick={() => select(0)}>Packet loss</button><button aria-pressed={delay} onClick={() => select(1)}>Delay</button></div>
      <h2>{delay ? 'Below 100 ms' : 'Below 10% loss'}</h2>
      <p>{delay ? '95th-percentile delay on a logarithmic axis. The dashed line is the assumed operational limit.' : 'Loss is evaluated for vehicles within 80 m of the RSU. Shading, where shown, is ±1 standard deviation.'}</p>
      <dl className="benchmark-values"><div><dt>V1</dt><dd>≈25 cars</dd></div><div><dt>ECDSA</dt><dd>≈68 cars</dd></div><div><dt>ECDSA + certificate</dt><dd>≈37 cars</dd></div></dl>
    </div>
  </div>;
}
