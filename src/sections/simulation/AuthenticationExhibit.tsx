import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaMove } from '../../components/cinematicMotion';
import { LocalVideo } from '../../components/LocalVideo';
import { RehearsalImage } from '../../components/RehearsalImage';

export function AuthenticationExhibit({ step, audience, preview }: { step: number; audience: boolean; preview: boolean }) {
  const [example, setExample] = useState<'valid' | 'invalid'>('valid');
  const reduced = useReducedMotion();
  if (step === 3) return <div className="evidence-playback">
    <p className="exhibit-note">Original OMNeT++ recording · source playback at 2×</p>
    <LocalVideo path="evidence/v1-recording.mp4" startAt={15.5} audience={audience} preview={preview} />
  </div>;
  return <div className="exhibit-split">
    <figure className="authentication-map">
      <RehearsalImage file="sheraton-map.png" alt="Original AAST Sheraton simulation map from OpenStreetMap" audience={audience}
        fallback={<svg viewBox="0 0 660 400" aria-label="Illustrative simulation network" role="img">
          <rect width="660" height="400" fill="#122544"/>
          <path d="M40 78h575M40 151h575M40 250h575M40 323h575M137 34v340M230 34v340M349 34v340M469 34v340M560 34v340" stroke="#516989" strokeWidth="7" />
          <rect x="246" y="167" width="87" height="67" fill="#263d63" stroke="#D4AF5A"/>
          <text x="289" y="207" textAnchor="middle" fill="#F3D98B" fontSize="21">AAST</text>
        </svg>} />
      <svg viewBox="0 0 660 400" className="authentication-overlay" aria-hidden="true">
        <circle className="auth-range" cx="350" cy="200" r="121" fill="#071022" fillOpacity=".2" stroke="#D4AF5A" strokeDasharray="6 8" strokeWidth="2"/>
        <path d="M230 113L350 200M449 100L350 200M235 293L350 200M448 249L350 200" stroke="#5CE1FF" opacity={step ? 0.85 : 0.22} strokeWidth="2"/>
        <circle cx="350" cy="200" r="7" fill="#D4AF5A" stroke="#071022" strokeWidth="2"/>
        {[[230,113],[449,100],[235,293],[448,249]].map(([x,y],i) => <motion.circle key={step + '-' + x}
          r="5.5" fill={step === 2 && i === 0 && example === 'invalid' ? '#FF7988' : '#5CE1FF'} stroke="#071022" strokeWidth="2"
          initial={reduced || step === 0 ? false : { cx: x, cy: y }}
          animate={{cx: step ? 337 + i * 7 : x, cy: step ? 193 + i * 4 : y}} transition={{...cinemaMove, delay: reduced ? 0 : i * .045}} />)}
      </svg>
      <figcaption>Vehicle reports converge at one RSU · illustrative overlay</figcaption>
    </figure>
    <div className="exhibit-aside">
      <h2>{step === 0 ? 'AAST Sheraton' : step === 1 ? 'Inside a V1 message' : 'Two RSU checks'}</h2>
      {step === 0 ? <p>SUMO generates traffic. OMNeT++ and Veins model messages on the same road network.</p>
        : step === 1 ? <ol className="packet-stack"><li>Vehicle data</li><li>Trusted authority credential</li><li>Vehicle signature</li></ol>
        : <>
          <ol className="packet-stack"><li>Check the authority credential</li><li>Check the vehicle signature</li></ol>
          <div className="button-row"><button aria-pressed={example === 'valid'} onClick={() => setExample('valid')}>Valid</button><button aria-pressed={example === 'invalid'} onClick={() => setExample('invalid')}>Invalid signature</button></div>
          <p className={example === 'valid' ? 'accepted' : 'failure'} role="status">{example === 'valid' ? 'Report accepted' : 'Report rejected'}</p>
        </>}
    </div>
  </div>;
}
