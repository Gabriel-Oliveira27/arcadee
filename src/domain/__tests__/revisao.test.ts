import { describe, expect, it } from 'vitest';
import { faltamMarcar } from '../revisao';

const cartela = [3, 12, 25, 31, 42, 6, 0, 28];

describe('faltamMarcar', () => {
  it('traz só os da cartela que saíram e não foram marcados', () => {
    expect(faltamMarcar(cartela, new Set([3, 25, 31, 50]), new Set([25]))).toEqual([3, 31]);
  });
  it('fica vazio com tudo marcado ou sem nenhum número na cartela', () => {
    expect(faltamMarcar(cartela, new Set([3, 25]), new Set([3, 25]))).toEqual([]);
    expect(faltamMarcar(cartela, new Set([50]), new Set())).toEqual([]);
  });
  it('não conta a casa livre, nem um número marcado que ainda não saiu', () => {
    expect(faltamMarcar(cartela, new Set([0, 12]), new Set([42]))).toEqual([12]);
  });
});
