import { Film, mix } from './film';

const AGENDA = ['System Architecture', 'AI Camera Model', 'Raft-inspired Consensus', 'Communication Protocols', 'Simulation',
  'AI Dashboard and Triggering', 'Performance Evaluation', 'Hardware', 'Future Work'];
/* Five stops on the upper lane, then the road turns back for the other four. */
const stop = (i: number) => (i < 5 ? { x: 160 + i * 300, y: 170 } : { x: 1360 - (i - 5) * 300, y: 430 });
const ROAD = 'M-400 170 H1390 A130 130 0 0 1 1390 430 H300';

function lines(name: string) {
  const words = name.split(' ');
  const cut = words.length > 3 ? 2 : Math.ceil(words.length / 2);
  return words.length === 1 ? [name] : [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

export function AgendaFilm() {
  return <Film durations={[9]} label={`Agenda: ${AGENDA.join(', ')}`} captions={['The route through our presentation.']}>
    {({ beat }) => <g>
      <path d={ROAD} fill="none" stroke="#1b2741" strokeWidth="66" />
      <path d={ROAD} fill="none" stroke="#F6EFDC" strokeWidth="3" strokeDasharray="22 20" opacity=".35" />
      <path d={ROAD} fill="none" stroke="#5CE1FF" strokeWidth="6" pathLength="1" strokeDasharray={`${beat(0, 0, 7.4)} 1`} />
      {AGENDA.map((name, i) => {
        const { x, y } = stop(i);
        const on = beat(0, 0.4 + i * 0.8, 0.6);
        return <g key={name} opacity={0.18 + 0.82 * on} textAnchor="middle">
          <circle cx={x} cy={y} r={mix(34, 42, on)} fill="#0B1730" stroke={on > 0.5 ? '#D4AF5A' : '#34486A'} strokeWidth="5" />
          <text x={x} y={y + 13} fontSize="38" fontWeight="700" fill="#F3D98B">{i + 1}</text>
          {lines(name).map((line, row) => <text key={line} x={x} y={y + 88 + row * 36} fontSize="30" fontWeight="700" fill="#F6EFDC">{line}</text>)}
        </g>;
      })}
    </g>}
  </Film>;
}

/* Section opener: an aperture opens and the lens finds a vehicle. */
export function CameraIntroFilm() {
  return <Film durations={[4]} label="AI Camera Model" captions={['']}>
    {({ t, beat }) => {
      const open = beat(0, 0.2, 1.8);
      const found = beat(0, 2, 0.8);
      return <g>
        <g transform="translate(400 300)">
          <circle r="250" fill="#0B1730" stroke="#34486A" strokeWidth="10" />
          <circle r="222" fill="#0e2242" stroke="#D4AF5A" strokeWidth="5" />
          <g opacity={open}>
            <path d="M-34 -70 H34 L150 150 H-150 Z" fill="#1b2741" /><path d="M0 -70 V150" stroke="#F6EFDC" strokeWidth="5" strokeDasharray="20 18" opacity=".5" />
            <g transform="translate(34 40)"><path d="M-40 -30 L-28 -58 H28 L40 -30 Z" fill="#22365a" stroke="#9FB0CC" strokeWidth="3" /><rect x="-56" y="-30" width="112" height="56" rx="12" fill="#3a5076" stroke="#9FB0CC" strokeWidth="3" /><rect x="-50" y="-16" width="24" height="13" rx="4" fill="#FF7988" /><rect x="26" y="-16" width="24" height="13" rx="4" fill="#FF7988" /></g>
            <rect x={mix(-130, -42, found)} y={mix(-130, -34, found)} width={mix(300, 152, found)} height={mix(250, 116, found)} fill="none" stroke="#5CE1FF" strokeWidth="5" strokeDasharray="18 10" opacity={found} />
          </g>
          {Array.from({ length: 6 }, (_, i) => <path key={i} transform={`rotate(${i * 60 + open * 50}) translate(0 ${-open * 128})`} d="M0 0 L-128 -190 A229 229 0 0 1 128 -190 Z" fill="#12264B" stroke="#34486A" strokeWidth="3" opacity={1 - 0.94 * open} />)}
          <circle r="236" fill="none" stroke="#5CE1FF" strokeWidth="6" pathLength="1" strokeDasharray=".12 .88" transform={`rotate(${t * 40})`} />
        </g>
        <g opacity={beat(0, 0.8, 1)}>
          <text x="740" y="285" fontSize="84" fontWeight="700" fill="#F3D98B" className="intro-display">AI Camera Model</text>
          <path d={`M744 325 H${mix(744, 1180, beat(0, 1.2, 1.2))}`} stroke="#D4AF5A" strokeWidth="5" />
          <text x="744" y="385" fontSize="38" fill="#F6EFDC">How the camera recognises an accident</text>
        </g>
      </g>;
    }}
  </Film>;
}
