import type { AppToast } from '../feedback/app-toast';

/** ¿Cumple la regla de `<input accept>` ("image/*,.pdf")? */
function acepta(file: File, accept: string): boolean {
  const rules = accept.split(',').map((r) => r.trim().toLowerCase()).filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  return rules.some((r) =>
    r.startsWith('.') ? name.endsWith(r) : r.endsWith('/*') ? file.type.startsWith(r.slice(0, -1)) : file.type === r,
  );
}

/** Deja pasar los archivos de tipo y tamaño permitidos; de cada rechazo avisa. */
export function filtrarArchivos(files: readonly File[], accept: string, maxSizeMb: number, toast: AppToast): File[] {
  const max = maxSizeMb * 1024 * 1024;
  return files.filter((f) => {
    if (f.size > max) toast.error(`"${f.name}" pesa más de ${maxSizeMb} MB`);
    else if (!acepta(f, accept)) toast.error(`"${f.name}" no es un tipo permitido`);
    else return true;
    return false;
  });
}
