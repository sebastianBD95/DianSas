import { Fragment } from 'react';
import { Button } from '../../../shared/components/Button';
import { Check } from '../../../shared/components/Icon/Check';
import { Dash } from '../../../shared/components/Icon/Dash';
import { compareGroups, plans, formatCOP } from '../data/plans';
import type { CompareCell } from '../types/pricing.types';

interface CompareTableProps {
  annual: boolean;
}

function Cell({ cell }: { cell: CompareCell }) {
  if (cell.type === 'check') {
    return (
      <span className="ck">
        <Check />
      </span>
    );
  }
  if (cell.type === 'dash') {
    return <Dash />;
  }
  return <span className="txt">{cell.value}</span>;
}

export function CompareTable({ annual }: CompareTableProps) {
  return (
    <div className="compare-scroll reveal">
      <table className="ctable">
        <thead>
          <tr>
            <th className="feat-col"></th>
            {plans.map((plan) => (
              <th key={plan.id} className={plan.featured ? 'hl' : undefined}>
                <div className="pn">{plan.name}</div>
                <div className="pp">
                  ${formatCOP(annual ? plan.annualPrice : plan.monthlyPrice)}/mes
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {compareGroups.map((group) => (
            <Fragment key={group.title}>
              <tr className="grouprow">
                <td colSpan={4}>{group.title}</td>
              </tr>
              {group.rows.map((row) => (
                <tr key={row.feature}>
                  <td className="feat-col">{row.feature}</td>
                  <td>
                    <Cell cell={row.basico} />
                  </td>
                  <td className="hl">
                    <Cell cell={row.pro} />
                  </td>
                  <td>
                    <Cell cell={row.empresa} />
                  </td>
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="feat-col"></td>
            <td>
              <Button to="/login" variant="ghost">Elegir Básico</Button>
            </td>
            <td className="hl">
              <Button to="/login" variant="primary">Elegir Pro</Button>
            </td>
            <td>
              <Button to="/login" variant="ghost">Elegir Empresa</Button>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
