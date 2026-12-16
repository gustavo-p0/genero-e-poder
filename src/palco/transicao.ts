import type {recursos} from './recursos'

export function transicao(fundo: HTMLElement, canvas: HTMLCanvasElement) {
  let frame = 0
  let lentos = 0
  let foto = fundo.querySelector('img') as HTMLImageElement
  return (motor: ReturnType<typeof recursos> | null, arquivo: string, escala: number, direcao: number, ms: number, pronto: () => void) => {
    cancelAnimationFrame(frame)
    canvas.hidden = true
    const nova = foto.getAttribute('src') !== arquivo
    const dobra = nova && ms > 0 && motor && foto.naturalWidth > 0
    if (dobra) motor.preparar(foto,direcao)
    if (nova) {
      const img = new Image()
      img.alt = ''
      img.src = arquivo
      foto.replaceWith(img)
      foto = img
    }
    foto.style.transitionDuration = !nova && ms ? `${ms}ms` : '0ms'
    foto.style.transform = `scale(${escala})`
    if (!ms) return pronto()
    const inicio = performance.now()
    let anterior = inicio
    const avancar = (agora:number) => {
      const t = Math.min(1,Math.max(0,(agora-inicio)/ms))
      if (t === 1) {
        canvas.hidden = true
        pronto()
        return
      }
      if (dobra) {
        if (agora-anterior>32 && ++lentos===6) motor.reduzir()
        anterior = agora
        motor.render(t*t*(3-2*t))
        canvas.hidden = false
      }
      frame=requestAnimationFrame(avancar)
    }
    avancar(inicio)
  }
}
