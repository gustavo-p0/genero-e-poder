import dados from '../../conteudo/dados.json'
import falas from '../../conteudo/falas.json'
import teoria from '../../conteudo/fontes/teoria.json'
import historia from '../../conteudo/fontes/historia.json'
import midias from '../../conteudo/midias.json'
import ementa from '../../conteudo/ementa.json'
import quadros from '../../conteudo/quadros.json'
import {esc} from '../cenas/comum'
import {pad, telas, ordem} from '../conteudo/compilar'
import type {EstadoMidia} from '../midia/tipos'
import type {ComandoRemoto} from './sincronia'

export type Tela = (typeof telas)[number]
export type Fala = (typeof falas)[number]
export type Midia = (typeof midias)[number]

const rotulos: Record<string, string> = {
  grupo: 'Elaboração do grupo (PUC Minas)',
  camara: dados.camara.fonte,
  camara22: 'Agência Câmara · Eleições de 2022',
  ipu: dados.ipu.fonte,
  unicef: dados.unicef.fonte,
  ibge: dados.ibge.fonte,
  globo56: 'Globoplay · NSC Notícias (2023)',
  globo85: 'Globoplay · Jornal da Globo (2022)',
  globo91: 'Globoplay · Profissão Repórter (2024)',
  globo112: 'Globoplay · Jornal Hoje (2019)',
}
for (const f of [...teoria, ...historia]) rotulos[f.key] = f.label

export const ESTADOS_MIDIA: Record<EstadoMidia, string> = {
  nenhuma: 'sem mídia',
  sintese: 'síntese local (original não incorporado)',
  imagem: 'imagem de arquivo',
  pronta: 'pronta para tocar',
  tocando: 'tocando',
  pausada: 'pausada',
  fim: 'fim da reprodução',
  erro: 'erro de reprodução',
}

export function dadosDaTela(id: number) {
  const tela = telas[id - 1]
  const fala = id === 153 ? ementa.fala : falas[id - 1]
  const quadro = id === 153 ? ementa.quadro : quadros[id - 1]
  return {tela, fala, quadro}
}

export function proximaTela(id: number): Tela | null {
  const proximo=ordem[ordem.indexOf(id)+1]
  return proximo ? telas[proximo-1] : null
}

/** Integrante da próxima tela quando há passagem de fala; senão `null`. */
export function trocaDeIntegrante(id: number): number | null {
  const atual = telas[id - 1]
  const prox = proximaTela(id)
  if (!prox || prox.speaker === atual.speaker) return null
  return prox.speaker
}

export function midiaDaTela(id: number): Midia | undefined {
  return midias.find(m => m.id === id)
}

export function rotulosDasFontes(chaves: string[]): string[] {
  return chaves.map(k => rotulos[k] ?? k)
}

export interface EstadoMesa {
  id: number
  estadoMidia: EstadoMidia
  conectado: boolean
}

export interface ControlesMesa {
  enviar: (comando: ComandoRemoto) => void
  aoCobrir: () => void
}

export interface MesaMontada {
  atualizar: (estado: EstadoMesa) => void
  aguardando: () => void
  limpar: () => void
}

function previa(tela: Tela) {
  const midia = midiaDaTela(tela.id)
  return `<section class="mesa-proxima" aria-label="Próxima tela">
    <p class="mesa-sobretitulo">A seguir</p>
    <p class="mesa-prox-id">Tela ${pad(tela.id)} · Integrante ${tela.speaker} · ${esc(tela.chapter)}</p>
    <h3>${esc(tela.title)}</h3>
    ${tela.sub ? `<p class="mesa-prox-sub">${esc(tela.sub)}</p>` : ''}
    ${midia ? `<p class="mesa-prox-midia">Mídia prevista: ${esc(midia.titulo)} (${esc(midia.tipo)}) — prévia só em texto, sem segundo player.</p>` : ''}
  </section>`
}

