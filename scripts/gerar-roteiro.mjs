import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

const raiz = resolve(import.meta.dirname, '..')
const ler = p => JSON.parse(readFileSync(resolve(raiz, p), 'utf8'))
const agenda = ler('conteudo/ementa.json')
const telas = ler('conteudo/palco.json')
telas.splice(1,0,agenda.tela)
const falas = [...ler('conteudo/falas.json'),agenda.fala]
const quadros = [...ler('conteudo/quadros.json'),agenda.quadro]
const midias = ler('conteudo/midias.json')

const esc = s =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const pad = n => String(n===153?2:n===1?1:n+1).padStart(3, '0')
const midiaDe = new Map(midias.map(m => [m.id, m]))
const capitulos = [1, 2, 3, 4, 5].map(n => ({n, itens: telas.filter(t => t.speaker === n)}))

function alternativa(m) {
  if (!m) return ''
  if (m.tipo === 'sintese') {
    return `<aside class="sem-video"><strong>Sem vídeo (${esc(m.titulo)}):</strong> ${esc(m.sintese)} <em>O original do Globoplay não pode ser incorporado; esta síntese local não é reprodução.</em></aside>`
  }
  if (m.tipo === 'imagem') {
    return `<aside class="sem-video"><strong>Imagem de arquivo (${esc(m.titulo)}):</strong> ${esc(m.sintese)} <em>${esc(m.fonte)} · ${esc(m.direitos)}</em></aside>`
  }
  return `<aside class="sem-video"><strong>Se o vídeo não reproduzir (${esc(m.titulo)}):</strong> ${esc(m.sintese)} <em>${esc(m.fonte)} · ${esc(m.idioma)} · ${esc(m.legenda)}${m.internet ? ' · depende de internet; o player oficial do YouTube é a única via testada' : ''}.</em></aside>`
}

function telaHTML(tela, fala, quadro) {
  const m = midiaDe.get(tela.id)
  return `<article class="tela" id="tela-${tela.id}">
    <header>
      <span class="id">${pad(tela.id)}</span>
      <span class="responsavel">Integrante ${tela.speaker} · ${esc(tela.scene)} · passo ${quadro.passo + 1}</span>
    </header>
    <h3>${esc(tela.title)}</h3>
    ${tela.sub ? `<p class="sub">${esc(tela.sub)}</p>` : ''}
    <dl>
      <dt>Fala</dt><dd>${esc(fala.oral ?? fala.original)}</dd>
      <dt>Notas privadas</dt><dd class="notas">${esc(fala.notes)}</dd>
      <dt>Ponte</dt><dd>${esc(fala.bridge)}</dd>
    </dl>
    ${alternativa(m)}
  </article>`
}

const secoes = capitulos
  .map(
    ({n, itens}) => `<section class="capitulo">
      <h2>Integrante ${n} <small>· ${esc(itens[0].chapter)} · telas ${pad(itens[0].id)}–${pad(itens.at(-1).id)} (${itens.length})</small></h2>
      ${itens
        .map(t => {
          const fala = falas.find(f => f.id === t.id)
          const quadro = quadros.find(q => q.id === t.id)
          return telaHTML(t, fala, quadro)
        })
        .join('\n')}
    </section>`,
  )
  .join('\n')

