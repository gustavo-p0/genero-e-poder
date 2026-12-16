import midias from '../../conteudo/midias.json'
import quadros from '../../conteudo/quadros.json'
import ementa from '../../conteudo/ementa.json'
import {esc} from '../cenas/comum'
import {enquadrar} from '../cenas/index'
import {midiaHTML} from '../midia/html'
import {telas, type Tela} from '../conteudo/compilar'


const curtas: Record<string, string> = {
  autonomia: 'ONU Mulheres',
  beauvoir: 'Beauvoir, 1949 · paráfrase',
  br: 'Câmara dos Deputados',
  brinquedos: 'BBC Stories',
  camara: 'Agência Câmara, 2026',
  camara22: 'Agência Câmara, 2022',
  costa: 'Costa et al., 2012',
  festa: 'BBC News, 2019',
  filme: 'Universal Pictures Brasil',
  fr: 'Élysée',
  globo112: 'Globoplay, 2019',
  globo56: 'Globoplay, 2023',
  globo85: 'Globoplay, 2022',
  globo91: 'Globoplay, 2024',
  grupo: 'Elaboração do grupo',
  hirata: 'Hirata e Kergoat, 2007',
  ibge: 'IBGE · PNAD 2022',
  ipu: 'IPU, 2026',
  olympe: 'BnF',
  onu: 'ONU Mulheres',
  scott: 'Scott, 1995',
  sufragio: 'UK Parliament',
  terror: 'Histoire par l’image',
  trad: 'BBC Stories',
  tse: 'TSE',
  uk: 'UK Parliament',
  unicef: 'UNICEF, 2026',
}


function fonte(tela: Tela) {
  if (tela.id === 1) return 'Filosofia  ·  Prof.ª Renata Flecha'
  if (tela.id === 18) return 'Beauvoir, 1949 · paráfrase'
  if (tela.id >= 149) return ''
  if (tela.id >= 113 && tela.id <= 118) return 'IBGE · PNAD Contínua 2022 · Brasil · 14 anos ou mais'
  if (tela.id >= 71 && tela.id <= 75) return 'IPU · Parlamentos nacionais · 1º jan. 2026'
  if (tela.id === 87 || tela.id === 88) return 'UNICEF · 14 ago. 2026'
  if (tela.id === 31) return 'Costa et al. · 2012 · pp. 222–224 e 236–238'
  if (tela.id === 32) return 'Scott · 1995 · pp. 86–88'
  if (tela.id === 3) return 'BBC News, 2019 · imagem: Mack Male'
  if (tela.id === 130) return 'YouTube Shorts · 3 jul. 2023'
  if (tela.id === 131) return 'YouTube Shorts · 25 mar. 2025'
  const chave = tela.sources.find(k => k !== 'grupo') ?? 'grupo'
  if (chave === 'grupo') return ''
  return curtas[chave] ?? ''
}


function titulo(tela: Tela) {
  const texto = esc(tela.title)
  if (tela.id === 1) return 'Gênero <em>e poder</em>'
  if (tela.id === 149) return 'A mesma <em>festa</em>'
  if (tela.id === 151) return 'Quantas escolhas já fizemos <em>por ela?</em>'
  if (tela.id === 148) return 'Liberdade, dignidade <em>e responsabilidade</em>'
  return texto.replace(/(\S+)(\s*)$/, '<em>$1</em>$2')
}

export function renderQuadro(id: number) {
  if (id === 153) {
    const itens = ementa.capitulos.map((capitulo, indice) => `<li><button type="button" data-ir="${indice === 0 ? 2 : capitulo.inicio}"><span class="ementa-num">${String(indice + 1).padStart(2, '0')}</span><span class="ementa-item"><strong>${esc(capitulo.titulo)}</strong><small>${esc(capitulo.pergunta)}</small></span></button></li>`).join('')
    return {
      html: `<section class="texto ementa-capa" aria-labelledby="ementa-titulo"><div class="ementa-cabecalho"><h1 id="ementa-titulo">${esc(ementa.tela.title)}</h1><p class="sub">${esc(ementa.tela.sub)}</p></div><ol class="ementa-lista">${itens}</ol></section>`,
      foto: '/arte/ementa.webp',
      escala: 1,
      classe: 'tela-ementa sem-midia',
      descolorir: false,
    }
  }
  const tela = telas[id - 1]
  const quadro = quadros[id - 1]
  const total = quadros.filter(q => q.cena === quadro.cena).length
  const passo = quadro.passo + 1
  const midia = midias.find(m => m.id === id)
  const plano = enquadrar({tela, quadro, passo, total})
  const abertura = plano.classe.includes('capitulo')
  const contexto = abertura ? `0${tela.speaker}  /  ${tela.chapter}` : plano.legenda
  const credito = fonte(tela)
  const tamanho = tela.title.length >= 38 ? 'longo' : tela.title.length >= 26 ? 'medio' : ''
  const html = `${plano.visual ? `<div class="visual-wrap">${plano.visual}</div>` : ''}
    <section class="texto">
      ${contexto ? `<p class="sobretitulo">${esc(contexto)}</p>` : ''}
      <h1 class="${tamanho}">${titulo(tela)}</h1>
      ${tela.sub ? `<p class="sub">${esc(tela.sub)}</p>` : ''}
      ${id === 152 ? '<button class="creditos-atalho" type="button" aria-label="Referências e créditos"><span>Referências e créditos</span> · Enter ↵</button>' : ''}
    </section>
    ${midia ? midiaHTML(midia) : ''}
    ${credito ? `<footer class="rodape"><span class="fonte">${esc(credito)}</span></footer>` : ''}`
  return {
    html,
    foto: plano.foto.file,
    escala: plano.escala,
    classe: `cena-${quadro.cena} passo-${passo} ${plano.classe} ${midia ? 'com-midia' : 'sem-midia'}`,
    descolorir: id === 151,
  }
}
