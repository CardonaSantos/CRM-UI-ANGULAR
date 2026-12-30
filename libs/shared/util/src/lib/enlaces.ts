/** Para llamar: solo dígitos y el `+`. Si el texto trae varios números, el primero. */
export const telefonoUrl = (telefono: string): string => `tel:${telefono.split(/[,;/|]/)[0].replace(/[^\d+]/g, '')}`;

/** Abre Google Maps con la ruta hasta el punto. */
export const comoLlegarUrl = (punto: { latitud: number; longitud: number }): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${punto.latitud},${punto.longitud}`;
