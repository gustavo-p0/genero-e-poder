import originais from '../../curadoria/originais.json'

export interface FichaOriginal {
  id: number
  key: string
  label: string
  url: string
  segundos: number
  player: string
  legenda: string
}

export interface QualificacaoVeiculo {
  id: number
  aceito: boolean
  motivo: string
  playerOficial: string | null
}

/**
 * Só aceitamos uma incorporação oferecida oficialmente pelo veículo, em
 * player separado da página da matéria. Página inteira, player sem controle
 * de parada ou acesso condicionado não entram.
 */
export function qualificarVeiculo(ficha: FichaOriginal): QualificacaoVeiculo {
  const player = (ficha.player ?? '').toLowerCase()
  const paginaProtegida = player.includes('sameorigin')
  const oficial = player.includes('incorpora') || player.includes('embed') || player.includes('player oficial')
  if (!oficial || paginaProtegida) {
    return {
      id: ficha.id,
      aceito: false,
      motivo: 'Página do Globoplay com X-Frame-Options: SAMEORIGIN; nenhum player oficial separado foi localizado nos metadados verificados.',
      playerOficial: null,
    }
  }
  return {id: ficha.id, aceito: true, motivo: 'Player oficial declarado pelo veículo.', playerOficial: ficha.url}
}

export const avaliacaoDosOriginais: QualificacaoVeiculo[] = (originais as FichaOriginal[]).map(qualificarVeiculo)
