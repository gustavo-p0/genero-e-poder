import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/newsreader/wght.css'
import '@fontsource-variable/newsreader/wght-italic.css'
import './estilos.css'
import {alternarMidia, pararMidia, prepararMidia, tempoMidia} from './midia/sessao'
import type {EstadoMidia} from './midia/tipos'
import {abrirCreditos} from './palco/creditos'
import {telaCheia} from './palco/fullscreen'
import {renderQuadro} from './palco/quadro'
import {recursos} from './palco/recursos'
import {transicao} from './palco/transicao'
import {numeroTela} from './conteudo/compilar'
import {destino, posicao, salvar} from './navegacao/estado'
import {abrirMapa} from './navegacao/mapa'
import {abrirSalto} from './navegacao/salto'
import {criarSincronia, type SincroniaProjecao} from './apresentador/sincronia'
import {teclado, type Comando} from './navegacao/teclas'

const palco = document.getElementById('palco')
if (!palco) throw new Error('Palco ausente')
palco.innerHTML = '<div id="paisagem" aria-hidden="true"><img alt=""><canvas id="grafico" hidden></canvas></div><div id="conteudo"></div>'
function elemento<T extends Element>(raiz: ParentNode, seletor: string): T {
  const el = raiz.querySelector<T>(seletor)
  if (!el) throw new Error(`Elemento ausente: ${seletor}`)
  return el
}
const canvas = elemento<HTMLCanvasElement>(palco, '#grafico')
const conteudo = elemento<HTMLElement>(palco, '#conteudo')

const parametros = new URLSearchParams(location.search)
const querSVG = parametros.get('grafico') === 'svg'
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches
let forcarReduzido = false
let motor: ReturnType<typeof recursos> | null = null

if (!querSVG) {
  try {
    const ctx = canvas.getContext('webgl2', {alpha: true, antialias: true})
    if (ctx) motor = recursos(canvas, ctx)
    else canvas.hidden = true
  } catch {
    motor = null
    canvas.hidden = true
  }
}

let atual = posicao()
let retorno: number | null = null
let token = 0
let estadoMidia: EstadoMidia = 'nenhuma'
let toastTimer: number | undefined
let sincronia: SincroniaProjecao | null = null

const anima = transicao(elemento(palco,'#paisagem'), canvas)

function toast(texto: string) {
  let el = document.getElementById('aviso')
  if (!el) {
    el = document.createElement('p')
    el.id = 'aviso'
    el.className = 'aviso'
    el.setAttribute('role', 'status')
    document.body.append(el)
  }
  el.textContent = texto
  el.classList.add('visivel')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => el?.classList.remove('visivel'), 3200)
}

function publicar() {
  sincronia?.publicar()
}

function mostrar(id: number, opts: {imediato?: boolean} = {}) {
  const meu = ++token
  const direcao = numeroTela(id) < numeroTela(atual) ? -1 : 1
  atual = id
  pararMidia()
  const r = renderQuadro(id)
  const ms = opts.imediato || !motor || reduzido || forcarReduzido ? 0 : 740
  anima(motor, r.foto, r.escala, direcao, ms, () => {
    if (meu === token) palco?.setAttribute('data-estavel', String(id))
  })
  conteudo.className = r.classe
  conteudo.innerHTML = r.html
  conteudo.querySelector('.creditos-atalho')?.addEventListener('click', abrirCreditos)
  if (ms) {
    conteudo.querySelector('.texto')?.animate([
      {opacity:0,transform:`translateY(${direcao * 22}px)`},
      {opacity:1,transform:'none'},
    ],{duration:490,easing:'cubic-bezier(.2,.68,.26,1)'})
  }
  palco?.classList.toggle('descolorir', r.descolorir)
  palco?.setAttribute('data-id', String(id))
  salvar(id)
  prepararMidia(
    conteudo,
    e => {
      if (atual !== id) return
      estadoMidia = e
      publicar()
    },
    () => {
      if (atual === id) mostrar(id, {imediato: true})
    },
  )
  publicar()
}

