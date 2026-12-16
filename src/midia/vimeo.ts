import midias from '../../conteudo/midias.json'

export interface CandidatoVimeo {
  videoId: string
  dominioPermitido: string
  segundos: number
  autorizado: boolean
}

export interface ResultadoVimeo {
  disponivel: false
  motivo: string
  candidatos: number
}

/**
 * Nenhuma das nove pautas curadas tem conteúdo Vimeo autorizado. O contrato
 * fica registrado para não declarar integração/teste ao vivo sem uma fonte.
 */
export function coberturaVimeo(candidatos: CandidatoVimeo[]): ResultadoVimeo {
  const autorizados = candidatos.filter(
    c => c.autorizado && c.dominioPermitido.length > 0 && c.videoId.length > 0 && c.segundos > 0 && c.segundos <= 300,
  )
  if (autorizados.length > 0) {
    return {
      disponivel: false,
      motivo: 'Há candidato autorizado, mas o player Vimeo sob demanda não foi integrado neste ciclo.',
      candidatos: autorizados.length,
    }
  }
  return {
    disponivel: false,
    motivo: 'Sem conteúdo Vimeo autorizado entre as pautas curadas; nada a reproduzir ou testar ao vivo.',
    candidatos: 0,
  }
}

export const VIMEO_NA_SELECAO = (midias as {tipo: string}[]).some(m => m.tipo === 'vimeo')
