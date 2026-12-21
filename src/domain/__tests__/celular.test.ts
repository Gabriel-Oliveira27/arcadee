import { describe, expect, it } from 'vitest';
import { chaveDoCelular, gruposDeCelular, livresNoCelular, mesmoNome, tracosValidos } from '../celular';

const cartela = (id: string, codigo: number, origem: string | null, aparelho: string | null, extras = 0) => ({ id, codigo, origem, aparelho, extras });

describe('uma cartela por celular', () => {
  it('só aceita traços curtos e simples', () => {
    expect(tracosValidos('android|360x800|3|8|5|America/Sao_Paulo')).toBe('android|360x800|3|8|5|America/Sao_Paulo');
    for (const t of ['', 'abc', 'a'.repeat(201), '<script>', 12, null, undefined]) expect(tracosValidos(t)).toBeNull();
  });

  it('o celular é a origem e o aparelho juntos', () => {
    expect(chaveDoCelular({ origem: 'ip', aparelho: 'ap' })).toBe('ip:ap');
    expect(chaveDoCelular({ origem: 'ip', aparelho: null })).toBeNull();
    expect(chaveDoCelular({ origem: null, aparelho: 'ap' })).toBeNull();
  });

  it('cada celular pega uma, mais as que foram liberadas', () => {
    expect(livresNoCelular([])).toBe(1);
    expect(livresNoCelular([{ extras: 0 }])).toBe(0);
    expect(livresNoCelular([{ extras: 1 }])).toBe(1);
    expect(livresNoCelular([{ extras: 1 }, { extras: 0 }])).toBe(0);
    expect(livresNoCelular([{ extras: 0 }, { extras: 0 }])).toBe(0);
  });

  it('agrupa as cartelas do mesmo celular', () => {
    const g = gruposDeCelular([
      cartela('a', 1, 'ip1', 'x'),
      cartela('b', 2, 'ip1', 'y'),
      cartela('c', 3, 'ip1', 'x', 1),
      cartela('d', 4, null, 'x'),
      cartela('e', 5, 'ip2', 'x'),
    ]);
    // A 1 e a 3 dividem o celular: a liberação já foi usada pela 3.
    expect(g.get('a')).toEqual({ outras: [3], livres: 0 });
    expect(g.get('c')).toEqual({ outras: [1], livres: 0 });
    // Mesmo IP, aparelho diferente: outro celular atrás do mesmo roteador.
    expect(g.get('b')).toEqual({ outras: [], livres: 0 });
    // Sem origem, não entra em grupo.
    expect(g.get('d')).toEqual({ outras: [], livres: 0 });
    expect(g.get('e')).toEqual({ outras: [], livres: 0 });
    // Liberada e ainda não usada.
    expect(gruposDeCelular([cartela('f', 6, 'ip3', 'x', 1)]).get('f')).toEqual({ outras: [], livres: 1 });
  });

  it('o mesmo nome escrito de outro jeito é a mesma pessoa', () => {
    expect(mesmoNome('Maria Souza', 'maria  souza')).toBe(true);
    expect(mesmoNome('João', 'joao')).toBe(true);
    expect(mesmoNome('Ana-Clara', 'ana clara')).toBe(true);
    expect(mesmoNome('Maria', 'Mariana')).toBe(false);
    expect(mesmoNome('🎉', '🎊')).toBe(false);
  });
});
