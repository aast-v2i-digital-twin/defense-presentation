import { useEffect, useRef, useState } from 'react';
import { init, use as registerECharts } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, MarkLineComponent, MarkAreaComponent, MarkPointComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaMove } from '../../components/cinematicMotion';

registerECharts([LineChart, GridComponent, MarkLineComponent, MarkAreaComponent, MarkPointComponent, TooltipComponent, SVGRenderer]);
const threshold = 0.717;

export default function SignalPlot({ step }: { step: number }) {
  const [event, setEvent] = useState(true);
  const reduced = useReducedMotion();
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chart = init(element.current!, undefined, { renderer: 'svg' });
    const raw = Array.from({ length: 601 }, (_, index) => {
      const normal = 0.26 + 0.035 * Math.sin(index * 0.08) + 0.022 * Math.sin(index * 1.5);
      const spike = event ? 0.63 * Math.exp(-(((index - 243) / 19) ** 2)) : 0;
      return normal + spike;
    });
    const line = raw.map((value, index) => {
      const window = raw.slice(Math.max(0, index - 4), index + 1);
      const average = window.reduce((sum, sample) => sum + sample, 0) / window.length;
      return [index / 100, +(step ? average : value).toFixed(3)];
    });
    const trigger = step >= 2 ? line.find(([, value]) => value >= threshold) : undefined;
    chart.setOption({
      animation: false,
      grid: { left: 46, right: 22, top: 26, bottom: 35 },
      tooltip: { trigger: 'axis', valueFormatter: (value: unknown) => String(value) + ' g' },
      xAxis: { type: 'value', min: 0, max: 6, axisLabel: { color: '#9FB0CC', formatter: '{value} s' }, splitLine: { show: false } },
      yAxis: { type: 'value', min: 0, max: 1, axisLabel: { color: '#9FB0CC', formatter: '{value} g' }, splitLine: { lineStyle: { color: '#263c5e' } } },
      series: [{
        type: 'line', data: line, showSymbol: false, lineStyle: { color: '#5CE1FF', width: 3 },
        markLine: step >= 2 ? { silent: true, symbol: 'none', lineStyle: { color: '#FFC079' }, label: { formatter: '0.717 g', position: 'insideEndTop' }, data: [{ yAxis: threshold }] } : undefined,
        markArea: trigger ? { silent: true, itemStyle: { color: 'rgba(255,192,121,.14)' }, label: { color: '#FFC079', position: 'insideTop' }, data: [[{ name: '2 s cooldown', xAxis: trigger[0] }, { xAxis: trigger[0] + 2 }]] } : undefined,
        markPoint: trigger ? { symbol: 'circle', symbolSize: 13, itemStyle: { color: '#FF7988' }, label: { show: false }, data: [{ name: 'Trigger', coord: trigger }] } : undefined,
      }],
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(element.current!);
    return () => { observer.disconnect(); chart.dispose(); };
  }, [event, step]);
  const status = step === 0 ? '100 Hz samples' : step === 1 ? 'Five-sample average' : !event ? 'Below threshold' : step === 2 ? 'Candidate · 2 s cooldown' : 'Candidate sent to camera review';
  return <div className="signal imu-exhibit">
    <div className="imu-track">
      <svg viewBox="0 0 450 108" role="img" aria-label="Illustrative vehicle synchronized with the selected signal step">
        <path d="M15 78h420" stroke="#506889" strokeWidth="2"/>
        <path d="M20 88h410" stroke="#7287a6" strokeDasharray="9 12"/>
        <motion.g initial={false} animate={{ x: [0, 90, 200, 230][step] ?? 0 }} transition={reduced ? { duration: 0 } : cinemaMove}>
          <path d="M17 68V53l14-6 18-19h40l17 17 21 7v16Z" fill="#224e6a" stroke="#5CE1FF" strokeWidth="2" />
          <path d="M44 45l13-13h27l12 13Z" fill="#071022" />
          <circle cx="40" cy="69" r="9" fill="#071022" stroke="#9fb0cc" /><circle cx="103" cy="69" r="9" fill="#071022" stroke="#9fb0cc" />
          <circle cx="73" cy="52" r="4" fill={event && step >= 2 ? '#FF7988' : '#5CE1FF'} />
        </motion.g>
      </svg>
      <strong aria-live="polite" className={event && step >= 2 ? 'warning' : ''}>{status}</strong>
    </div>
    <div className="button-row">
      <button aria-pressed={event} onClick={() => setEvent(true)}>Candidate event</button>
      <button aria-pressed={!event} onClick={() => setEvent(false)}>Ordinary movement</button>
    </div>
    <div ref={element} className="signal-chart" role="img" aria-label={!event ? 'Illustrative ordinary movement below the threshold' : step >= 2 ? 'Illustrative signal crossing the 0.717 g threshold followed by a two-second cooldown' : 'Illustrative acceleration signal'} />
  </div>;
}
