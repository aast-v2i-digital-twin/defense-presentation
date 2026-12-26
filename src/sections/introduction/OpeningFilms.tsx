import { useState } from 'react';
import roadImage from '../../../public/images/illustrative-road.jpg';
import { Film, mix } from './film';
import { Mast, Screen, Server, TopCar } from './icons';

/* Plays demos/opening.mp4 when that local file exists. Otherwise the native story runs. */
export function StoryFilm({ audience, preview }: { audience: boolean; preview: boolean }) {
  const [video, setVideo] = useState(false);
  return <Film durations={[12, 9, 3]} label="Opening story: an evening road, the car ahead brakes, and the scene fades to dark."
    captions={['', '', '']}
    backdrop={({ step: s, beat }) => {
      const zoom = mix(1.02, 1.1, beat(0, 0, 9)) + 0.14 * beat(1, 0, 4);
      return <>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '61% 42%' }}>
          <img className="road-photo" src={roadImage} alt="Illustration of a driver approaching a braking vehicle on an urban road at dusk" />
          <svg className="road-overlay" viewBox="0 0 1983 793" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs><radialGradient id="brake-glow"><stop offset="0" stopColor="#ff354c" stopOpacity=".95" /><stop offset="1" stopColor="#ff354c" stopOpacity="0" /></radialGradient></defs>
            {s === 1 && [1090, 1266].map((x) => <circle key={x} cx={x} cy="345" r="95" fill="url(#brake-glow)" opacity={beat(1, 0.6, 0.4)} />)}
          </svg>
        </div>
        <div className="road-shade" style={{ opacity: 0.78 * beat(2, 0, 1.4) }} />
        {!audience && !preview && <video className="opening-video" style={{ display: video ? 'block' : 'none' }} src="./demos/opening.mp4" controls playsInline preload="metadata"
          onLoadedMetadata={(event) => { setVideo(true); void event.currentTarget.play().catch(() => undefined); }} aria-label="Opening film" />}
      </>;
    }}>
    {() => null}
  </Film>;
}

const TEAM = ['Ahmed Morsy', 'Ahmed Ehab', 'Mark Hany', 'Abdallah Ashraf', 'Omar Hossam', 'Mahmoud Samer'];

export function TeamFilm() {
  return <Film durations={[6.5]} label="Project name, six team members and the supervisor" captions={['Graduation project, College of Computing and Information Technology, AASTMT']}>
    {({ beat }) => <g textAnchor="middle">
      {['Design and Development of a Secure Digital Twin', 'for Vehicle-to-Infrastructure Communication', 'and AI-Based Accident Detection'].map((line, i) =>
        <text key={line} x="800" y={72 + i * 56} fontSize="43" fontWeight="700" fill="#F3D98B" opacity={beat(0, i * 0.3, 0.7)} className="intro-display">{line}</text>)}
      <path d="M150 320 H1450" stroke="#34486A" strokeWidth="5" />
      <path d="M150 320 H1450" stroke="#5CE1FF" strokeWidth="5" pathLength="1" strokeDasharray={`${beat(0, 1.2, 3.8)} 1`} />
      {TEAM.map((name, i) => {
        const x = 150 + i * 260;
        const on = beat(0, 1.2 + i * 0.68, 0.6);
        return <g key={name} opacity={0.15 + 0.85 * on}>
          <circle cx={x} cy="320" r="62" fill="#0B1730" stroke={on > 0.5 ? '#D4AF5A' : '#34486A'} strokeWidth="4" />
          <text x={x} y="335" fontSize="42" fontWeight="700" fill="#5CE1FF">{name.split(' ').map((word) => word[0]).join('')}</text>
          <text x={x} y="425" fontSize="29" fontWeight="700" fill="#F6EFDC">{name}</text>
        </g>;
      })}
      <text x="800" y="555" fontSize="34" fill="#F6EFDC" opacity={beat(0, 5.2, 0.8)}>Supervised by <tspan fontWeight="700" fill="#F3D98B">Dr. Mahmoud Shawky</tspan></text>
    </g>}
  </Film>;
}

const NODES = [
  { x: 150, name: 'Vehicle', detail: 'Camera · IMU · GPS' },
  { x: 475, name: 'Roadside unit', detail: 'Compares nearby views' },
  { x: 800, name: 'Backend', detail: 'Verifies and stores' },
  { x: 1125, name: 'Digital twin', detail: 'Live vehicle state' },
  { x: 1450, name: 'Operator', detail: 'Proposed dashboard' },
];
const LINKS = ['Signed', 'TLS', 'Update', 'Alert'];

