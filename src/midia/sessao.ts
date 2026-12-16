import {barraControles} from './controles'
import type {EstadoMidia} from './tipos'
import {criarYoutube, observarRepeticao} from './youtube'

let limpar: (() => void) | undefined
let alternar: (() => void) | undefined
let medir: (() => {tempo: number; duracao: number}) | undefined

export function pararMidia() {
  limpar?.()
  limpar = undefined
  alternar = undefined
  medir = undefined
}

export function tempoMidia() {
  return medir?.() ?? null
}

export function alternarMidia() {
  if (!alternar) return false
  alternar()
  return true
}

export function prepararMidia(raiz: HTMLElement, aoEstado: (e: EstadoMidia) => void, aoParar: () => void) {
  pararMidia()
  const bloco = raiz.querySelector<HTMLElement>('.midia')
  if (!bloco) {
    aoEstado('nenhuma')
    return
  }
  if (bloco.classList.contains('midia-imagem')) {
    aoEstado('imagem')
    return
  }
  if (bloco.classList.contains('midia-sintese')) {
    aoEstado('sintese')
    return
  }
  const botao = bloco.querySelector<HTMLButtonElement>('.tocar')
  if (!botao) {
    aoEstado('nenhuma')
    return
  }
  aoEstado('pronta')
  let cancelado = false
  let limpeza: (() => void) | undefined
  const aoClicar = async () => {
    botao.removeEventListener('click', aoClicar)
    const quadro = bloco.querySelector<HTMLElement>('.midia-quadro')
    if (!quadro) return
    const tipo = botao.dataset.tipo
    if (tipo === 'local') {
      const video = document.createElement('video')
      video.controls = true
      video.playsInline = true
      video.preload = 'metadata'
      video.src = botao.dataset.video ?? ''
      video.setAttribute('aria-label', botao.dataset.titulo ?? 'Reportagem')
      video.addEventListener('play', () => { if (!cancelado) aoEstado('tocando') })
      video.addEventListener('pause', () => { if (!cancelado && !video.ended) aoEstado('pausada') })
      video.addEventListener('ended', () => { if (!cancelado) aoEstado('fim') })
      video.addEventListener('error', () => { if (!cancelado) aoEstado('erro') })
      limpeza = () => { video.pause(); video.removeAttribute('src'); video.load() }
      medir = () => ({tempo: video.currentTime, duracao: Number.isFinite(video.duration) ? video.duration : 0})
      const tocar = () => { void video.play().catch(() => { if (!cancelado) aoEstado('pausada') }) }
      alternar = () => { if (video.paused) tocar(); else video.pause() }
      quadro.replaceChildren(video)
      bloco.append(barraControles({pausar: () => alternar?.(), reiniciar: () => { video.currentTime = 0; tocar() }, silenciar: () => { video.muted = !video.muted }, parar: aoParar}))
      tocar()
      return
    }
    if (tipo === 'youtube') {
      quadro.innerHTML = '<div class="player-youtube"></div>'
      const alvo = quadro.querySelector<HTMLElement>('.player-youtube')
      if (!alvo) return
      let falhou = false
      let repetiu = false
      const falhar = (codigo?: number) => {
        if (falhou || cancelado) return
        falhou = true
        limpeza?.()
        limpeza = undefined
        alternar = undefined
        medir = undefined
        aoEstado('erro')
        bloco.querySelector('.controles-midia')?.remove()
        const mensagem = document.createElement('p')
        mensagem.className = 'midia-erro'
        mensagem.setAttribute('role', 'status')
        mensagem.textContent = `Vídeo indisponível${codigo ? ` (YouTube ${codigo})` : ''}. ${bloco.dataset.sintese}`
        quadro.replaceChildren(mensagem)
        const voltar = document.createElement('button')
        voltar.type = 'button'
        voltar.className = 'tocar tocar-voltar'
        voltar.textContent = 'Voltar ao cartaz'
        voltar.addEventListener('click', aoParar)
        quadro.append(voltar)
      }
      try {
        const player = await criarYoutube(alvo, botao.dataset.video ?? '', (e, codigo) => {
          if (cancelado) return
          if (e === 'pausada' && repetiu) return
          if (e === 'tocando') repetiu = false
          if (e === 'tocando' && document.activeElement === quadro.querySelector('iframe')) {
            // O passador envia teclas para a janela que está com o foco.
            bloco.querySelector<HTMLButtonElement>('[data-a="pausar"]')?.focus({preventScroll:true})
          }
          if (e === 'erro') falhar(codigo)
          else if (!falhou) aoEstado(e)
        })
        if (cancelado) {
          player.destroy()
          return
        }
        if (falhou) {
          player.destroy()
          return
        }
        const repeticao = bloco.classList.contains('vertical') ? observarRepeticao(player, () => {
          repetiu = true
          aoEstado('fim')
        }) : null
        limpeza = () => {
          repeticao?.parar()
          player.destroy()
        }
        medir = () => ({tempo: player.getCurrentTime(), duracao: player.getDuration()})
        alternar = () => {
          if (player.getPlayerState() === 1) player.pauseVideo()
          else player.playVideo()
        }
        const pausar = () => alternar?.()
        bloco.append(
          barraControles({
            pausar,
            reiniciar: () => {
              repeticao?.reiniciar()
              player.seekTo(0, true)
              player.playVideo()
            },
            silenciar: () => (player.isMuted() ? player.unMute() : player.mute()),
            parar: aoParar,
          }),
        )
        player.playVideo()
      } catch {
        falhar()
      }
    }
  }
  botao.addEventListener('click', aoClicar)
  limpar = () => {
    cancelado = true
    botao.removeEventListener('click', aoClicar)
    limpeza?.()
    limpeza = undefined
  }
}
