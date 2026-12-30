import { telefonoUrl } from './enlaces';

describe('telefonoUrl', () => {
  it('deja dígitos y +, y con varios números en el mismo texto llama al primero', () => {
    expect(telefonoUrl('+502 5555-1234')).toBe('tel:+50255551234');
    expect(telefonoUrl('5555-1234,4444-0000')).toBe('tel:55551234');
    expect(telefonoUrl('5555 1234 / 4444 0000')).toBe('tel:55551234');
  });
});
