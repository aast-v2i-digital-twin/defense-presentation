import { usePhases } from '../introduction/film';
import './camera.css';

/* One film per slide. Each plays by itself, then holds. */
const FILMS = [
  { id: 'camera-review', duration: 6, label: 'Two frames, 0.2 s apart' },
  { id: 'camera-score', duration: 8, label: 'Six channels into one score' },
  { id: 'camera-alert', duration: 9, label: 'Five of eight frames' },
];
/* Illustrative scores only: they demonstrate the rule, they are not measurements. */
const SCORES = [0.42, 0.81, 0.86, 0.64, 0.79, 0.91, 0.83, 0.74];
const THRESHOLD = 0.77;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number, from: number, length: number) => {
  const u = clamp((t - from) / length);
  return u * u * (3 - 2 * u);
};
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

export function CameraModel({ id }: { id: string }) {
  const index = Math.max(0, FILMS.findIndex((film) => film.id === id));
  const { t, controls } = usePhases([FILMS[index].duration], 0);
  return <div className="cam-film">
    <div className="cam-stage">
      <svg viewBox="0 0 1600 600" role="img" aria-label={`Camera model animation: ${FILMS[index].label}`}>
        {index === 0 && <Capture t={t} />}
        {index === 1 && <Score t={t} />}
        {index === 2 && <Rule t={t} />}
      </svg>
    </div>
    {controls}
    <p className="cam-caption">{caption(index, t)}</p>
  </div>;
}

function caption(index: number, t: number) {
  if (index === 0) return t < 3
    ? 'The camera watches the vehicle ahead. YOLOv8n vehicle localisation is the proposed workflow step.'
    : 'We keep the current frame and the frame 0.2 s earlier, so the model can see what changed.';
  if (index === 1) return t < 3.5
    ? 'Two frames × three colour channels = six channels at 160 × 160.'
    : 'MobileNetV2 (width 0.35) ends in a sigmoid score. TensorFlow Lite export: 558 KB.';
  return t < 6.6
    ? 'A frame counts only when its score reaches 0.77. Scores shown here are illustrative.'
    : 'Five of eight frames reached 0.77: raise one alert, then cool down for 15 s.';
}

/* Road view from the following vehicle, drawn in a 800 x 450 box. gap: 0 = far, 1 = close. */
function RoadView({ gap }: { gap: number }) {
  const s = mix(0.62, 1.15, gap);
  const tilt = mix(0, 9, gap);
  return <g>
    <rect width="800" height="450" fill="#0a1630" />
    <rect width="800" height="190" fill="#14264a" />
    <path d="M330 190 L470 190 L790 450 L10 450 Z" fill="#1b2741" />
    <path d="M400 190 L400 450" stroke="#F6EFDC" strokeWidth="5" strokeDasharray="22 26" opacity=".55" />
    <path d="M330 190 L10 450 M470 190 L790 450" stroke="#D4AF5A" strokeWidth="4" fill="none" />
    <g transform={`translate(470 ${mix(232, 320, gap)}) rotate(${tilt}) scale(${s})`}>
      <rect x="-105" y="-62" width="210" height="105" rx="22" fill="#3a5076" stroke="#9FB0CC" strokeWidth="3" />
      <path d="M-74 -60 L-52 -104 H52 L74 -60 Z" fill="#22365a" stroke="#9FB0CC" strokeWidth="3" />
      <rect x="-92" y="-30" width="44" height="22" rx="6" fill="#FF7988" />
      <rect x="48" y="-30" width="44" height="22" rx="6" fill="#FF7988" />
      <rect x="-90" y="40" width="34" height="22" fill="#071022" />
      <rect x="56" y="40" width="34" height="22" fill="#071022" />
    </g>
  </g>;
}

