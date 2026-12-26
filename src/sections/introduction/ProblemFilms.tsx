import { useState } from 'react';
import { Film, mix } from './film';
import { Crash, Mast, Screen, Service, TopCar, TopLorry } from './icons';

/* CAPMAS annual bulletin for 2025: 5,829 deaths and 84,553 injuries. Per day: 16 and 232. */
export function RoadNumbersFilm() {
  return <Film durations={[7]} label="Egypt in 2025: 5,829 road deaths and 84,553 injuries, about 16 deaths and 232 injuries on an average day."
    captions={['Each dot is one person, on one average day in Egypt.']}>
    {({ beat }) => {
      const lit = Math.round(248 * beat(0, 0.6, 5));
      return <g>
        {Array.from({ length: 248 }, (_, i) => {
          const death = i < 16;
          const cx = 62 + (i % 31) * 30;
          const cy = 70 + Math.floor(i / 31) * 50;
          return <circle key={i} cx={cx} cy={cy} r={death ? 13 : 9} fill={death ? '#FF7988' : '#FFC079'} opacity={i < lit ? 1 : 0.1} />;
        })}
        <g fontSize="34" fontWeight="700">
          <text x="50" y="500" fill="#FF7988">16 deaths a day</text>
          <text x="420" y="500" fill="#FFC079">232 injuries a day</text>
        </g>
        <text x="50" y="560" fontSize="24" fill="#9FB0CC">Source: CAPMAS annual bulletin for 2025. Daily figures are the yearly totals ÷ 365.</text>
        <path d="M1035 40 V520" stroke="#34486A" strokeWidth="3" />
        <text x="1080" y="70" fontSize="30" fill="#9FB0CC">Egypt, 2025</text>
        <Total y={175} value={5829} from={5260} label="deaths" change="+10.8% on 2024" color="#FF7988" p={beat(0, 1, 2.4)} />
        <Total y={375} value={84553} from={76362} label="injuries" change="+10.7% on 2024" color="#FFC079" p={beat(0, 2.2, 2.4)} />
      </g>;
    }}
  </Film>;
}

function Total({ y, value, from, label, change, color, p }: { y: number; value: number; from: number; label: string; change: string; color: string; p: number }) {
  return <g>
    <text x="1080" y={y} fontSize="100" fontWeight="700" fill={color} className="cam-mono">{Math.round(mix(from, value, p)).toLocaleString('en-US')}</text>
    <text x="1080" y={y + 50} fontSize="32" fill="#F6EFDC">{label} <tspan fill="#9FB0CC" opacity={p}>· {change}</tspan></text>
  </g>;
}

