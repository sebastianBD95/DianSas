import { formatCOP } from '../../../../shared/lib/format';

export interface RecentItem {
  id: string;
  avatar: string;
  name: string;
  sub: string;
  amount: number;
}

export function RecentList({ items }: { items: RecentItem[] }) {
  return (
    <div className="mini-list">
      {items.map((it) => (
        <div className="mini-row" key={it.id}>
          <div className="ava">{it.avatar}</div>
          <div className="info">
            <div className="n">{it.name}</div>
            <div className="s">{it.sub}</div>
          </div>
          <div className="amt">{formatCOP(it.amount)}</div>
        </div>
      ))}
    </div>
  );
}
