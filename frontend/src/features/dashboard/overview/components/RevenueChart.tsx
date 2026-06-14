import { useEffect, useState } from 'react';
import { chartData } from '../data/chart.data';

export function RevenueChart() {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="chart">
      {chartData.map((d) => (
        <div className="bar-col" key={d.m}>
          <div className="bar-stack">
            <div className="bar pend" style={{ height: animated ? `${d.pend * 1.7}px` : 0 }}></div>
            <div className="bar paid" style={{ height: animated ? `${d.paid * 1.7}px` : 0 }}></div>
          </div>
          <span className="m">{d.m}</span>
        </div>
      ))}
    </div>
  );
}
