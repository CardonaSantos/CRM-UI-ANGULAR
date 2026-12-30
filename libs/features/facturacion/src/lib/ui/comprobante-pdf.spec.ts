import { textoPdf } from './comprobante-pdf';

describe('comprobante en PDF', () => {
  it('deja el texto en lo que la fuente sabe pintar', () => {
    expect(textoPdf('04:38\u202fp.\u00a0m. — Niño')).toBe('04:38 p. m. - Niño');
  });
});
