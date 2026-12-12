import { describe, expect, it } from 'vitest';
import { SUPLEMENTACAO_DIARIA } from '../../src/dominio/suplementacao';

describe('suplementação diária (D10)', () => {
  it('tem 3 itens e a creatina é 8 g', () => {
    expect(SUPLEMENTACAO_DIARIA).toHaveLength(3);
    const creatina = SUPLEMENTACAO_DIARIA.find((s) => s.nome === 'Creatina');
    expect(creatina?.dose).toBe('8 g');
  });
});
