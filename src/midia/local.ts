import type {EstadoMidia} from './tipos'

export interface DadosVideo {
  mp4: string
  webm?: string
  vtt?: string
  titulo: string
}

export function criarVideo(alvo: HTMLElement, dados: DadosVideo, aoEstado: (e: EstadoMidia) => void) {
  const v = document.createElement('video')
  v.controls = true
  v.playsInline = true
  v.preload = 'auto'
  v.setAttribute('aria-label', dados.titulo)
  if (dados.webm) {
    const s = document.createElement('source')
    s.src = dados.webm
    s.type = 'video/webm'
    v.append(s)
  }
  const mp4 = document.createElement('source')
  mp4.src = dados.mp4
  mp4.type = 'video/mp4'
  v.append(mp4)
  if (dados.vtt) {
    const t = document.createElement('track')
    t.kind = 'captions'
    t.srclang = 'pt'
    t.label = 'Português'
    t.src = dados.vtt
    t.default = true
    v.append(t)
  }
  let terminou = false
  v.addEventListener('play', () => {
    terminou = false
    aoEstado('tocando')
  })
  v.addEventListener('pause', () => {
    if (!terminou) aoEstado('pausada')
  })
  v.addEventListener('ended', () => {
    terminou = true
    aoEstado('fim')
  })
  v.addEventListener('error', () => aoEstado('erro'))
  alvo.replaceChildren(v)
  v.play().catch(() => aoEstado('pausada'))
  return v
}
