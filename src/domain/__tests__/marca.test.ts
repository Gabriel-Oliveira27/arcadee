import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contraste, distancia, paraHex, paraOklch } from '../cores';
import { avisosDasCores, corDoPalco, emDuasLinhas, enderecoDaPeca, lerMarca, MARCA_PADRAO, paletaDa, simboloDaCentral, variaveisDa } from '../marca';

/** As cores com que a central foi desenhada, e os tons que estavam escritos à mão. */
const ORIGINAIS = { principal: '#312783', destaque: '#e30613' };
const A_MAO = {
  tinta: '#1f1960',
  'principal-claro': '#ecebf6',
  'principal-suave': '#dddbf0',
  'principal-lilas': '#a9a1d8',
  'principal-borda': '#8a84c0',
  'principal-medio': '#4b40bd',
  'principal-mesa': '#382d95',
  'principal-escuro': '#2a2172',
  'principal-fundo': '#231b63',
  'principal-abismo': '#17114f',
  noite: '#0a0632',
  'destaque-forte': '#c20510',
  'destaque-escuro': '#b0040e',
  'destaque-claro': '#fdecec',
  'destaque-borda': '#f6d2d4',
  'sobre-destaque': '#ffffff',
  'destaque-texto': '#e30613',
};
/** Pares de todo tipo: claros, escuros, sem cor e iguais. */
const PARES = ['#312783', '#12493a', '#ffd400', '#ff7a00', '#000000', '#ffffff', '#7b8794', '#0b5fff', '#e5007d', '#00a86b'].flatMap((principal, i, todas) => [
  { principal, destaque: todas[(i + 3) % todas.length] },
  { principal, destaque: todas[(i + 2) % todas.length] },
]);

