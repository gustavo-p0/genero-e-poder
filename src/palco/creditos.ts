import historia from '../../conteudo/fontes/historia.json'
import teoria from '../../conteudo/fontes/teoria.json'
import dados from '../../conteudo/dados.json'
import acervo from '../../conteudo/acervo.json'
import midias from '../../conteudo/midias.json'
import {esc} from '../cenas/comum'
import {dur} from '../midia/html'

let dlg: HTMLDialogElement | null = null

const link = (url: string, texto?: string) =>
  url
    ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(texto ?? url)}</a>${texto ? `<small class="url">${esc(url)}</small>` : ''}`
    : ''

function obra(label: string, url: string) {
  return `<li><p>${esc(label)}</p>${link(url)}</li>`
}

function montar() {
  dlg = document.createElement('dialog')
  dlg.id = 'creditos'
  dlg.className = 'creditos'
  dlg.setAttribute('aria-labelledby', 'creditos-titulo')
  const obras = [...teoria.filter(f => f.key !== 'grupo'), ...historia]
  const dadosLista = [
    `<li><p><strong>Câmara dos Deputados.</strong> ${esc(dados.camara.fonte)} · 2022 e 2026.</p>${link(dados.camara.url)}${link(dados.camara.anterior)}</li>`,
    `<li><p><strong>IPU.</strong> ${esc(dados.ipu.fonte)}.</p>${link(dados.ipu.url)}</li>`,
    `<li><p><strong>UNICEF.</strong> ${esc(dados.unicef.fonte)}.</p>${link(dados.unicef.url)}</li>`,
    `<li><p><strong>IBGE.</strong> ${esc(dados.ibge.fonte)}.</p>${link(dados.ibge.url)}</li>`,
  ]
  const midiasLista = midias.map(m => {
    const endereco = m.url ? link(m.url, m.tipo === 'youtube' || m.tipo === 'sintese' ? m.url : undefined) : ''
    return `<li><p><strong>${esc(m.titulo)}</strong> · ${esc(m.fonte)}${m.segundos ? ` · ${dur(m.segundos)}` : ''} · ${esc(m.idioma)} · <em>${esc(m.estado)}</em></p><p class="credito-nota">${esc(m.sintese)}</p>${endereco}</li>`
  })
  const acervoLista = acervo.map(a => `<li><p>${esc(a.label)} · ${esc(a.license)}</p>${link(a.url, a.url.replace('https://commons.wikimedia.org/wiki/File:', 'Commons: File:'))}</li>`)
  dlg.innerHTML = `<div class="creditos-conteudo">
    <header class="creditos-topo">
      <h2 id="creditos-titulo">Referências e créditos</h2>
      <button type="button" class="fechar" data-fechar aria-label="Fechar créditos">Fechar</button>
    </header>
    <p class="creditos-intro">Consulta: 16 dez. 2026. As referências podem ser lidas sem conexão. Os links externos exigem internet.</p>
    <section>
      <h3>Pergunta e elaboração</h3>
      <p>“Como a diferença se transforma em desigualdade?” Questões de debate, exemplos hipotéticos, paráfrases e sínteses interpretativas: elaboração do grupo. PUC Minas · Antropologia e Ética. Os Shorts de Lu Monteiro e Jailine Nunes são exemplos de publicações sobre trabalho doméstico. As hipóteses financeiras do debate não descrevem a vida das autoras.</p>
    </section>
    <section>
      <h3>Teoria e história</h3>
      <ul class="creditos-lista">${obras.map(o => obra(o.label, o.url)).join('')}</ul>
    </section>
    <section>
      <h3>Dados e reportagens</h3>
      <ul class="creditos-lista">${dadosLista.join('')}</ul>
    </section>
    <section>
      <h3>Mídias nas telas</h3>
      <p class="credito-nota">As reportagens do Globoplay (56, 85, 91 e 112) aparecem como sínteses locais porque as páginas impedem a incorporação. Os vídeos 9, 46, 130 e 131 usam o player oficial do YouTube. Os cartazes de contexto e as sínteses podem ser consultados sem rede.</p>
      <ul class="creditos-lista">${midiasLista.join('')}</ul>
    </section>
    <section>
      <h3>Acervo de imagens</h3>
      <p>Os fundos fotográficos são ilustrações de contexto. As salas de aula não retratam as estudantes da reportagem. O plenário fotografado em 2015 não registra a eleição de 2026. Recortes, enquadramento e tratamento de cor para esta projeção. ${link('https://unsplash.com/license','Licença das fotos do Unsplash')}</p>
      <ul class="creditos-lista">${acervoLista.join('')}</ul>
    </section>
    <section>
      <h3>Notas de conferência</h3>
      <ul class="notas">
        <li><strong>Silvera / Silveira.</strong> A p. 222 do artigo de Costa et al. imprime “Clara Maria Holanda Silvera”; o roteiro da disciplina e outra publicação da autora usam “Silveira”. Mantivemos a grafia da fonte citada e registramos a divergência.</li>
        <li><strong>Beauvoir.</strong> A tela 18 é uma paráfrase da leitura do grupo, não uma citação literal. Não foi possível conferir a página da tradução brasileira; o original é de 1949.</li>
        <li><strong>Recortes.</strong> 109 de 513 cadeiras = 21,2%; 90 em 2022 e acréscimo de 19 cadeiras; crescimento relativo de 21,1% é diferente do acréscimo de 19. IPU: 27,5% em 1º de janeiro de 2026, arco de 99°; 43.995 assentos e 12.082 mulheres. UNICEF: mais de 2,6 milhões de meninas sem acesso ao ensino secundário desde 2021 (comunicado de 14 ago. 2026). IBGE: 21,3 e 11,7 horas semanais, 14 anos ou mais, diferença de 9,6 h (9 h 36 min).</li>
        <li><strong>História.</strong> Os retratos e panfletos são imagens de arquivo com crédito e licença; o trailer é uma dramatização de 2015 e não um registro da época. As imagens não identificam pessoas da turma.</li>
      </ul>
    </section>
    <footer class="creditos-rodape"><p>PUC Minas · Filosofia — Antropologia e Ética · Prof.ª Renata Flecha</p></footer>
  </div>`
  document.body.append(dlg)
  dlg.querySelector('[data-fechar]')?.addEventListener('click', () => dlg?.close())
  dlg.addEventListener('click', e => {
    if (e.target === dlg) dlg?.close()
  })
}

export function abrirCreditos() {
  if (!dlg) montar()
  if (!dlg || dlg.open) return
  dlg.showModal()
  dlg.querySelector<HTMLButtonElement>('[data-fechar]')?.focus()
}
