import { inject } from '@angular/core';
import {
  QueryClient,
  injectMutation,
  injectQuery,
  keepPreviousData,
} from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { CampanasApi } from './campanas.api';
import type { DestinatariosQuery, NuevaCampania } from './campanas.models';
import { PlantillasWhatsappApi } from './whatsapp.api';
import type { Plantilla } from './whatsapp.models';
import { plantillasWaKeys } from './whatsapp.queries';

export const campanasKeys = {
  all: ['whatsapp-campanas'] as const,
  destinatarios: (query: DestinatariosQuery) =>
    [...campanasKeys.all, 'destinatarios', query] as const,
  tarifas: () => [...campanasKeys.all, 'tarifas'] as const,
};

/** Tope de páginas de Meta que se recorren para llenar el selector. */
const PAGINAS_MAXIMAS = 10;

/** Todas las aprobadas, juntando las páginas por cursor. */
export function injectPlantillasAprobadas() {
  const api = inject(PlantillasWhatsappApi);
  return injectQuery(() => ({
    queryKey: [...plantillasWaKeys.all, 'aprobadas'],
    queryFn: async () => {
      const todas: Plantilla[] = [];
      let after: string | undefined;
      for (let i = 0; i < PAGINAS_MAXIMAS; i++) {
        const pagina = await lastValueFrom(
          api.lista({ status: 'APPROVED', limit: 100, after }),
        );
        todas.push(...pagina.data);
        after = pagina.meta.siguiente ?? undefined;
        if (!after) break;
      }
      return todas;
    },
  }));
}

export function injectDestinatarios(query: () => DestinatariosQuery) {
  const api = inject(CampanasApi);
  return injectQuery(() => ({
    queryKey: campanasKeys.destinatarios(query()),
    queryFn: () => lastValueFrom(api.destinatarios(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectTarifasCampania() {
  const api = inject(CampanasApi);
  return injectQuery(() => ({
    queryKey: campanasKeys.tarifas(),
    queryFn: () => lastValueFrom(api.tarifas()),
    staleTime: 5 * 60_000,
    retry: false,
  }));
}

/** Sin reintentos: repetir un envío escribiría dos veces a los clientes. */
export function injectEnviarCampania() {
  const api = inject(CampanasApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (body: NuevaCampania) => lastValueFrom(api.enviar(body)),
    retry: false,
    onSettled: () => client.invalidateQueries({ queryKey: campanasKeys.all }),
  }));
}
