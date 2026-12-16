import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/newsreader/wght.css'
import '../estilos.css'
import './apresentador.css'
import {pad} from '../conteudo/compilar'
import {montarMesa} from './mesa'
import {criarProtecao, MENSAGEM_TELA_UNICA} from './privacidade'
import {criarSincronia, type EstadoProjecao} from './sincronia'
import type {EstadoMidia} from '../midia/tipos'

const cobertura = document.getElementById('cobertura') as HTMLElement
const mesaEl = document.getElementById('mesa') as HTMLElement
const monitorEl = document.getElementById('monitor-status') as HTMLElement
const motivoEl = document.getElementById('protecao-motivo') as HTMLElement
const revelarBtn = document.getElementById('revelar') as HTMLButtonElement
const reavaliarBtn = document.getElementById('reavaliar') as HTMLButtonElement
const syncEl = document.getElementById('sincronia-status') as HTMLElement

const protecao = criarProtecao()
let estadoAtual: EstadoProjecao | null = null
let recebidoEm = 0
let sessaoVista = ''
let conectado = false

const sincronia = criarSincronia({
  papel: 'apresentador',
  aoEstado(estado) {
    const mudouSessao = sessaoVista !== '' && estado.sessao !== sessaoVista
    sessaoVista = estado.sessao
    estadoAtual = estado
    recebidoEm = Date.now()
    conectado = true
    if (mudouSessao && protecao.revelado) {
      protecao.cobrir('A projeção foi reiniciada; confirme o monitor privado novamente.')
      return
    }
    atualizar()
  },
})

const mesa = montarMesa(mesaEl, {
  enviar(comando) {
    if (!conectado) return
    sincronia.enviar(comando)
  },
  aoCobrir() {
    protecao.cobrir('Notas recobertas manualmente. Confirme o monitor privado para revelar de novo.')
  },
})

function statusSincronia() {
  if (!estadoAtual) return 'Aguardando contato com a projeção…'
  const tela = pad(estadoAtual.id)
  return conectado
    ? `Projeção conectada · tela ${tela} · mídia: ${estadoAtual.midia.estado}`
    : 'Sem contato com a projeção. As notas ficam recobertas até a projeção responder.'
}

function renderCobertura() {
  const m = protecao.monitor()
  monitorEl.textContent = m.estendido
    ? `Monitor: área estendida detectada (${screen.width}×${screen.height}). Confirme apenas se esta janela estiver no monitor privado.`
    : `Monitor: tela única ou espelhada detectada (${screen.width}×${screen.height}).`
  revelarBtn.disabled = !m.estendido
  motivoEl.textContent = protecao.motivo || (m.estendido ? '' : MENSAGEM_TELA_UNICA)
  syncEl.textContent = statusSincronia()
}

function atualizar() {
  renderCobertura()
  if (!protecao.revelado) {
    cobertura.hidden = false
    mesaEl.hidden = true
    mesa.limpar()
    return
  }
  cobertura.hidden = true
  mesaEl.hidden = false
  if (estadoAtual) {
    mesa.atualizar({
      id: estadoAtual.id,
      estadoMidia: (estadoAtual.midia.estado as EstadoMidia) ?? 'nenhuma',
      conectado,
    })
  } else {
    mesa.aguardando()
  }
}

protecao.aoMudar(atualizar)
revelarBtn.addEventListener('click', () => {
  protecao.revelar()
})
reavaliarBtn.addEventListener('click', () => {
  if (!protecao.monitor().estendido && protecao.revelado) protecao.cobrir(MENSAGEM_TELA_UNICA)
  atualizar()
})

window.setInterval(() => {
  if (conectado && Date.now() - recebidoEm > 10000) {
    conectado = false
    if (protecao.revelado) {
      protecao.cobrir('Sem contato com a projeção; as notas foram recobertas.')
      return
    }
    atualizar()
  }
}, 2000)

window.addEventListener('pagehide', () => {
  sincronia.fechar()
})

atualizar()
