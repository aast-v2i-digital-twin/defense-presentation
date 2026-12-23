import { motion } from 'motion/react';
import roadImage from '../../public/images/illustrative-road.jpg';

export function TechnicalDiagram({ step }: { step: number }) {
  if (step === 0) return <img className="road-photo" src={roadImage}
    alt="Illustration of a driver approaching a braking vehicle on an urban road at dusk" />;
  return <svg className="road" viewBox="0 0 720 330" role="img" aria-label="Illustrative road scenario showing a braking lead vehicle and an obstructed following view">
    <rect width="720" height="330" fill="#0F1F3F" />
    <path d="M0 72H720M0 262H720" stroke="#4e6280" strokeWidth="18" />
    <rect y="84" width="720" height="166" fill="#1d304a" />
    <path d="M0 167H720" stroke="#9fb0cc" strokeWidth="2" strokeDasharray="28 22" />
    <path d="M0 96H720M0 238H720" stroke="#6a7e9a" strokeWidth="2" />
    <path d="M34 46h70m55 0h72m321 234h131M14 291h130" stroke="#273d60" strokeWidth="2" />
    <path d="M570 91l12 24h-24z" fill="#FFC079" />
    <rect x="625" y="25" width="53" height="23" rx="3" fill="#173956" stroke="#5CE1FF" />
    <text x="651" y="41" textAnchor="middle" fill="#5CE1FF" fontSize="13">RSU</text>
    <path d="M651 49v27" stroke="#5CE1FF" strokeDasharray="3 5" />
    <motion.g initial={{ x: 0 }} animate={{ x: 32 }} transition={{ duration: 0.65 }}>
      <Car x={397} y={105} color="#5CE1FF" braking={step > 0} />
    </motion.g>
    <Car x={230} y={105} color="#d8e1ed" braking={false} />
    <Car x={303} y={185} color="#7c90b1" braking={false} />
    {step > 1 && <g><path d="M310 123l112-29v58z" fill="#FFC079" fillOpacity=".2" stroke="#FFC079" strokeDasharray="5 5" />
      <text x="222" y="56" fill="#FFC079" fontSize="16">Obstructed view</text>
      <path d="M300 63v31" stroke="#FFC079" />
    </g>}
    <text x="22" y="312" fill="#9FB0CC" fontSize="13">Illustrative road scenario</text>
  </svg>;
}

function Car({ x, y, color, braking }: { x: number; y: number; color: string; braking: boolean }) {
  return <g transform={'translate(' + x + ',' + y + ')'}>
    <path d="M8 0H63q16 0 20 12v11Q79 37 63 37H8Q0 34 0 28V9Q0 2 8 0z" fill={color} />
    <path d="M26 4h27l13 5v19l-13 5H26l-7-5V9z" fill="#12223a" />
    <rect x="29" y="8" width="21" height="21" rx="3" fill={color} opacity=".65" />
    <path d="M4 5v7m0 13v7" stroke={braking ? '#ff354c' : '#7c354a'} strokeWidth="4" />
    <path d="M78 6v6m0 13v6" stroke="#f6efdc" strokeWidth="3" />
  </g>;
}
