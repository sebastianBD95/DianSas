import { Link } from 'react-router-dom';
import './SiteFooter.css';

export function SiteFooter() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link to="/" className="logo">Emite<span className="dot"></span></Link>
            <p>Factura electrónica DIAN sin complicaciones, para los negocios reales de Colombia.</p>
          </div>
          <div className="foot-col">
            <h4>Producto</h4>
            <Link to="/#features">Características</Link>
            <Link to="/precios">Precios</Link>
            <a href="#">API &amp; Docs</a>
            <a href="#">Estado del servicio</a>
          </div>
          <div className="foot-col">
            <h4>Empresa</h4>
            <a href="#">Sobre Emite</a>
            <a href="#">Blog</a>
            <a href="#">Clientes</a>
            <a href="#">Contacto</a>
          </div>
          <div className="foot-col">
            <h4>Legal</h4>
            <a href="#">Términos</a>
            <a href="#">Privacidad</a>
            <a href="#">Habilitación DIAN</a>
            <a href="#">Tratamiento de datos</a>
          </div>
        </div>
        <div className="foot-bottom">
          <div className="made">Hecho en Colombia 🇨🇴 · Bogotá</div>
          <div className="socials">
            <a href="#" aria-label="X">
              <svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
            <a href="#" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.5 8h4V24h-4V8zm7.5 0h3.8v2.2h.05c.53-1 1.83-2.2 3.77-2.2 4.03 0 4.78 2.65 4.78 6.1V24h-4v-7.1c0-1.7-.03-3.9-2.38-3.9-2.38 0-2.75 1.86-2.75 3.78V24h-4V8z" /></svg>
            </a>
            <a href="#" aria-label="Instagram">
              <svg viewBox="0 0 24 24"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 01-1.38-.9 3.7 3.7 0 01-.9-1.38c-.16-.43-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 3.5a6.34 6.34 0 100 12.68 6.34 6.34 0 000-12.68zm0 10.46a4.12 4.12 0 110-8.24 4.12 4.12 0 010 8.24zm6.6-10.7a1.48 1.48 0 11-2.96 0 1.48 1.48 0 012.96 0z" /></svg>
            </a>
          </div>
        </div>
        <div className="copy">© 2026 Emite SAS. Todos los derechos reservados. NIT 901.xxx.xxx-x</div>
      </div>
    </footer>
  );
}
