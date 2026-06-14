import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './Button';
import './SiteNav.css';

interface SiteNavProps {
  active?: 'precios';
}

export function SiteNav({ active }: SiteNavProps) {
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`nav${solid ? ' solid' : ''}`}>
        <div className="wrap nav-inner">
          <Link to="/" className="logo">Emite<span className="dot"></span></Link>
          <nav className="nav-links">
            <Link to="/#features">Características</Link>
            <Link to="/precios" className={active === 'precios' ? 'active' : ''}>Precios</Link>
            <Link to="/#steps">Cómo funciona</Link>
            <Link to="/#faq">FAQ</Link>
          </nav>
          <div className="nav-right">
            <Link to="/login" className="nav-login">Iniciar sesión</Link>
            <Button to="/login" variant="primary">Empezar gratis</Button>
            <button className="burger" aria-label="Menú" onClick={() => setMenuOpen((v) => !v)}>
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>
      <div className={`mobile-menu${menuOpen ? ' show' : ''}`}>
        <Link to="/#features" onClick={() => setMenuOpen(false)}>Características</Link>
        <Link to="/precios" onClick={() => setMenuOpen(false)}>Precios</Link>
        <Link to="/#steps" onClick={() => setMenuOpen(false)}>Cómo funciona</Link>
        <Link to="/#faq" onClick={() => setMenuOpen(false)}>FAQ</Link>
        <Link to="/login" className="btn btn-primary" onClick={() => setMenuOpen(false)}>Empezar gratis</Link>
      </div>
    </>
  );
}