describe('os tons da marca', () => {
  it('com as cores de origem, são os mesmos que estavam à mão', () => {
    expect(paletaDa(ORIGINAIS)).toMatchObject({ ...ORIGINAIS, ...A_MAO });
  });

  it.each(PARES)('com $principal e $destaque, todo texto aparece', (cores) => {
    const p = paletaDa(cores);
    for (const tom of Object.values(p)) expect(tom).toMatch(/^#[0-9a-f]{6}$/);
    expect(contraste(p.principal, '#ffffff')).toBeGreaterThanOrEqual(5.4);
    expect(contraste(p['principal-medio'], '#ffffff')).toBeGreaterThanOrEqual(3);
    expect(contraste(p.tinta, '#ffffff')).toBeGreaterThanOrEqual(7);
    expect(contraste(p.tinta, p['principal-claro'])).toBeGreaterThanOrEqual(7);
    expect(contraste(p.principal, p['principal-claro'])).toBeGreaterThanOrEqual(4.5);
    expect(contraste(p['sobre-destaque'], p.destaque)).toBeGreaterThanOrEqual(3.9);
    expect(contraste(p['destaque-texto'], '#ffffff')).toBeGreaterThanOrEqual(4.4);
    expect(contraste(p['destaque-escuro'], p['destaque-claro'])).toBeGreaterThanOrEqual(4.4);
    // Os fundos rebaixados descem na ordem: um dentro do outro, cada um ainda se vê.
    const luz = ['principal-medio', 'principal-mesa', 'principal', 'principal-escuro', 'principal-fundo', 'noite'].map((t) => paraOklch(p[t as keyof typeof p]).l);
    expect(luz).toEqual([...luz].sort((a, b) => b - a));
  });

  it('a cor principal clara escurece, e a preta clareia até dar para ver o fundo', () => {
    expect(corDoPalco('#312783')).toBe('#312783');
    expect(contraste(corDoPalco('#ffd400'), '#ffffff')).toBeGreaterThanOrEqual(5.4);
    expect(paraOklch(corDoPalco('#000000')).l).toBeGreaterThan(0.2);
  });

  it('avisa quando as cores não vão funcionar como escolhidas', () => {
    expect(avisosDasCores(ORIGINAIS)).toEqual([]);
    expect(avisosDasCores(MARCA_PADRAO)).toEqual([]);
    expect(avisosDasCores({ principal: '#ffd400', destaque: '#e30613' })[0]).toContain('mais escura');
    expect(avisosDasCores({ principal: '#312783', destaque: '#322884' })[0]).toContain('quase iguais');
    expect(avisosDasCores({ principal: '#312783', destaque: '#fefefe' })[0]).toContain('quase branco');
  });

  it('o CSS começa com os tons da marca padrão', () => {
    const css = readFileSync(new URL('../../app/globals.css', import.meta.url), 'utf8');
    const tema = css.slice(css.indexOf('@theme {'), css.indexOf('}', css.indexOf('@theme {')));
    for (const [nome, cor] of Object.entries(variaveisDa(MARCA_PADRAO))) expect(tema).toContain(`${nome}: ${cor};`);
  });

  it('OKLCH vai e volta sem perder a cor', () => {
    for (const cor of ['#312783', '#e30613', '#f2b705', '#000000', '#ffffff', '#7b8794']) expect(distancia(paraHex(paraOklch(cor)), cor)).toBeLessThan(0.005);
  });
});

describe('ler a marca', () => {
  it('vazia ou estragada, é a da central', () => {
    for (const nada of [undefined, null, 'x', 7, [], {}]) expect(lerMarca(nada)).toEqual(MARCA_PADRAO);
    expect(lerMarca({ nome: '   ', principal: 'azul', destaque: '#12', placa: 'sim', imagens: { simbolo: { versao: '../x', largura: 1, altura: 1 }, outra: {} } })).toEqual(MARCA_PADRAO);
  });

  it('fica com o que serve e ignora o resto', () => {
    const simbolo = { versao: 'ab12cd34', largura: 241, altura: 137, redondo: true };
    const marca = lerMarca({ nome: '  Jogos   da Loja ', empresa: 'Loja', principal: '#ABCDEF', destaque: '#123456', placa: true, imagens: { simbolo: { ...simbolo, dados: 'AAAA' } }, hack: 1 });
    expect(marca).toEqual({ nome: 'Jogos da Loja', empresa: 'Loja', principal: '#abcdef', destaque: '#123456', placa: true, imagens: { simbolo } });
    expect(lerMarca({ nome: 'n'.repeat(90) }).nome).toHaveLength(28);
  });

  it('o nome grande se divide em duas linhas parecidas', () => {
    expect(emDuasLinhas('Central de Jogos')).toEqual(['Central', 'de Jogos']);
    expect(emDuasLinhas('Clube de Jogos da Acme')).toEqual(['Clube de', 'Jogos da Acme']);
    expect(emDuasLinhas('Arena')).toEqual(['Arena']);
  });

  it('a prévia não vai para o banco', () => {
    const imagem = { versao: 'ab12cd34', largura: 1, altura: 1, previa: 'data:image/png;base64,AAAA' };
    expect(enderecoDaPeca({ destaque: '#cf430c', imagens: { simbolo: imagem } }, 'simbolo')).toBe(imagem.previa);
    expect(lerMarca({ imagens: { simbolo: imagem } }).imagens.simbolo).toEqual({ versao: 'ab12cd34', largura: 1, altura: 1 });
  });

  it('o endereço da imagem muda quando ela muda, e o do desenho da central, quando a cor muda', () => {
    const imagens = { simbolo: { versao: 'ab12cd34', largura: 1, altura: 1 } };
    expect(enderecoDaPeca({ destaque: '#cf430c', imagens }, 'simbolo')).toBe('/marca/simbolo?v=ab12cd34');
    expect(enderecoDaPeca({ destaque: '#cf430c', imagens }, 'icone')).toBe('/marca/icone?v=cf430c');
    expect(simboloDaCentral(paletaDa(MARCA_PADRAO))).toContain('fill="#cf430c"');
  });
});