function navegar(alvo: number, opts: {retorno?: boolean; imediato?: boolean} = {}) {
  const id = destino(atual, alvo)
  if (id === atual) {
    if (opts.retorno) retorno = atual
    return
  }
  retorno = opts.retorno ? atual : null
  mostrar(id, {imediato: opts.imediato})
}

function abrirApresentador() {
  const w = window.open('/apresentador.html', 'genero-apresentador', 'popup=yes,width=980,height=920')
  if (!w) toast('Permita janelas pop-up neste navegador para abrir a janela do apresentador.')
}

function executar(acao: Comando) {
  if (acao === 'avancar' || acao === 'voltar' || acao === 'inicio' || acao === 'fim' || acao === 'reiniciar') {
    const id = destino(atual, acao)
    if (id !== atual) {
      retorno = null
      mostrar(id)
    }
    return
  }
  if (acao === 'retorno') {
    if (retorno !== null && retorno !== atual) {
      const r = retorno
      retorno = null
      mostrar(r)
    }
    return
  }
  if (acao === 'mapa') {
    abrirMapa(id => navegar(id, {retorno: true, imediato: true}))
    return
  }
  if (acao === 'saltar') {
    abrirSalto(id => navegar(id, {retorno: true, imediato: true}))
    return
  }
  if (acao === 'apresentador') {
    abrirApresentador()
    return
  }
  if (acao === 'tela') {
    void telaCheia(document.documentElement)
    return
  }
  if (acao === 'creditos') {
    abrirCreditos()
    return
  }
  if (acao === 'movimento') {
    forcarReduzido = !forcarReduzido
    document.documentElement.classList.toggle('movimento-reduzido', forcarReduzido)
    toast(forcarReduzido ? 'Movimento reduzido ligado.' : 'Movimento reduzido desligado.')
    return
  }
  if (acao === 'midia') {
    conteudo.querySelector<HTMLElement>('.midia .tocar, .midia video, .midia iframe')?.focus()
    return
  }
  if (acao === 'espaco') {
    if (!alternarMidia()) conteudo.querySelector<HTMLButtonElement>('.midia .tocar')?.click()
  }
}

canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault()
  motor = null
  canvas.hidden = true
  palco.classList.add('sem-webgl')
  toast('WebGL indisponível. O palco continua em HTML/SVG.')
})

teclado(executar)

window.addEventListener('hashchange', () => {
  const n = Number(location.hash.slice(1))
  if (Number.isInteger(n) && n >= 1 && n <= 153 && n !== atual) {
    retorno = null
    mostrar(n, {imediato: true})
  }
})

{
  const sync = criarSincronia({
    papel: 'projecao',
    obterEstado: () => ({id: atual, estado: estadoMidia}),
    aoComando: comando => {
      if (comando.acao === 'ir') {
        const n = Number(comando.id)
        if (Number.isInteger(n) && n >= 1 && n <= 153) navegar(n, {retorno: true, imediato: true})
        return
      }
      if (['avancar', 'voltar', 'reiniciar', 'inicio', 'fim', 'retorno', 'midia', 'espaco', 'creditos', 'movimento', 'mapa', 'saltar'].includes(comando.acao)) {
        executar(comando.acao as Comando)
      }
    },
  })
  sincronia = sync
}

window.addEventListener('pagehide', () => {
  pararMidia()
  sincronia?.fechar()
  motor?.liberar()
})

declare global {
  interface Window {
    __sala?: () => Record<string, unknown>
  }
}

window.__sala = () => ({
  id: atual,
  estavel: palco.dataset.estavel === String(atual),
  grafico: !!motor,
  reduzido: reduzido || forcarReduzido,
  midia: estadoMidia,
  tempo: tempoMidia(),
  players: conteudo.querySelectorAll('video, iframe, .player-youtube').length,
  animacoes: typeof document.getAnimations === 'function' ? document.getAnimations().length : 0,
  webgl: motor?.info() ?? null,
})

mostrar(atual, {imediato: true})
