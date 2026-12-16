import type midias from '../../conteudo/midias.json'
import {esc} from '../cenas/comum'

export type Midia = (typeof midias)[number]

export const dur = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '')

export function midiaHTML(m: Midia) {
  const titulo = esc(m.titulo)
  if (m.tipo === 'imagem') {
    return `<figure class="midia midia-imagem">
      <div class="midia-quadro" style="--proporcao:4/3"><img src="${m.arquivo}" alt="${titulo}"></div>
      <figcaption><span class="midia-tipo">Imagem de arquivo</span> ${esc(m.fonte)} · <span class="midia-credito">${esc(m.direitos)}</span></figcaption>
    </figure>`
  }
  if (m.tipo === 'video') {
    return `<aside class="midia midia-local" data-sintese="${esc(m.sintese)}">
      <div class="midia-quadro" style="--proporcao:16/9">
        <img src="${m.cartaz}" alt="Ilustração de contexto: ${titulo}">
        <button class="tocar" type="button" data-tipo="local" data-video="${esc(m.arquivo ?? '')}" data-titulo="${titulo}" aria-label="Reproduzir ${titulo}"><b aria-hidden="true">▶</b>Reproduzir<span>${dur(m.segundos)}</span></button>
      </div>
      <p class="midia-legenda"><span class="midia-tipo">Reportagem</span> ${esc(m.fonte)} · ${dur(m.segundos)} · ${esc(m.idioma)}</p>
    </aside>`
  }
  if (m.tipo === 'youtube') {
    const vertical = m.proporcao === '9:16'
    return `<aside class="midia midia-youtube ${vertical ? 'vertical' : ''}" data-sintese="${esc(m.sintese)}">
      <div class="midia-quadro" style="--proporcao:${vertical ? '9/16' : '16/9'}">
        <img src="${m.cartaz}" alt="Ilustração de contexto: ${titulo}">
        <button class="tocar" type="button" data-tipo="youtube" data-video="${m.videoId}" data-titulo="${titulo}" data-segundos="${m.segundos ?? ''}" aria-label="Reproduzir ${titulo}"><b aria-hidden="true">▶</b>Reproduzir<span>${dur(m.segundos)}</span></button>
      </div>
      <p class="midia-legenda"><span class="midia-tipo">${vertical ? 'Shorts' : 'Vídeo online'}</span> ${esc(m.fonte)} · ${dur(m.segundos)} · ${esc(m.idioma)} ${vertical ? '' : `<small>${esc(m.legenda)}</small>`}</p>
    </aside>`
  }
  return `<figure class="midia midia-sintese">
    <div class="midia-quadro" style="--proporcao:16/9"><img src="${m.cartaz}" alt="Imagem de contexto: ${titulo}"><span class="selo-sintese">Síntese</span></div>
    <figcaption>${esc(m.sintese)} <small>${esc(m.fonte)} · ${m.segundos ? dur(m.segundos) : ''} · vídeo não incorporado</small></figcaption>
  </figure>`
}