const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Roteiro impresso privado · Gênero e poder</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #f3efe2; color: #16262b; font-family: Georgia, 'Times New Roman', serif; line-height: 1.42; }
    .folha { max-width: 960px; margin: 0 auto; padding: 32px 28px 64px; }
    .capa { border-bottom: 3px solid #16262b; padding-bottom: 20px; margin-bottom: 12px; }
    .selo { font: 700 11px/1.3 Helvetica, Arial, sans-serif; letter-spacing: .16em; text-transform: uppercase; color: #a34a1e; margin: 0 0 8px; }
    .capa h1 { font-size: 40px; line-height: 1; margin: 0 0 8px; font-weight: 600; }
    .capa p { margin: 0 0 6px; font-size: 15px; }
    .capa .aviso { margin-top: 14px; padding: 10px 12px; border-left: 4px solid #a34a1e; background: #fbf4e6; font-size: 14px; }
    .botoes { margin: 14px 0 0; display: flex; gap: 8px; flex-wrap: wrap; }
    .botoes button, .botoes a { font: 700 12px Helvetica, Arial, sans-serif; padding: 8px 12px; border-radius: 999px; border: 1px solid #16262b; background: #16262b; color: #fff; cursor: pointer; text-decoration: none; }
    .botoes a { background: transparent; color: #16262b; }
    .capitulo { margin-top: 34px; }
    .capitulo > h2 { font-size: 24px; line-height: 1.1; margin: 0 0 14px; padding-bottom: 8px; border-bottom: 2px solid #16262b; }
    .capitulo > h2 small { display: block; margin-top: 4px; font: 600 12px Helvetica, Arial, sans-serif; letter-spacing: .06em; text-transform: uppercase; color: #556; }
    .tela { padding: 12px 14px 14px; margin: 0 0 12px; background: #fffdf7; border: 1px solid #d8d2c2; border-radius: 6px; break-inside: avoid; }
    .tela header { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; margin-bottom: 4px; font: 700 11px/1.3 Helvetica, Arial, sans-serif; letter-spacing: .06em; text-transform: uppercase; color: #a34a1e; }
    .tela .responsavel { color: #667; font-weight: 600; }
    .tela h3 { margin: 0 0 2px; font-size: 22px; line-height: 1.12; }
    .tela .sub { margin: 0 0 6px; font-size: 15px; color: #334; }
    dl { display: grid; grid-template-columns: 112px 1fr; gap: 3px 12px; margin: 8px 0 0; font-size: 14.5px; }
    dt { font: 700 10.5px/1.6 Helvetica, Arial, sans-serif; letter-spacing: .09em; text-transform: uppercase; color: #556; padding-top: 2px; }
    dd { margin: 0; }
    dd.notas { background: #eef5f2; border-left: 3px solid #2f7d6d; padding: 4px 8px; }
    .sem-video { margin: 8px 0 0; padding: 7px 9px; font-size: 13.5px; background: #fbf1e3; border-left: 3px solid #a34a1e; }
    .sem-video em { font-style: italic; color: #5a4632; }
    .rodape { margin-top: 32px; padding-top: 12px; border-top: 1px solid #bbb; font-size: 13px; color: #556; }
    @media print {
      body { background: #fff; }
      .folha { max-width: none; padding: 0; }
      .botoes { display: none; }
      .capitulo { break-before: page; }
      .tela { background: #fff; border-color: #bbb; }
      a { color: inherit; }
    }
    @media (max-width: 640px) {
      dl { grid-template-columns: 1fr; }
      .tela header { flex-direction: column; }
    }
  </style>
</head>
<body>
  <div class="folha">
    <header class="capa">
      <p class="selo">Roteiro privado de contingência · não projetar</p>
      <h1>Gênero e poder — roteiro impresso</h1>
      <p>Pergunta norteadora: <strong>Como a diferença se transforma em desigualdade?</strong></p>
      <p>Cinco seções por integrante, com ID, fala, notas privadas, ponte e alternativa sem vídeo. Gerado a partir de <code>conteudo/palco.json</code>, <code>conteudo/falas.json</code>, <code>conteudo/quadros.json</code> e <code>conteudo/midias.json</code>.</p>
      <p class="aviso"><strong>Uso:</strong> tela única, espelhamento ou janela do apresentador bloqueada. As notas privadas nunca integram a projeção. Se o vídeo não reproduzir, leia a síntese da alternativa e siga o avanço manual: nada toca ou avança sozinho.</p>
      <div class="botoes">
        <button type="button" id="imprimir">Imprimir / salvar PDF</button>
        <a href="../index.html">Abrir a projeção</a>
      </div>
    </header>
    ${secoes}
    <footer class="rodape">
      <p>Créditos, bibliografia completa e notas de conferência: abra a tela 153 na projeção e pressione Enter. Divergência registrada: o artigo de Costa et al. (2012, p. 222) imprime <strong>Silvera</strong>; o roteiro da disciplina e outra publicação da autora usam <strong>Silveira</strong>.</p>
      <p>153 telas; 5 integrantes; 9 mídias (4 sínteses de reportagens do Globoplay, 4 vídeos do YouTube, incluindo 2 Shorts, e 1 imagem de arquivo).</p>
    </footer>
  </div>
  <script>
    document.getElementById('imprimir')?.addEventListener('click', () => window.print())
  </script>
</body>
</html>
`

mkdirSync(resolve(raiz, 'privado'), {recursive: true})
writeFileSync(resolve(raiz, 'privado/roteiro-impressao.html'), html)
console.log('Roteiro impresso gerado: privado/roteiro-impressao.html')
