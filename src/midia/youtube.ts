import type {EstadoMidia} from './tipos'

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void
  }
}

let promessa: Promise<typeof YT> | undefined

// Alguns Shorts voltam ao início sem enviar ENDED ao player incorporado.
export function observarRepeticao(player: YT.Player, aoFim: () => void) {
  let anterior = 0
  const timer = window.setInterval(() => {
    const duracao = player.getDuration()
    const tempo = player.getCurrentTime()
    if (duracao > 0 && anterior >= duracao - 1.5 && tempo < 1.5 && player.getPlayerState() === 1) {
      player.pauseVideo()
      aoFim()
    }
    anterior = tempo
  }, 200)
  return {reiniciar: () => { anterior = 0 }, parar: () => window.clearInterval(timer)}
}

function carregar(): Promise<typeof YT> {
  if (typeof YT !== 'undefined' && YT.Player) return Promise.resolve(YT)
  if (promessa) return promessa
  promessa = new Promise((resolve, reject) => {
    let encerrado = false
    const anterior = window.onYouTubeIframeAPIReady
    const limpar = () => {
      clearTimeout(prazo)
      if (window.onYouTubeIframeAPIReady === aoCarregar) window.onYouTubeIframeAPIReady = anterior
    }
    const falhar = (erro: Error) => {
      if (encerrado) return
      encerrado = true
      limpar()
      promessa = undefined
      reject(erro)
    }
    const aoCarregar = () => {
      if (encerrado) return
      encerrado = true
      limpar()
      anterior?.()
      resolve((window as unknown as {YT: typeof YT}).YT)
    }
    window.onYouTubeIframeAPIReady = aoCarregar
    const prazo = window.setTimeout(() => falhar(new Error('YouTube não respondeu')), 15000)
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.async = true
    s.onerror = () => falhar(new Error('YouTube indisponível'))
    document.head.append(s)
  })
  return promessa
}

export async function criarYoutube(alvo: HTMLElement, videoId: string, aoEstado: (e: EstadoMidia, codigo?: number) => void) {
  const api = await carregar()
  if (!alvo.isConnected) throw new Error('Tela encerrada')
  return new Promise<YT.Player>((resolve, reject) => {
    let encerrado = false
    let player: YT.Player | undefined
    const prazo = window.setTimeout(() => {
      if (encerrado) return
      encerrado = true
      player?.destroy()
      reject(new Error('YouTube não respondeu'))
    }, 8000)
    player = new api.Player(alvo, {
      videoId,
      playerVars: {origin: location.origin, rel: 0, playsinline: 1, hl: 'pt-BR', modestbranding: 1},
      events: {
        onReady: () => {
          if (encerrado) {
            player?.destroy()
            return
          }
          encerrado = true
          clearTimeout(prazo)
          aoEstado('pronta')
          resolve(player as YT.Player)
        },
        onStateChange: (e: YT.OnStateChangeEvent) => {
          const s = e.data
          if (s === api.PlayerState.PLAYING) aoEstado('tocando')
          else if (s === api.PlayerState.PAUSED) aoEstado('pausada')
          else if (s === api.PlayerState.ENDED) aoEstado('fim')
          else if (s === api.PlayerState.CUED) aoEstado('pronta')
        },
        onError: e => {
          if (!encerrado) {
            encerrado = true
            clearTimeout(prazo)
            player?.destroy()
            reject(new Error('Falha no player do YouTube'))
          }
          aoEstado('erro', e.data)
        },
      },
    })
  })
}
