import { Counter } from './Counter';
import { heroStats } from '../data/landing.content';

export function StatBar() {
  return (
    <div className="statbar">
      {heroStats.map((stat) => (
        <div className="stat reveal" key={stat.id}>
          <div className="num">
            <Counter value={stat.value} decimals={stat.decimals} prefix={stat.prefix} suffix={stat.suffix} />
          </div>
          <div className="lbl">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