export function TwoViewsFilm() {
  return <Film durations={[6, 5]} hold={4} label="The driver cannot see the crash behind a lorry. The transport authority has no location or severity until someone reports it."
    captions={['One crash, seen by nobody who can act on it.', 'The driver needs a warning. The authority needs a place, a severity and a decision.']}>
    {({ t, beat }) => {
      const pulse = (t % 1.6) / 1.6;
      const x = mix(90, 240, beat(0, 0, 4));
      return <g>
        <text x="40" y="60" fontSize="34" fontWeight="700" fill="#F3D98B">The driver</text>
        <rect x="20" y="170" width="760" height="230" fill="#1b2741" />
        <path d="M20 170 H780 M20 400 H780" stroke="#D4AF5A" strokeWidth="4" />
        <path d="M20 285 H780" stroke="#F6EFDC" strokeWidth="4" strokeDasharray="28 26" opacity=".45" />
        <path d={`M${x + 55} 342 L365 300 V384 Z`} fill="#5CE1FF" opacity=".22" />
        <path d="M575 300 L775 225 V400 H575 Z" fill="#071022" opacity={0.75 * beat(0, 1.6, 0.8)} />
        <TopCar x={x} y={342} color="#5CE1FF" />
        <TopLorry x={470} y={342} />
        <Crash x={675} y={338} pulse={pulse} />
        <text x="775" y="150" textAnchor="end" fontSize="28" fill="#FFC079" opacity={beat(0, 2.2, 0.8)}>Hidden by the lorry</text>
        <path d="M800 30 V570" stroke="#34486A" strokeWidth="3" />
        <text x="840" y="60" fontSize="34" fontWeight="700" fill="#F3D98B">The transport authority</text>
        <g fill="none" stroke="#34486A" strokeWidth="5">
          <rect x="840" y="95" width="720" height="305" fill="#0B1730" strokeWidth="3" />
          <path d="M840 190 L1090 160 L1310 225 L1560 180 M840 330 L1060 300 L1290 350 L1560 305 M950 95 L1000 400 M1190 95 L1170 400 M1420 95 L1450 400" />
        </g>
        {[[930, 180], [1080, 303], [1250, 208], [1500, 312], [1400, 330], [1180, 260]].map(([cx, cy], i) =>
          <text key={cx} x={cx} y={cy + 14} textAnchor="middle" fontSize="46" fontWeight="700" fill="#9FB0CC" opacity={0.2 + 0.7 * Math.max(0, Math.sin(t * 2.2 - i * 1.05))}>?</text>)}
        <g opacity={beat(1, 0.3, 0.8)}>
          <text x="40" y="475" fontSize="32" fontWeight="700" fill="#5CE1FF">What is ahead of me?</text>
          <text x="40" y="525" fontSize="28" fill="#F6EFDC">A warning before I reach it</text>
        </g>
        {['Where is it?', 'How serious?', 'Who do we send?'].map((line, i) =>
          <text key={line} x={[840, 1065, 1300][i]} y="475" fontSize="30" fontWeight="700" fill="#5CE1FF" opacity={beat(1, 1.2 + i * 0.8, 0.7)}>{line}</text>)}
        <text x="840" y="525" fontSize="28" fill="#F6EFDC" opacity={beat(1, 3.6, 0.8)}>One report that answers all three</text>
      </g>;
    }}
  </Film>;
}

/* Times: Minister of Health press conference, 29 November 2026. The axis runs from 18:00 to 18:18. */
const at = (minute: number) => 130 + minute * 75;

/* The picture is the local file demos/el-warraq.jpg: 1376 x 481 with side padding, so the viewBox shows only the photo.
   Without the file, the data moves to the left edge. */