function conteudo(estado: EstadoMesa): string {
  const {tela, fala, quadro} = dadosDaTela(estado.id)
  const midia = midiaDaTela(estado.id)
  const proxima = proximaTela(estado.id)
  const troca = trocaDeIntegrante(estado.id)
  const fontes = rotulosDasFontes(tela.sources)
  const cena = `${esc(tela.scene)} · passo ${quadro.passo + 1}`
  const conexao = estado.conectado
    ? '<span class="mesa-chip mesa-ok">Projeção conectada</span>'
    : '<span class="mesa-chip mesa-off">Sem contato com a projeção</span>'
  const desabilitado = estado.conectado ? '' : ' disabled'
  return `<div class="mesa-wrap" data-tela="${tela.id}">
    <header class="mesa-topo">
      <div>
        <p class="mesa-marca">Mesa do apresentador · notas privadas</p>
        <p class="mesa-capitulo">${esc(tela.chapter)}</p>
      </div>
      <div class="mesa-status">
        ${conexao}
        <span class="mesa-chip">Tela <strong>${pad(estado.id)}</strong> / 153</span>
        <button type="button" class="mesa-btn mesa-btn-fantasma" data-cobrir>Cobrir notas</button>
      </div>
    </header>
    <nav class="mesa-controles" aria-label="Controles da projeção">
      <button type="button" class="mesa-btn" data-acao="voltar"${desabilitado}>◀ Anterior</button>
      <button type="button" class="mesa-btn mesa-btn-primario" data-acao="avancar"${desabilitado}>Próximo ▶</button>
      <button type="button" class="mesa-btn" data-acao="inicio"${desabilitado}>Início</button>
      <button type="button" class="mesa-btn" data-acao="reiniciar"${desabilitado}>Reiniciar cena</button>
      <button type="button" class="mesa-btn" data-acao="espaco"${desabilitado}>Iniciar/pausar mídia</button>
      <button type="button" class="mesa-btn mesa-btn-fantasma" data-acao="creditos"${desabilitado}>Créditos na projeção</button>
      <form class="mesa-ir" novalidate>
        <label>Ir para <input name="destino" type="text" inputmode="numeric" autocomplete="off" placeholder="1–153"${desabilitado}></label>
        <button type="submit" class="mesa-btn"${desabilitado}>Ir</button>
      </form>
      <p class="mesa-erro" role="alert"></p>
    </nav>
    <div class="mesa-grade">
      <article class="mesa-atual" aria-label="Tela atual">
        <p class="mesa-sobretitulo">No palco agora</p>
        <p class="mesa-meta">Tela ${pad(tela.id)} · Integrante ${tela.speaker} · ${esc(tela.scene)} · ${cena}</p>
        <h2>${esc(tela.title)}</h2>
        ${tela.sub ? `<p class="mesa-sub">${esc(tela.sub)}</p>` : ''}
        <p class="mesa-conceito"><span>Conceito</span> ${esc(tela.concept)}</p>
        <p class="mesa-midia-info"><span>Mídia</span> ${
          midia
            ? `${esc(midia.titulo)} · ${ESTADOS_MIDIA[estado.estadoMidia]}`
            : 'nenhuma nesta tela'
        }</p>
        ${midia?.sintese ? `<p class="mesa-midia-info"><span>Se a mídia falhar</span> ${esc(midia.sintese)}</p>` : ''}
        <section class="mesa-bloco mesa-fala">
          <h3>Fala</h3>
          <p>${esc(('oral' in fala ? fala.oral : undefined) ?? fala.original)}</p>
        </section>
        <section class="mesa-bloco mesa-notas">
          <h3>Notas privadas</h3>
          <p>${esc(fala.notes)}</p>
        </section>
        <section class="mesa-bloco">
          <h3>Ponte</h3>
          <p>${esc(fala.bridge)}</p>
        </section>
        <section class="mesa-bloco">
          <h3>Direção</h3>
          <p>${esc(fala.direction)}</p>
        </section>
        <section class="mesa-bloco">
          <h3>Fontes</h3>
          <ul>${fontes.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        </section>
      </article>
      <div class="mesa-lado">
        ${troca ? `<p class="mesa-troca" role="status">Passagem de integrante: a próxima fala é do <strong>Integrante ${troca}</strong>.</p>` : ''}
        ${
          proxima
            ? previa(proxima)
            : `<section class="mesa-proxima mesa-fim" aria-label="Fim">
                <p class="mesa-sobretitulo">Fim</p>
                <h3>Última tela.</h3>
                <p class="mesa-prox-sub">Pergunte à turma: “Quantas escolhas já fizemos por ela?”. Os créditos abrem na projeção pela tecla Enter.</p>
              </section>`
        }
        <section class="mesa-atalhos">
          <h3>Atalhos na projeção</h3>
          <p>Setas / PageUp / PageDown: avançar e voltar · Home / End: início e fim · R: reiniciar cena · F: tela cheia · G: ir para tela · M: mapa · V: mídia · Enter em 153: créditos · Backspace: retorno.</p>
          <p class="mesa-privacidade">Esta janela nunca envia notas à projeção. Recarregar, perder a projeção ou trocar o monitor recobre as notas.</p>
        </section>
      </div>
    </div>
  </div>`
}

