import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppCombobox, AppComboboxMulti, AppField, AppGrid } from '@nova/app';
import { RolUsuario } from '@nova/core/auth';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import type { InstalacionFormValue } from './instalacion-form';

/** Un responsable y los apoyos que hagan falta. */
@Component({
  selector: 'nv-instalacion-equipo-campos',
  imports: [AppGrid, AppField, AppCombobox, AppComboboxMulti, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field label="Técnico responsable" for="instalacion-responsable" [field]="f().responsableId">
        <app-combobox inputId="instalacion-responsable" placeholder="Sin asignar" [options]="tecnicos()" [loading]="usuarios.isLoading()" [formField]="f().responsableId" />
      </app-field>
      <app-field label="Apoyo" for="instalacion-apoyo" [field]="f().apoyoIds">
        <app-combobox-multi inputId="instalacion-apoyo" placeholder="Agregar técnicos…" [options]="apoyos()" [formField]="f().apoyoIds" />
      </app-field>
    </app-grid>
  `,
})
export class InstalacionEquipoCampos {
  readonly f = input.required<FieldTree<InstalacionFormValue>>();
  /** Ya asignados: se muestran aunque no estén en el catálogo. */
  readonly asignados = input<readonly { value: number; label: string }[]>([]);

  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly tecnicos = computed(() => {
    const catalogo = (this.usuarios.data() ?? []).filter((u) => u.rol === RolUsuario.TECNICO).map((u) => ({ value: u.id, label: u.nombre }));
    return [...catalogo, ...this.asignados().filter((a) => !catalogo.some((c) => c.value === a.value))];
  });
  protected readonly apoyos = computed(() => this.tecnicos().filter((t) => t.value !== this.f().responsableId().value()));
}