function Thumb({ x, y, w, gap, label, color }: { x: number; y: number; w: number; gap: number; label: string; color: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <svg width={w} height={w * 9 / 16} viewBox="0 0 800 450"><RoadView gap={gap} /></svg>
    <rect width={w} height={w * 9 / 16} fill="none" stroke={color} strokeWidth="4" />
    <text y={w * 9 / 16 + 34} fontSize="26" fill={color} className="cam-mono">{label}</text>
  </g>;
}

function Capture({ t }: { t: number }) {
  const gap = ease(t, 0, 4.2);
  const first = ease(t, 2.6, 0.7);
  const second = ease(t, 3.6, 0.7);
  const s = mix(0.62, 1.15, gap);
  const cy = mix(232, 320, gap);
  return <g>
    <g transform="translate(20 20)">
      <svg width="996" height="560" viewBox="0 0 800 450">
        <RoadView gap={gap} />
        <g opacity={ease(t, 0.8, 0.5)}>
          <rect x={470 - 125 * s} y={cy - 122 * s} width={250 * s} height={196 * s} fill="none" stroke="#5CE1FF" strokeWidth="3" strokeDasharray="14 8" />
          <text x={470 - 125 * s} y={cy - 130 * s} fontSize="20" fill="#5CE1FF" className="cam-mono">YOLOv8n · proposed</text>
        </g>
      </svg>
      <rect width="996" height="560" fill="none" stroke="#34486A" strokeWidth="2" />
    </g>
    {first > 0 && <Thumb x={mix(20, 1100, first)} y={mix(20, 24, first)} w={mix(996, 420, first)} gap={ease(2.6, 0, 4.2)} label="frame t − 0.2 s" color="#9FB0CC" />}
    {second > 0 && <Thumb x={mix(20, 1100, second)} y={mix(20, 306, second)} w={mix(996, 420, second)} gap={ease(3.6, 0, 4.2)} label="frame t" color="#5CE1FF" />}
  </g>;
}

function Score({ t }: { t: number }) {
  const split = ease(t, 0.8, 1.6);
  const flow = ease(t, 3.2, 1.8);
  const out = ease(t, 5.2, 1.8);
  const channels = ['#FF7988', '#7DE0A8', '#5CE1FF', '#FF7988', '#7DE0A8', '#5CE1FF'];
  const blocks = [300, 250, 205, 165, 130];
  return <g>
    <g opacity={1 - split * 0.75}>
      <Thumb x={30} y={70} w={300} gap={ease(2.6, 0, 4.2)} label="t − 0.2 s" color="#9FB0CC" />
      <Thumb x={30} y={330} w={300} gap={ease(3.6, 0, 4.2)} label="t" color="#5CE1FF" />
    </g>
    <g opacity={split}>
      {channels.map((color, i) => <rect key={i} x={mix(60, 390 + i * 34, split)} y={mix(i < 3 ? 90 : 350, 170 + i * 22, split)}
        width="190" height="190" fill={color} fillOpacity=".22" stroke={color} strokeWidth="3" />)}
      <text x="540" y="555" textAnchor="middle" fontSize="30" fill="#F6EFDC" className="cam-mono">6 × 160 × 160</text>
    </g>
    <g opacity={ease(t, 2.6, 0.6)}>
      {blocks.map((h, i) => {
        const lit = flow * blocks.length >= i + 0.3;
        return <rect key={i} x={790 + i * 62} y={300 - h / 2} width="42" height={h} rx="5"
          fill={lit ? '#1f4a78' : '#12264B'} stroke={lit ? '#5CE1FF' : '#34486A'} strokeWidth="3" />;
      })}
      <text x="935" y="500" textAnchor="middle" fontSize="32" fontWeight="700" fill="#F3D98B">MobileNetV2 0.35</text>
      <text x="935" y="545" textAnchor="middle" fontSize="26" fill="#9FB0CC" className="cam-mono">TFLite · 558 KB</text>
      {flow > 0 && flow < 1 && <circle cx={mix(720, 1100, flow)} cy="300" r="13" fill="#5CE1FF" />}
    </g>
    <g opacity={ease(t, 4.6, 0.6)}>
      <path d="M1150 440 C1270 440 1270 160 1390 160" fill="none" stroke="#34486A" strokeWidth="4" />
      <path d="M1150 440 C1270 440 1270 160 1390 160" fill="none" stroke="#5CE1FF" strokeWidth="7" pathLength="1" strokeDasharray={`${out} 1`} />
      <text x="1270" y="500" textAnchor="middle" fontSize="30" fill="#F3D98B">sigmoid</text>
      <rect x="1460" y="130" width="46" height="340" fill="#0F1F3F" stroke="#34486A" strokeWidth="3" />
      <rect x="1460" y={470 - 340 * 0.84 * out} width="46" height={340 * 0.84 * out} fill="#5CE1FF" />
      <path d={`M1440 ${470 - 340 * THRESHOLD} H1526`} stroke="#FFC079" strokeWidth="5" />
      <text x="1530" y={480 - 340 * THRESHOLD} fontSize="26" fill="#FFC079" className="cam-mono">0.77</text>
      <text x="1483" y="515" textAnchor="middle" fontSize="28" fill="#F6EFDC">score 0–1</text>
    </g>
  </g>;
}

function Rule({ t }: { t: number }) {
  const base = 480;
  const scale = 380;
  const lineY = base - scale * THRESHOLD;
  let hits = 0;
  const bars = SCORES.map((score, i) => {
    const grow = ease(t, 0.5 + i * 0.7, 0.55);
    const hit = score >= THRESHOLD && grow >= 0.98;
    if (hit) hits += 1;
    const x = 80 + i * 130;
    return <g key={i}>
      <rect x={x} y={base - scale} width="90" height={scale} fill="#0F1F3F" />
      <rect x={x} y={base - scale * score * grow} width="90" height={scale * score * grow} fill={hit ? '#FFC079' : '#3a5076'} />
      <text x={x + 45} y={base - scale * score - 14} textAnchor="middle" fontSize="26" fill="#F6EFDC" opacity={grow} className="cam-mono">{score.toFixed(2)}</text>
      <text x={x + 45} y={base + 40} textAnchor="middle" fontSize="24" fill="#9FB0CC" className="cam-mono">{`frame ${i + 1}`}</text>
    </g>;
  });
  const alert = ease(t, 6.6, 0.6);
  const cool = ease(t, 7.2, 1.8);
  return <g>
    {bars}
    <text x="80" y="50" fontSize="30" fill="#F3D98B">Illustrative scores, not measurements</text>
    <path d={`M60 ${lineY} H1100`} stroke="#FF7988" strokeWidth="4" strokeDasharray="16 10" />
    <text x="1110" y={lineY + 9} fontSize="28" fill="#FF7988" className="cam-mono">0.77</text>
    <text x="1370" y="120" textAnchor="middle" fontSize="110" fontWeight="700" fill={hits >= 5 ? '#FFC079' : '#F6EFDC'} className="cam-mono">{`${hits}/8`}</text>
    <text x="1370" y="165" textAnchor="middle" fontSize="28" fill="#9FB0CC">over threshold · needs 5</text>
    <g opacity={alert} transform={`translate(1370 ${330 + (1 - alert) * 20})`}>
      <circle r="112" fill="#071022" stroke="#34486A" strokeWidth="12" />
      <circle r="112" fill="none" stroke="#FF7988" strokeWidth="12" pathLength="1" strokeDasharray={`${1 - cool} 1`} transform="rotate(-90)" />
      <text y="4" textAnchor="middle" fontSize="50" fontWeight="700" fill="#FF7988">ALERT</text>
      <text y="48" textAnchor="middle" fontSize="28" fill="#F6EFDC" className="cam-mono">{`${Math.ceil(15 * (1 - cool))} s`}</text>
      <text y="165" textAnchor="middle" fontSize="28" fill="#F6EFDC">15 s cooldown (sped up)</text>
    </g>
  </g>;
}
