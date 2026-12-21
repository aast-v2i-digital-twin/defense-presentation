import { useEffect, useRef, useState } from 'react';
import { init, use as registerECharts } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, MarkLineComponent, MarkAreaComponent, MarkPointComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';

registerECharts([LineChart, GridComponent, MarkLineComponent, MarkAreaComponent, MarkPointComponent, TooltipComponent, SVGRenderer]);
const threshold = 0.717;

export default function SignalPlot() {
  const [event, setEvent] = useState(true);
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chart = init(element.current!, undefined, { renderer: 'svg' });
    const line = Array.from({ length: 61 }, (_, index) => {
      const time = index / 10;
      const normal = 0.27 + 0.055 * Math.sin(index * 0.6);
      const spike = event && index >= 22 && index <= 29 ? 0.58 * Math.sin((index - 21) * Math.PI / 9) : 0;
      return [time, +(normal + spike).toFixed(3)];
    });
    const trigger = line.find(([time, value]) => time >= 2 && value >= threshold);
    chart.setOption({
      animation: false,
      grid: { left: 46, right: 22, top: 26, bottom: 35 },
      tooltip: { trigger: 'axis', valueFormatter: (value: unknown) => String(value) + ' g' },
      xAxis: { type: 'value', min: 0, max: 6, axisLabel: { color: '#9FB0CC', formatter: '{value} s' }, splitLine: { show: false } },
      yAxis: { type: 'value', min: 0, max: 1, axisLabel: { color: '#9FB0CC', formatter: '{value} g' }, splitLine: { lineStyle: { color: '#263c5e' } } },
      series: [{
        type: 'line', data: line, showSymbol: false, lineStyle: { color: '#5CE1FF', width: 3 },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: '#FFC079' }, label: { formatter: '0.717 g', position: 'insideEndTop' }, data: [{ yAxis: threshold }] },
        markArea: trigger ? { silent: true, itemStyle: { color: 'rgba(255,192,121,.14)' }, label: { color: '#FFC079', position: 'insideTop' }, data: [[{ name: '2 s cooldown', xAxis: trigger[0] }, { xAxis: trigger[0] + 2 }]] } : undefined,
        markPoint: trigger ? { symbol: 'circle', symbolSize: 13, itemStyle: { color: '#FF7988' }, label: { show: false }, data: [{ name: 'Trigger', coord: trigger }] } : undefined,
      }],
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(element.current!);
    return () => { observer.disconnect(); chart.dispose(); };
  }, [event]);
  return <div className="signal">
    <div className="button-row">
      <button aria-pressed={event} onClick={() => setEvent(true)}>Candidate event</button>
      <button aria-pressed={!event} onClick={() => setEvent(false)}>Ordinary movement</button>
    </div>
    <div ref={element} className="signal-chart" role="img" aria-label={event ? 'Illustrative signal crossing the 0.717 g threshold followed by a two-second cooldown' : 'Illustrative ordinary movement below the threshold'} />
  </div>;
}