export function ArchitectureFilm() {
  return <Film durations={[5, 6, 6, 6]} hold={1.5} speed={1.5} label="System workflow: the vehicle detects, the roadside unit compares nearby views, the backend verifies, the twin updates and an operator decides."
    captions={[
      'The vehicle watches the road with a camera, a motion sensor and GPS. It warns its own driver first.',
      'It sends a signed report. The roadside unit compares what nearby vehicles saw.',
      'The backend verifies the reports again and updates the digital twin.',
      'An operator reviews the evidence and approves the request. The first part we explain is the camera model.',
    ]}>
    {({ t, step: s, beat }) => <g textAnchor="middle">
      {LINKS.map((label, i) => {
        const [at, from] = [[1, 0.4], [2, 0.3], [2, 3], [3, 0.3]][i];
        const p = beat(at, from, 1.8);
        const x1 = NODES[i].x + 98;
        const x2 = NODES[i + 1].x - 98;
        return <g key={label}>
          <path d={`M${x1} 260 H${x2}`} stroke="#34486A" strokeWidth="4" strokeDasharray="8 10" />
          <path d={`M${x1} 260 H${mix(x1, x2, p)}`} stroke="#5CE1FF" strokeWidth="6" />
          {p > 0 && p < 1 && <circle cx={mix(x1, x2, p)} cy="260" r="12" fill="#F3D98B" />}
          <text x={(x1 + x2) / 2} y="222" fontSize="23" fill="#5CE1FF" opacity={p}>{label}</text>
        </g>;
      })}
      {NODES.map((node, i) => {
        const [at, from] = [[0, 0], [1, 2], [2, 1.9], [2, 4.6], [3, 1.9]][i];
        const on = beat(at, from, 0.7);
        const first = i === 0 ? beat(3, 4.2, 0.8) : 0;
        return <g key={node.name} opacity={0.28 + 0.72 * on}>
          <circle cx={node.x} cy="260" r="96" fill="#0B1730" stroke={on > 0.5 ? '#D4AF5A' : '#34486A'} strokeWidth={4 + 6 * first} />
          {first > 0 && <circle cx={node.x} cy="260" r={96 + 22 * first} fill="none" stroke="#F3D98B" strokeWidth="4" opacity={first} />}
          {i === 0 && <><path d={`M${node.x + 40} 260 l48 -26 v52z`} fill="#5CE1FF" opacity={0.25 + 0.2 * Math.sin(t * 4)} /><TopCar x={node.x - 14} y={260} color="#5CE1FF" /></>}
          {i === 1 && <g transform={`translate(${node.x} 272) scale(.85)`}><Mast x={0} y={0} signal={0.6 + 0.4 * Math.sin(t * 4)} /></g>}
          {i === 2 && <Server x={node.x} y={260} />}
          {i === 3 && <g><TopCar x={node.x} y={238} color="#5CE1FF" /><g opacity=".45"><TopCar x={node.x} y={292} color="#7DE0A8" /></g></g>}
          {i === 4 && <Screen x={node.x} y={262} />}
          <text x={node.x} y="410" fontSize="32" fontWeight="700" fill="#F3D98B">{node.name}</text>
          <text x={node.x} y="448" fontSize="24" fill="#F6EFDC">{node.detail}</text>
        </g>;
      })}
      <g opacity={beat(0, 2, 0.8)}><path d="M150 164 V118" stroke="#FFC079" strokeWidth="4" /><text x="40" y="96" textAnchor="start" fontSize="27" fontWeight="700" fill="#FFC079">Driver warned on LCD and buzzer</text></g>
      <g opacity={beat(1, 3.4, 0.8)}><path d="M475 464 V480" stroke="#7DE0A8" strokeWidth="4" /><text x="475" y="510" fontSize="27" fontWeight="700" fill="#7DE0A8">Confirmed, not confirmed or unresolved</text></g>
      <g opacity={beat(3, 2.8, 0.8)}><path d="M1450 164 V118" stroke="#7DE0A8" strokeWidth="4" /><text x="1560" y="96" textAnchor="end" fontSize="27" fontWeight="700" fill="#7DE0A8">Dispatch request, simulated</text></g>
      <g opacity={s === 3 ? beat(3, 4.2, 0.8) : 0}><text x="150" y="565" fontSize="29" fontWeight="700" fill="#F3D98B">Next: this camera</text></g>
    </g>}
  </Film>;
}
