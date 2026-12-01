import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { ClientesApi } from './clientes.api';
import type { ClientesQuery, EliminarClienteBody } from './clientes.models';

export const clientesKeys = {
  todas: ['clientes'] as const,
  lista: (query: ClientesQuery) => ['clientes', 'lista', query] as const,
};

export function injectClientesList(query: () => ClientesQuery) {
  const api = inject(ClientesApi);
  return injectQuery(() => ({
    queryKey: clientesKeys.lista(query()),
    queryFn: () => lastValueFrom(api.listar(query())),
    placeholderData: keepPreviousData,
  }));
}

/** Al terminar, bien o mal, se vuelve a pedir: un rechazo suele ser porque ya cambió. */
function injectClienteMutation<T, R>(mutationFn: (api: ClientesApi, input: T) => Promise<R>) {
  const api = inject(ClientesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: clientesKeys.todas }),
  }));
}

export function injectExcluirDelCorte() {
  return injectClienteMutation((api, { id, motivo }: { id: number; motivo: string }) => lastValueFrom(api.excluirDelCorte(id, motivo)));
}

export function injectIncluirEnElCorte() {
  return injectClienteMutation((api, id: number) => lastValueFrom(api.incluirEnElCorte(id)));
}

export function injectEliminarCliente() {
  return injectClienteMutation((api, { id, body }: { id: number; body: EliminarClienteBody }) => lastValueFrom(api.eliminar(id, body)));
}