export function WarraqFilm({ audience }: { audience: boolean }) {
  const [photo, setPhoto] = useState(false);
  const x = photo ? 660 : 40;
  return <Film durations={[8, 6]} hold={3} label="El Warraq, 25 November 2026. Accident at 18:00, ambulance control centre receives the report at 18:09, first ambulance arrives six minutes later."
    captions={['The first ambulance came six minutes after the report. The report took nine minutes to reach the ambulance centre.', 'A vehicle that reports by itself targets those nine minutes. We have not measured how many it would save.']}>
    {({ beat }) => {
      const before = beat(0, 1, 3.2);
      const after = beat(0, 4.8, 1.8);
      const ours = beat(1, 0.6, 1.4);
      return <g>
        {!audience && <g opacity={photo ? 1 : 0}>
          <svg x="40" y="14" width="570" height="275" viewBox="189 0 998 481"><image href="./demos/el-warraq.jpg" width="1376" height="481" onLoad={() => setPhoto(true)} /></svg>
          <rect x="40" y="14" width="570" height="275" fill="none" stroke="#D4AF5A" strokeWidth="3" />
        </g>}
        <text x={x} y="58" fontSize="34" fill="#F6EFDC">Ring Road, El Warraq, Giza</text>
        <text x={x} y="104" fontSize="30" fill="#9FB0CC">25 November 2026</text>
        <text x={x} y="196" fontSize="66" fontWeight="700" fill="#FF7988">34 people died</text>
        <text x={x} y="262" fontSize="46" fontWeight="700" fill="#FFC079">23 were injured</text>
        <path d={`M${at(0)} 432 H${at(18)}`} stroke="#34486A" strokeWidth="5" />
        {Array.from({ length: 19 }, (_, m) => <path key={m} d={`M${at(m)} 422 v20`} stroke="#34486A" strokeWidth="3" />)}
        <rect x={at(0)} y="398" width={(at(9) - at(0)) * before} height="68" fill="#FF7988" fillOpacity=".85" />
        <rect x={at(9)} y="398" width={(at(15) - at(9)) * after} height="68" fill="#5CE1FF" fillOpacity=".8" />
        <g textAnchor="middle" fontWeight="700" fill="#071022">
          <text x={at(4.5)} y="446" fontSize="40" opacity={beat(0, 3.2, 0.8)}>9 min before the report</text>
          <text x={at(12)} y="446" fontSize="40" opacity={beat(0, 6, 0.6)}>6 min</text>
        </g>
        {([[0, '18:00', 'Accident', 0.4], [9, '18:09', 'Ambulance centre gets the report', 4.2], [15, '≈ 18:15', 'First ambulance arrives', 6.6]] as const).map(([m, time, text, from]) =>
          <g key={m} opacity={beat(0, from, 0.6)} textAnchor={m === 0 ? 'start' : 'middle'}>
            <path d={`M${at(m)} 390 V476`} stroke="#F3D98B" strokeWidth="5" />
            <text x={at(m)} y="380" fontSize="36" fontWeight="700" fill="#F3D98B" className="cam-mono">{time}</text>
            <text x={at(m)} y="338" fontSize="26" fill="#F6EFDC">{text}</text>
          </g>)}
        <g opacity={beat(1, 0, 0.6)}>
          <rect x={at(0)} y="492" width={mix(at(9) - at(0), 120, ours)} height="52" fill="#7DE0A8" fillOpacity=".25" stroke="#7DE0A8" strokeWidth="4" strokeDasharray="14 9" />
          <text x={at(0) + 145} y="528" fontSize="29" fill="#F6EFDC" opacity={beat(1, 1.6, 0.8)}><tspan fontWeight="700" fill="#7DE0A8">Proposed: the vehicle reports by itself.</tspan> Target: shorten this gap. Not measured yet.</text>
        </g>
        <text x="40" y="588" fontSize="23" fill="#9FB0CC">Source: Egyptian Minister of Health, press conference, 29 November 2026</text>
      </g>;
    }}
  </Film>;
}

export function ResponseTimeFilm() {
  return <Film durations={[6.5]} label="A Spanish study of 1,463 accidents: response in 15 instead of 25 minutes was associated with a one-third lower risk of death."
    captions={['Ten minutes less waiting was associated with a one-third lower risk of death.']}>
    {({ beat }) => {
      const clock = beat(0, 0.4, 4);
      return <g>
        {[{ minutes: 25, y: 150, risk: 100, color: '#FF7988' }, { minutes: 15, y: 370, risk: 67, color: '#7DE0A8' }].map(({ minutes, y, risk, color }) => {
          const run = Math.min(1, clock * 25 / minutes);
          const x = mix(110, 110 + minutes * 32, run);
          const shown = beat(0, minutes === 15 ? 3.2 : 4.4, 1.2);
          return <g key={minutes}>
            <path d={`M50 ${y + 45} H${110 + minutes * 32 + 70}`} stroke="#34486A" strokeWidth="5" />
            <path d={`M50 ${y + 45} H${x}`} stroke={color} strokeWidth="7" />
            <Service x={x} y={y} kind="ambulance" />
            <text x="50" y={y - 62} fontSize="34" fontWeight="700" fill={color}>Help after {minutes} minutes</text>
            <rect x="1130" y={y - 38} width={410 * shown * risk / 100} height="76" fill={color} />
            <text x="1130" y={y - 62} fontSize="29" fill="#F6EFDC" opacity={shown}>{minutes === 25 ? 'Risk of death: baseline' : 'Risk of death: one-third lower'}</text>
          </g>;
        })}
        <text x="50" y="550" fontSize="24" fill="#9FB0CC">Sánchez-Mangas et al., Accident Analysis and Prevention, 2010 · 1,463 accidents in Spain · an association, not a guarantee</text>
      </g>;
    }}
  </Film>;
}

