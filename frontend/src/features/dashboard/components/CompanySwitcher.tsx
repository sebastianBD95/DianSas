import { ChevronDown } from '../../../shared/components/Icon/icons';
import { useEmpresa } from '../context/EmpresaContext';
import { initials } from '../../../shared/lib/format';

const DEMO_NAME = 'Café del Andén S.A.S';
const DEMO_NIT = 'NIT 901.455.302-1';

export function CompanySwitcher() {
  const { empresa } = useEmpresa();

  const name = empresa?.nombre_comercial || empresa?.razon_social || DEMO_NAME;
  const nit = empresa ? `NIT ${empresa.nit}-${empresa.digito_verificacion}` : DEMO_NIT;

  return (
    <div className="company">
      <div className="ava">{initials(name)}</div>
      <div className="meta">
        <div className="nm">{name}</div>
        <div className="nit">{nit}</div>
      </div>
      <span className="chev"><ChevronDown /></span>
    </div>
  );
}