export function montarMesa(raiz: HTMLElement, controles: ControlesMesa): MesaMontada {
  let ultimo = ''
  const aoClicar = (ev: Event) => {
    const alvo = ev.target as HTMLElement
    const cobrir = alvo.closest('[data-cobrir]')
    if (cobrir) {
      controles.aoCobrir()
      return
    }
    const botao = alvo.closest<HTMLButtonElement>('[data-acao]')
    if (!botao || botao.disabled) return
    controles.enviar({acao: botao.dataset.acao ?? ''})
  }
  const aoEnviar = (ev: Event) => {
    const form = (ev.target as HTMLElement).closest('form.mesa-ir')
    if (!form) return
    ev.preventDefault()
    const entrada = form.querySelector<HTMLInputElement>('input')
    const erro = raiz.querySelector<HTMLElement>('.mesa-erro')
    const n = Number(entrada?.value.trim())
    if (!Number.isInteger(n) || n < 1 || n > 153) {
      if (erro) erro.textContent = 'Escolha um número inteiro de 1 a 153.'
      entrada?.focus()
      return
    }
    if (erro) erro.textContent = ''
    controles.enviar({acao: 'ir', id: ordem[n-1]})
    entrada?.blur()
  }
  raiz.addEventListener('click', aoClicar)
  raiz.addEventListener('submit', aoEnviar)

  return {
    atualizar(estado) {
      const chave = `${estado.id}|${estado.estadoMidia}|${estado.conectado}`
      if (chave === ultimo) return
      ultimo = chave
      const ativo = document.activeElement as HTMLElement | null
      const digitando = ativo && raiz.contains(ativo) && ativo.matches('input')
      const entradaAnterior = digitando ? (ativo as HTMLInputElement).value : ''
      raiz.innerHTML = conteudo(estado)
      if (digitando) {
        const entrada = raiz.querySelector<HTMLInputElement>('.mesa-ir input')
        if (entrada) {
          entrada.value = entradaAnterior
          entrada.focus()
        }
      }
    },
    aguardando() {
      if (ultimo === 'aguardando') return
      ultimo = 'aguardando'
      raiz.innerHTML = `<section class="mesa-espera" role="status">
        <p class="mesa-sobretitulo">Mesa do apresentador</p>
        <h1>Aguardando a projeção</h1>
        <p>Abra a projeção em outra janela ou traga-a para frente. As notas só aparecem depois que a projeção responder. Enquanto isso, use o roteiro impresso.</p>
      </section>`
    },
    limpar() {
      ultimo = ''
      raiz.innerHTML = ''
    },
  }
}