const ANSWERS = [
  ['Who reports it?', 'The vehicle itself'],
  ['Is it real?', 'Nearby vehicles and the roadside unit check'],
  ['Where, and how serious?', 'The digital twin shows it live'],
  ['Who do we send?', 'Help matched to the severity'],
];

export function SolutionFilm() {
  return <Film durations={[4.5, 4.5, 4.5, 5]} hold={1} speed={1.4} label="Proposed solution: the vehicle reports, nearby views check it, the digital twin shows it, and the request matches the severity."
    captions={[
      'The camera, motion sensor and GPS in the vehicle detect a possible collision.',
      'Signed messages warn nearby drivers and ask what they saw.',
      'The authority sees the place and the evidence on one screen.',
      'An operator approves the request. In our prototype, dispatch is simulated.',
    ]}>
    {({ t, step: s, beat }) => {
      const pulse = (t % 1.6) / 1.6;
      const send = beat(1, 0.3, 1.8);
      const up = beat(2, 0.3, 1.8);
      return <g>
        <rect x="20" y="300" width="1560" height="180" fill="#1b2741" />
        <path d="M20 300 H1580 M20 480 H1580" stroke="#D4AF5A" strokeWidth="4" />
        <path d="M20 390 H1580" stroke="#F6EFDC" strokeWidth="4" strokeDasharray="28 26" opacity=".4" />
        <Crash x={330} y={390} pulse={pulse} />
        <g opacity={beat(0, 1, 0.8)} textAnchor="middle"><path d="M330 325 V262" stroke="#FFC079" strokeWidth="4" /><text x="330" y="245" fontSize="27" fontWeight="700" fill="#FFC079">Camera · IMU · GPS</text></g>
        <TopCar x={620} y={435} color="#5CE1FF" /><TopCar x={800} y={345} color="#5CE1FF" />
        <Mast x={720} y={215} signal={0.25 + 0.75 * send} />
        <g stroke="#5CE1FF" strokeWidth="4" strokeDasharray="10 9" fill="none" opacity={send}>
          <path d="M410 385 L560 430 M420 360 L735 345 M400 345 L690 235" />
        </g>
        {send > 0 && send < 1 && <circle cx={mix(400, 690, send)} cy={mix(345, 235, send)} r="11" fill="#F3D98B" />}
        <g opacity={beat(1, 2, 0.8)} fill="none" stroke="#7DE0A8" strokeWidth="7"><path d="M690 436 l12 12 l24 -26 M870 346 l12 12 l24 -26" /></g>
        <path d="M785 215 H1010" stroke="#5CE1FF" strokeWidth="5" pathLength="1" strokeDasharray={`${up} 1`} />
        <g opacity={0.2 + 0.8 * beat(2, 1.6, 0.8)}><Screen x={1100} y={210} scale={1.15} /></g>
        {(['ambulance', 'fire', 'police'] as const).map((kind, i) => {
          const go = beat(3, 1 + i * 0.9, 1.6);
          return <g key={kind} opacity={beat(3, 0.4 + i * 0.9, 0.6)}><Service kind={kind} x={mix(1650, [960, 1190, 1420][i], go)} y={420} scale={1.15} />
            <text x={[960, 1190, 1420][i]} y="528" textAnchor="middle" fontSize="26" fontWeight="700" fill="#F6EFDC" opacity={go}>{['Ambulance', 'Firefighters', 'Police'][i]}</text></g>;
        })}
        <path d="M1185 215 H1420 V340" fill="none" stroke="#7DE0A8" strokeWidth="5" pathLength="1" strokeDasharray={`${beat(3, 0, 1)} 1`} />
        <text x="40" y="62" fontSize="38" fontWeight="700" fill="#F3D98B">{ANSWERS[s][0]}</text>
        <text x="40" y="112" fontSize="34" fill="#F6EFDC" opacity={beat(s, 0.8, 0.8)}>{ANSWERS[s][1]}</text>
        <g>{ANSWERS.map(([q], i) => <circle key={q} cx={1440 + i * 38} cy="50" r="10" fill={i <= s ? '#D4AF5A' : '#34486A'} />)}</g>
      </g>;
    }}
  </Film>;
}
