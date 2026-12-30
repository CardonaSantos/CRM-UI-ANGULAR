import { formatDate, formatDateTime, formatMoney } from '@nova/app';
import { ESTADO_FACTURA } from '@nova/core/facturacion';
import type { FacturaImpresion } from '../data-access/facturacion.models';
import { nombreCliente, periodoTexto } from './factura-detalle-datos';
import { contactoEmpresa, metodoTexto, nombreArchivo, pagadaDeUna, totalPagado } from './impresion-datos';

/** Las fuentes del PDF solo tienen Latin-1: fuera los espacios especiales de las fechas y lo demás. */
export const textoPdf = (texto: string): string => texto.replace(/[\u00a0\u2000-\u200b\u202f]/g, ' ').replace(/[\u2013\u2014]/g, '-').replace(/[^\n\x20-\x7e\u00a1-\u00ff]/g, '');

const MARGEN = 18;
const ANCHO = 215.9;
const ALTO = 279.4;
const DERECHA = ANCHO - MARGEN;

async function logo(): Promise<string | null> {
  const respuesta = await fetch('logo-nova.png').catch(() => null);
  if (!respuesta?.ok) return null;
  const blob = await respuesta.blob();
  return new Promise((listo) => {
    const lector = new FileReader();
    lector.onload = () => listo(String(lector.result));
    lector.onerror = () => listo(null);
    lector.readAsDataURL(blob);
  });
}

/** El mismo comprobante de la hoja carta, como texto, y a las descargas. */
export async function guardarComprobante(f: FacturaImpresion): Promise<void> {
  const [{ jsPDF }, imagen] = await Promise.all([import('jspdf'), logo()]);
  const pdf = new jsPDF({ unit: 'mm', format: 'letter' });
  let y = MARGEN;

  const escribir = (texto: string, x: number, { tam = 10, negrita = false, derecha = false, ancho = DERECHA - x } = {}) => {
    pdf.setFont('helvetica', negrita ? 'bold' : 'normal').setFontSize(tam);
    const lineas: string[] = pdf.splitTextToSize(textoPdf(texto), ancho);
    pdf.text(lineas, x, y, { align: derecha ? 'right' : 'left' });
    return lineas.length * tam * 0.45;
  };
  const renglon = (texto: string, opciones?: Parameters<typeof escribir>[2]) => {
    if (y > ALTO - MARGEN) {
      pdf.addPage();
      y = MARGEN;
    }
    y += escribir(texto, MARGEN, opciones);
  };
  const linea = () => {
    pdf.setDrawColor(200).line(MARGEN, y, DERECHA, y);
    y += 6;
  };
  const seccion = (titulo: string) => {
    y += 4;
    renglon(titulo, { tam: 9, negrita: true });
    linea();
  };

  if (imagen) pdf.addImage(imagen, 'PNG', MARGEN, MARGEN - 4, 16, 16);
  const izquierda = imagen ? MARGEN + 20 : MARGEN;
  escribir(f.empresa.nombre, izquierda, { tam: 13, negrita: true, ancho: 90 });
  let yEmpresa = y + 5;
  let yDerecha = y;
  for (const [texto, tam, negrita] of [
    ['COMPROBANTE DE PAGO', 13, true],
    [`Factura #${f.id}`, 9, false],
    [periodoTexto(f.periodo), 9, false],
    [(ESTADO_FACTURA[f.estadoFacturaInternet].label ?? f.estadoFacturaInternet).toUpperCase(), 9, true],
  ] as const) {
    y = yDerecha;
    escribir(texto, DERECHA, { tam, negrita, derecha: true, ancho: 90 });
    yDerecha += 5;
  }
  for (const dato of contactoEmpresa(f)) {
    y = yEmpresa;
    yEmpresa += escribir(dato, izquierda, { tam: 9, ancho: 90 });
  }
  y = Math.max(yEmpresa, yDerecha) + 2;
  linea();

  const completa = pagadaDeUna(f);
  renglon(`Cliente: ${nombreCliente(f.cliente)}`);
  renglon(`DPI: ${f.cliente.dpi || '-'}`);
  if (!completa && f.fechaPagoEsperada) renglon(`Vence: ${formatDate(f.fechaPagoEsperada)}`);

  seccion('DETALLE');
  renglon(f.detalleFactura || '-');

  seccion('PAGOS');
  for (const p of f.pagos) {
    const boleta = p.numeroBoleta ? ` · Boleta ${p.numeroBoleta}` : '';
    escribir(formatMoney(p.montoPagado), DERECHA, { negrita: true, derecha: true, ancho: 40 });
    renglon(`${formatDateTime(p.fechaPago)} · ${metodoTexto(p.metodoPago)}${boleta}`, { ancho: DERECHA - MARGEN - 40 });
    y += 1;
  }
  if (!f.pagos.length) renglon('Sin pagos registrados.');

  y += 6;
  const totales: [string, string][] = completa
    ? [['Pagado completo', '']]
    : [
        ['Monto', formatMoney(f.montoPago)],
        ['Pagado', formatMoney(totalPagado(f))],
        ['Saldo', formatMoney(f.saldoPendiente)],
      ];
  for (const [etiqueta, valor] of totales) {
    escribir(valor || etiqueta, DERECHA, { negrita: true, derecha: true, ancho: 80 });
    if (valor) escribir(etiqueta, DERECHA - 60);
    y += 6;
  }

  y += 4;
  linea();
  renglon(`Este documento es un comprobante de pago oficial de ${f.empresa.nombre}.`, { tam: 9 });
  if (f.empresa.telefono) renglon(`Para consultas, comuníquese al ${f.empresa.telefono}.`, { tam: 9 });

  pdf.save(nombreArchivo(f));
}
