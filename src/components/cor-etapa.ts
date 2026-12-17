import type { Etapa } from '@/domain/jogo';

/** A bolinha ao lado do nome da etapa de um evento. */
export const COR_ETAPA: Record<Etapa, string> = {
  'nao-iniciado': 'bg-principal-borda',
  distribuindo: 'bg-ouro',
  pronto: 'bg-principal',
  sorteando: 'bg-destaque',
  encerrado: 'bg-principal-borda/50',
};
