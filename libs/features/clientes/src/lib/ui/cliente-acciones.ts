import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppConfirm, AppToast, type AppMenuItem } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import type { Cliente } from '../data-access/clientes.models';
import { injectEliminarCliente, injectExcluirDelCorte, injectIncluirEnElCorte } from '../data-access/clientes.queries';

/**
 * Menú «⋯» de cada fila. Más acciones (ver, factura, contrato, IP) llegan con la ficha. Las que piden un dato usan un diálogo de motivo que sigue abierto si el servidor rechaza.
 */
export function injectClienteAcciones() {
  const confirm = inject(AppConfirm);
  const router = inject(Router);
  const toast = inject(AppToast);
  const puedeEditar = inject(Authorization).can(CRM_PERMISSION.CLIENTES_EDITAR);
  const excluir = injectExcluirDelCorte();
  const incluir = injectIncluirEnElCorte();
  const eliminar = injectEliminarCliente();

  async function alternarCorte(cliente: Cliente): Promise<void> {
    if (cliente.excluidoDelCorte) {
      const ok = await confirm.ask({
        title: `¿Incluir a ${cliente.nombreCompleto} en el corte?`,
        description: 'Volverá a entrar en los cortes automáticos por mora.',
        confirmLabel: 'Incluir en el corte',
      });
      if (!ok) return;
      try {
        await incluir.mutateAsync(cliente.id);
      } catch {
        return; // El toast con el motivo ya salió.
      }
      toast.success('Cliente incluido en el corte');
      return;
    }
    const motivo = await confirm.askReason({
      title: `Excluir a ${cliente.nombreCompleto} del corte`,
      description: 'No se le cortará el servicio por mora mientras esté excluido.',
      confirmLabel: 'Excluir del corte',
      minLength: 5,
      maxLength: 500,
      action: (texto) => excluir.mutateAsync({ id: cliente.id, motivo: texto }),
    });
    if (motivo) toast.success('Cliente excluido del corte');
  }

  async function borrar(cliente: Cliente): Promise<void> {
    const motivo = await confirm.askReason({
      title: `¿Eliminar a ${cliente.nombreCompleto}?`,
      description: 'Deja de aparecer en las listas. Si todavía tiene acceso vigente, el servidor lo rechaza.',
      confirmLabel: 'Eliminar cliente',
      tone: 'danger',
      optional: true,
      maxLength: 200,
      action: (texto) => eliminar.mutateAsync({ id: cliente.id, body: texto ? { motivo: texto } : {} }),
    });
    if (motivo !== null) toast.success('Cliente eliminado');
  }

  return {
    menu: (cliente: Cliente): readonly AppMenuItem[] => [
      {
        label: 'Editar',
        icon: 'lucidePencil',
        hidden: !puedeEditar,
        run: () => void router.navigate(['/clientes', cliente.id, 'editar']),
      },
      {
        label: cliente.excluidoDelCorte ? 'Incluir en el corte' : 'Excluir del corte',
        icon: 'lucideScissors',
        hidden: !puedeEditar,
        run: () => void alternarCorte(cliente),
      },
      {
        label: 'Eliminar',
        icon: 'lucideTrash2',
        tone: 'danger',
        hidden: !puedeEditar,
        separatorBefore: true,
        run: () => void borrar(cliente),
      },
    ],
  };
}
