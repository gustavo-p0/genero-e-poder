export const MENSAGEM_TELA_UNICA =
  'O navegador não detecta área estendida (tela única ou espelhada). Para proteger as notas, use o roteiro impresso em privado/roteiro-impressao.html.'

export interface MonitorInfo {
  estendido: boolean
  assinatura: string
}

const tela = () => screen as Screen & {isExtended?: boolean}

function assinatura(): string {
  const s = screen as Screen & {availLeft?: number; availTop?: number}
  return [s.width, s.height, s.availLeft ?? 0, s.availTop ?? 0, s.colorDepth, devicePixelRatio].join('x')
}

export interface Protecao {
  readonly revelado: boolean
  readonly motivo: string
  monitor: () => MonitorInfo
  revelar: () => boolean
  cobrir: (motivo?: string) => void
  aoMudar: (fn: () => void) => void
  destruir: () => void
}

/**
 * A janela do apresentador nasce coberta e não guarda o desbloqueio em
 * armazenamento: recarregar, perder a projeção ou mudar o monitor recobre.
 * A revelação exige que o navegador reporte área estendida (segundo monitor).
 */
export function criarProtecao(): Protecao {
  let revelado = false
  let motivo = ''
  let assinaturaRevelada = ''
  const ouvintes = new Set<() => void>()
  const avisar = () => {
    for (const fn of ouvintes) fn()
  }

  const monitor = (): MonitorInfo => ({estendido: tela().isExtended === true, assinatura: assinatura()})

  const cobrir = (novoMotivo = '') => {
    if (!revelado && motivo === novoMotivo) return
    revelado = false
    motivo = novoMotivo
    avisar()
  }

  const verificarMonitor = () => {
    if (revelado && assinatura() !== assinaturaRevelada) {
      cobrir('A configuração de monitores mudou; as notas foram recobertas. Confirme novamente.')
    }
  }

  const aoMudarTela = () => {
    if (!tela().isExtended) {
      if (revelado) cobrir(MENSAGEM_TELA_UNICA)
      return
    }
    verificarMonitor()
  }

  const aoPageHide = () => {
    revelado = false
  }

  window.addEventListener('resize', verificarMonitor)
  window.addEventListener('pagehide', aoPageHide)
  screen.orientation?.addEventListener?.('change', aoMudarTela)

  return {
    get revelado() {
      return revelado
    },
    get motivo() {
      return motivo
    },
    monitor,
    revelar() {
      if (!tela().isExtended) {
        revelado = false
        motivo = MENSAGEM_TELA_UNICA
        avisar()
        return false
      }
      revelado = true
      motivo = ''
      assinaturaRevelada = assinatura()
      avisar()
      return true
    },
    cobrir,
    aoMudar(fn) {
      ouvintes.add(fn)
    },
    destruir() {
      ouvintes.clear()
      window.removeEventListener('resize', verificarMonitor)
      window.removeEventListener('pagehide', aoPageHide)
      screen.orientation?.removeEventListener?.('change', aoMudarTela)
    },
  }
}
