import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { PlantillaCreatePage } from './pages/plantilla-create.page';
import { PlantillaDetailPage } from './pages/plantilla-detail.page';
import { PlantillaEditPage } from './pages/plantilla-edit.page';
import { PlantillaListPage } from './pages/plantilla-list.page';

/** Oficina lee; solo administración escribe. */
const escritura = {
  canMatch: [permissionGuard],
  canDeactivate: [unsavedChangesGuard],
  data: { permission: P.PLANTILLAS_CONTRATO_ADMINISTRAR },
};

export const CONTRATOS_ROUTES: Route[] = [
  { path: '', component: PlantillaListPage },
  { path: 'nueva', component: PlantillaCreatePage, ...escritura },
  { path: ':id', component: PlantillaDetailPage },
  { path: ':id/editar', component: PlantillaEditPage, ...escritura },
];
