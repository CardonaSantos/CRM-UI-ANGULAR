import { opcionesDePlan } from './plan-datos';

const plan = (id: number, estado: 'ACTIVO' | 'INACTIVO' = 'ACTIVO') => ({ id, nombre: `Plan ${id}`, velocidad: null, precio: 100, estado });
const perfil = (servicioInternetId: number, mikrotikRouterId = 1) => ({
  id: servicioInternetId,
  codigoPerfil: `PF${servicioInternetId}`,
  mikrotikRouterId,
  servicioInternetId,
  mikrotikRouter: { id: mikrotikRouterId, nombre: 'Router' },
});

describe('cambio de plan', () => {
  it('ofrece solo planes activos con perfil en el router de la cuenta', () => {
    const opciones = opcionesDePlan([plan(1), plan(2), plan(3, 'INACTIVO'), plan(4)], [perfil(1), perfil(2, 9), perfil(3), perfil(4)], 1, 4);

    expect(opciones.map((o) => o.value)).toEqual([1, 4]);
    expect(opciones[1].label).toBe('Plan 4 (actual)');
  });
});
