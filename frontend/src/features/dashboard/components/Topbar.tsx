import { Bell, Plus, Search } from '../../../shared/components/Icon/icons';
import { useActiveView } from '../hooks/useActiveView';
import { viewTitles } from '../data/nav';

interface TopbarProps {
  onBurgerClick: () => void;
  onNewInvoice: () => void;
}

export function Topbar({ onBurgerClick, onNewInvoice }: TopbarProps) {
  const view = useActiveView();

  return (
    <div className="topbar">
      <button className="burger" onClick={onBurgerClick} aria-label="Abrir menú">
        <span /><span /><span />
      </button>
      <div className="page-title">{viewTitles[view] ?? 'Panel'}</div>
      <div className="search">
        <Search />
        <input type="text" placeholder="Buscar factura, cliente o NIT…" />
      </div>
      <div className="top-right">
        <button className="icon-btn" aria-label="Notificaciones">
          <Bell />
          <span className="dot" />
        </button>
        <button className="btn-new" onClick={onNewInvoice}>
          <Plus />
          <span className="lbl">Nueva factura</span>
        </button>
      </div>
    </div>
  );
}
