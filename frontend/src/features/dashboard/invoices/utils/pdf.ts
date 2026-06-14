import { formatCOP } from '../../../../shared/lib/format';
import { statusMap } from './format';
import type { InvoiceRow } from '../types/invoice.types';

/** Deterministic fake CUFE derived from the invoice id, for demo rows only. */
export function cufeFor(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const hex = (h.toString(16) + 'a3f90b27d6c4e158').slice(0, 24);
  return hex.replace(/(.{4})/g, '$1 ').trim();
}

const STATUS_COLORS: Record<InvoiceRow['status'], { text: string; pill: string; dot: string }> = {
  ok: { text: '#0D4A2F', pill: '#9FD3B5', dot: '#3FBF82' },
  pend: { text: '#B8862A', pill: '#E6C97E', dot: '#E6B23C' },
  rej: { text: '#C0492F', pill: '#E5A290', dot: '#D9694E' },
};

/**
 * Opens a print-ready invoice preview for demo rows that have no real
 * backend-generated PDF. Mirrors the reference design's window.open builder.
 */
export function openDemoInvoicePdf(inv: InvoiceRow): boolean {
  const s = statusMap[inv.status];
  const colors = STATUS_COLORS[inv.status];
  const subtotal = Math.round(inv.amount / 1.19);
  const iva = inv.amount - subtotal;
  const cufe = inv.cufe ?? cufeFor(inv.id);

  const win = window.open('', '_blank', 'width=820,height=1040');
  if (!win) return false;

  win.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${inv.id} · Emite</title>
  <link href="https://fonts.googleapis.com/css2?family=Spectral:wght@400;600;700&family=Hanken+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Hanken Grotesk',sans-serif;color:#1A2620;background:#EDE6D6;padding:36px;line-height:1.5}
    .sheet{max-width:720px;margin:0 auto;background:#FBF8F0;border:1px solid #E3DBC8;border-radius:18px;overflow:hidden}
    .top{background:#0A1C13;color:#EDE7D7;padding:34px 40px;display:flex;justify-content:space-between;align-items:flex-start}
    .logo{font-family:'Spectral',serif;font-weight:700;font-size:28px;color:#fff;display:flex;align-items:center;gap:7px}
    .logo .dot{width:8px;height:8px;border-radius:50%;background:#E6B23C;margin-bottom:14px}
    .top .doc{text-align:right}
    .top .doc .l{font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.1em;color:#9DB0A4;text-transform:uppercase}
    .top .doc .n{font-family:'Spectral',serif;font-size:24px;font-weight:700;color:#fff;margin-top:2px}
    .status{display:inline-flex;align-items:center;gap:7px;margin-top:10px;font-family:'IBM Plex Mono',monospace;font-size:11px;padding:5px 11px;border-radius:999px;background:rgba(237,231,215,.1);color:${colors.pill}}
    .status .d{width:6px;height:6px;border-radius:50%;background:${colors.dot}}
    .meta{display:grid;grid-template-columns:1fr 1fr;gap:22px;padding:30px 40px;border-bottom:1px solid #EDE6D6}
    .meta .k{font-family:'IBM Plex Mono',monospace;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#A39A85}
    .meta .v{font-size:15px;font-weight:600;color:#1A2620;margin-top:3px}
    .meta .v.sm{font-weight:500;font-size:13.5px;color:#5C6B62}
    table{width:100%;border-collapse:collapse}
    thead th{font-family:'IBM Plex Mono',monospace;font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:#A39A85;text-align:left;padding:16px 40px;border-bottom:1px solid #E3DBC8}
    thead th.r,tbody td.r{text-align:right}
    tbody td{padding:16px 40px;font-size:14.5px;border-bottom:1px solid #EDE6D6}
    tbody td .d{color:#5C6B62;font-size:12.5px;margin-top:2px}
    .totals{padding:20px 40px;display:flex;justify-content:flex-end}
    .totals .box{width:260px}
    .totals .tr{display:flex;justify-content:space-between;font-size:14px;color:#5C6B62;padding:6px 0}
    .totals .tr.grand{font-family:'Spectral',serif;font-size:24px;font-weight:700;color:#0A1C13;border-top:1px solid #E3DBC8;margin-top:8px;padding-top:14px}
    .cufe{margin:8px 40px 0;background:#F1EADB;border-radius:10px;padding:14px 16px;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:#7A7058;word-break:break-all}
    .foot{padding:24px 40px 34px;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#5C6B62}
    .foot .pill{font-family:'IBM Plex Mono',monospace;font-size:10px;letter-spacing:.06em;color:#0D4A2F;background:rgba(13,74,47,.08);padding:5px 11px;border-radius:999px}
    .print-bar{max-width:720px;margin:0 auto 18px;display:flex;gap:10px;justify-content:flex-end}
    .print-bar button{font-family:'Hanken Grotesk',sans-serif;font-size:13.5px;font-weight:600;padding:11px 20px;border-radius:10px;border:0;cursor:pointer}
    .print-bar .save{background:#E6B23C;color:#2B1E04}
    .print-bar .close{background:#fff;border:1px solid #E3DBC8;color:#1A2620}
    @media print{.print-bar{display:none}body{background:#fff;padding:0}.sheet{border:0;border-radius:0;max-width:100%}}
  </style></head><body>
    <div class="print-bar">
      <button class="close" onclick="window.close()">Cerrar</button>
      <button class="save" onclick="window.print()">Guardar como PDF</button>
    </div>
    <div class="sheet">
      <div class="top">
        <div>
          <div class="logo">Emite<span class="dot"></span></div>
          <div style="font-family:'IBM Plex Mono',monospace;font-size:11px;color:#9DB0A4;margin-top:10px">Café del Andén S.A.S<br>NIT 901.455.302-1 · Régimen común</div>
        </div>
        <div class="doc">
          <div class="l">Factura electrónica</div>
          <div class="n">${inv.id}</div>
          <div class="status"><span class="d"></span>${s.label}</div>
        </div>
      </div>
      <div class="meta">
        <div><div class="k">Facturar a</div><div class="v">${inv.client}</div><div class="v sm">NIT ${inv.nit}</div></div>
        <div style="text-align:right">
          <div class="k">Fecha de emisión</div><div class="v">${inv.date}</div>
          <div class="k" style="margin-top:12px">Forma de pago</div><div class="v sm">Transferencia</div>
        </div>
      </div>
      <table>
        <thead><tr><th>Descripción</th><th class="r">Valor</th></tr></thead>
        <tbody>
          <tr><td>Servicios facturados<div class="d">Según orden · ${inv.id}</div></td><td class="r">${formatCOP(subtotal)}</td></tr>
        </tbody>
      </table>
      <div class="totals"><div class="box">
        <div class="tr"><span>Subtotal</span><span>${formatCOP(subtotal)}</span></div>
        <div class="tr"><span>IVA (19%)</span><span>${formatCOP(iva)}</span></div>
        <div class="tr grand"><span>Total</span><span>${formatCOP(inv.amount)}</span></div>
      </div></div>
      <div class="cufe">CUFE ${cufe.replace(/\s/g, '')}<br>XML UBL 2.1 firmado digitalmente · Validado ante la DIAN</div>
      <div class="foot"><span>Generado con Emite · emite.co</span><span class="pill">Proveedor Tecnológico habilitado DIAN</span></div>
    </div>
  </body></html>`);
  win.document.close();
  return true;
}
