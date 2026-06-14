import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CompanySwitcher } from './CompanySwitcher';
import { LogOut } from '../../../shared/components/Icon/icons';
import { primaryNav, accountNav } from '../data/nav';
import { logout } from '../../auth/api/auth.api';

interface SidebarProps {
  open: boolean;
  onNavigate: () => void;
}

export function Sidebar({ open, onNavigate }: SidebarProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={`sidebar${open ? ' open' : ''}`}>
      <div className="sb-logo">Emite<span className="dot" /></div>

      <CompanySwitcher />

      <div className="nav-label">Principal</div>
      {primaryNav.map((item) => (
        <NavLink
          key={item.id}
          to={item.path}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <item.icon />
          {item.label}
          {item.badge != null && <span className="badge">{item.badge}</span>}
        </NavLink>
      ))}

      <div className="nav-label">Cuenta</div>
      {accountNav.map((item) => (
        <NavLink
          key={item.id}
          to={item.path}
          onClick={onNavigate}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <item.icon />
          {item.label}
        </NavLink>
      ))}

      <div className="sb-spacer" />

      <div className="sb-cta">
        <div className="t">Plan Pro · 2 de 3 empresas</div>
        <div className="d">Facturas ilimitadas y soporte por WhatsApp.</div>
        <Link to="/precios">Administrar plan</Link>
      </div>

      <div className="sb-user">
        <div className="ava">VR</div>
        <div className="meta">
          <div className="nm">Valentina Ríos</div>
          <div className="em">valentina@cafedelanden.co</div>
        </div>
        <button className="out" onClick={handleLogout} aria-label="Cerrar sesión">
          <LogOut />
        </button>
      </div>
    </aside>
  );
}
