import { motion, useReducedMotion } from 'motion/react';
import roadImage from '../../../public/images/illustrative-road.jpg';
import { cinemaMove } from '../../components/cinematicMotion';

export function CoverArtwork() {
  const reduced = useReducedMotion();
  return <motion.div className="cover-artwork" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={cinemaMove} aria-hidden="true">
    <img src={roadImage} alt="" />
    <svg viewBox="0 0 700 560" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="cover-wire" x1="0" x2="1">
          <stop offset="0" stopColor="#5ce1ff" stopOpacity="0" />
          <stop offset="1" stopColor="#5ce1ff" stopOpacity=".8" />
        </linearGradient>
      </defs>
      <g stroke="url(#cover-wire)" fill="none" strokeWidth="1.25">
        <path d="M438 216l-166 344m186-344-60 344m74-344 56 344m-41-344 190 344M274 560l198-344L700 528" />
        <path d="M416 261l103 0m-126 47h150m-181 62h218m-260 73h299m-342 86h398" />
        <path d="M501 321h65l29 29v32h-96v-62zm9 9h49l19 19h-68zM577 349h32m-13 34v27m-96-26v26" />
        <path d="M518 270h42l17 17v17h-59zM565 269v-27l52-31h70" />
      </g>
      <g fill="#5ce1ff"><circle cx="617" cy="211" r="3"/><circle cx="500" cy="321" r="3"/><circle cx="552" cy="443" r="3"/></g>
    </svg>
  </motion.div>;
}
