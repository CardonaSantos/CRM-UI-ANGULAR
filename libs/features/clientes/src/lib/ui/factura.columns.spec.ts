import type { FacturaCliente } from '../data-access/clientes.models';
import { filaFactura, ordenDeCobro } from './factura.columns';

const factura = (id: number, periodo: string, estado: FacturaCliente['estado']) =>
  filaFactura({ id, periodo, estado, monto: 100, fechaEmision: '2026-12-29T00:00:00.000Z', pagos: [] } as unknown as FacturaCliente);

describe('orden de cobro', () => {
  it('pone primero lo que se debe, desde lo más antiguo, y luego el historial desde lo más nuevo', () => {
    const filas = ordenDeCobro([
      factura(1, '202608', 'PAGADA'),
      factura(2, '202704', 'PENDIENTE'),
      factura(3, '202610', 'PAGADA'),
      factura(4, '202611', 'VENCIDA'),
      factura(5, '202609', 'ANULADA'),
      factura(6, '202701', 'PARCIAL'),
    ]);

    expect(filas.map((f) => f.id)).toEqual([4, 6, 2, 3, 5, 1]);
  });
});
