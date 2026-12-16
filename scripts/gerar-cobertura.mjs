import fs from 'node:fs'
import path from 'node:path'

const raiz = process.cwd()
const ler = rel => JSON.parse(fs.readFileSync(path.join(raiz, rel), 'utf8'))
const originais = ler('originais/genero.json')
const palco = ler('conteudo/palco.json')
const falas = ler('conteudo/falas.json')
const quadros = ler('conteudo/quadros.json')
const midias = ler('conteudo/midias.json')
const dados = ler('conteudo/dados.json')
const teoria = ler('conteudo/fontes/teoria.json')
const historia = ler('conteudo/fontes/historia.json')
const reportagens = ler('curadoria/originais.json')
const creditosFonte = fs.readFileSync(path.join(raiz, 'src/palco/creditos.ts'), 'utf8')
const quadroFonte = fs.readFileSync(path.join(raiz, 'src/palco/quadro.ts'), 'utf8')

const fontes = [
  ...teoria,
  ...historia,
  ...Object.entries(dados).map(([key, v]) => ({key, label: v.fonte, url: v.url})),
  {key: 'camara22', label: 'Agência Câmara · Eleições de 2022 · 90 de 513 cadeiras', url: dados.camara.anterior},
  ...reportagens.map(({key, label, url}) => ({key, label, url})),
]
const chaves = new Set(fontes.map(f => f.key))
const midiasPorId = new Map(midias.map(m => [m.id, m]))
const falhas = []
const exigir = (cond, msg) => {
  if (!cond) falhas.push(msg)
}

exigir(originais.length === 152, `originais: ${originais.length}`)
exigir(palco.length === 152 && falas.length === 152 && quadros.length === 152, 'coleções devem ter 152 itens')
for (let i = 0; i < 152; i++) {
  const id = i + 1
  const o = originais[i]
  const p = palco[i]
  const f = falas[i]
  const q = quadros[i]
  exigir(o?.id === id && p?.id === id && f?.id === id && q?.id === id, `id ${id} fora de sequência`)
  exigir(o?.speaker === p?.speaker && o?.speaker === 1 + [19, 39, 60, 102].filter(n => id > n).length, `integrante de ${id}`)
  exigir(f?.original === o?.notes, `fala original divergente em ${id}`)
  exigir(!!p?.title?.trim() && !!p?.concept?.trim() && !!p?.scene && !!p?.chapter, `campos públicos vazios em ${id}`)
  exigir(Array.isArray(p?.sources) && p.sources.length > 0, `tela ${id} sem fonte`)
  for (const k of p?.sources ?? []) exigir(chaves.has(k), `fonte órfã ${k} em ${id}`)
  exigir(Number.isInteger(q?.cena) && q.cena >= 1 && q.cena <= 16, `cena inválida em ${id}`)
  exigir(!!q?.objeto && !!q?.composicao && !!q?.acao, `quadro incompleto em ${id}`)
}
for (const m of midias) {
  const p = palco[m.id - 1]
  exigir(!!p, `mídia ${m.id} sem tela`)
  exigir(!!p && p.sources.length > 0, `mídia ${m.id} sem fonte`)
  exigir(typeof m.sintese === 'string' && m.sintese.length > 20, `mídia ${m.id} sem síntese`)
  if (m.segundos != null) exigir(m.segundos > 0 && m.segundos <= 300, `mídia ${m.id} fora de 300 s`)
  if (m.tipo === 'sintese') exigir(m.estado === 'bloqueado' && !!m.cartaz, `síntese ${m.id} deveria estar bloqueada com cartaz`)
  if (m.tipo === 'video') exigir(!!m.arquivo && !!m.arquivoWebm && !!m.vtt, `vídeo local ${m.id} incompleto`)
}
const idsMidia = midias.map(m => m.id).sort((a, b) => a - b)
exigir(JSON.stringify(idsMidia) === JSON.stringify([3, 9, 46, 56, 85, 91, 112, 130, 131]), `ids de mídia: ${idsMidia}`)

// Auditoria numérica e de datas
const c = dados.camara
const parcela = Math.floor((c.eleitas2026 / c.total) * 1000) / 10
const crescimentoRelativo = Math.floor(((c.eleitas2026 - c.eleitas2022) / c.eleitas2022) * 1000) / 10
const graus = (dados.ipu.percentualPublicado / 100) * 360
const minutos = Math.round((dados.ibge.mulheres - dados.ibge.homens) * 60)
const checks = {
  'camara.grade': c.total === c.colunas * 19 && c.total === 513,
  'camara.2026': c.eleitas2026 === 109,
  'camara.2022': c.eleitas2022 === 90,
  'camara.diferenca': c.eleitas2026 - c.eleitas2022 === 19,
  'camara.parcela21_2': parcela === 21.2,
  'camara.crescimento21_1': crescimentoRelativo === 21.1,
  'ipu.percentual': dados.ipu.percentualPublicado === 27.5 && dados.ipu.assentos === 43995 && dados.ipu.mulheres === 12082,
  'ipu.arco99': Math.abs(graus - 99) < 1e-9,
  'unicef.2_6_milhoes': dados.unicef.limiteInferior === 2600000 && dados.unicef.desde === 2021,
  'ibge.horas': dados.ibge.mulheres === 21.3 && dados.ibge.homens === 11.7 && dados.ibge.maximo === 24,
  'ibge.diferenca576': minutos === 576,
  'datas.camara': /2026/.test(palco[60].title + palco[60].sub) && /2022/.test(palco[66].sub) && /2026/.test(palco[67].sub) && /2022/.test(palco[66].concept) && /19/.test(palco[68].title),
  'datas.ipu': /1º jan\. 2026/.test(dados.ipu.fonte),
  'datas.unicef': /14 ago\. 2026/.test(dados.unicef.fonte) && dados.unicef.desde === 2021,
  'datas.ibge': /PNAD Contínua 2022/.test(dados.ibge.fonte) && /14 anos ou mais/.test(dados.ibge.fonte),
  'silvera.silveira.fonte': JSON.stringify(teoria).includes('Silvera') && JSON.stringify(teoria).includes('Silveira'),
  'silvera.silveira.creditos': creditosFonte.includes('Silvera') && creditosFonte.includes('Silveira'),
  'beauvoir.parafrase': /Beauvoir, 1949 · paráfrase/.test(quadroFonte) && !!palco[17].sources.includes('beauvoir'),
  'midias.ate300s': midias.every(m => m.segundos == null || m.segundos <= 300),
}
for (const [nome, ok] of Object.entries(checks)) exigir(ok, `auditoria: ${nome}`)

const colunas = [
  'id',
  'integrante',
  'capitulo',
  'titulo',
  'conceito',
  'cena',
  'motivo',
  'fontes',
  'midia_id',
  'midia_tipo',
  'midia_estado',
  'quadro_objeto',
  'quadro_composicao',
  'quadro_acao',
  'fala_original',
  'fala_ponte',
  'fala_arquivo',
  'status_auditoria',
]
const csv = s => {
  const t = String(s ?? '')
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
}
const linhas = [colunas.join(',')]
for (const p of palco) {
  const q = quadros[p.id - 1]
  const f = falas[p.id - 1]
  const m = midiasPorId.get(p.id)
  linhas.push(
    [
      p.id,
      `Integrante ${p.speaker}`,
      p.chapter,
      p.title,
      p.concept,
      p.scene,
      p.motif,
      p.sources.join(';'),
      m?.id ?? '',
      m?.tipo ?? '',
      m?.estado ?? '',
      q.objeto,
      q.composicao,
      q.acao,
      f.original,
      f.bridge,
      `conteudo/falas.json#${p.id}`,
      falhas.length === 0 ? 'coberto' : 'revisar',
    ]
      .map(csv)
      .join(','),
  )
}
fs.mkdirSync(path.join(raiz, 'relatorios'), {recursive: true})
fs.writeFileSync(path.join(raiz, 'relatorios/cobertura.csv'), linhas.join('\n') + '\n')
const resumo = {
  geradoEm: new Date().toISOString(),
  linhas: palco.length,
  colunas,
  integrantes: Object.fromEntries([1, 2, 3, 4, 5].map(s => [s, palco.filter(t => t.speaker === s).length])),
  cenas: new Set(quadros.map(q => q.cena)).size,
  fontesResolvidas: [...new Set(palco.flatMap(t => t.sources))].sort(),
  totalFontesCadastro: fontes.length,
  midias: midias.map(m => ({id: m.id, tipo: m.tipo, estado: m.estado, segundos: m.segundos})),
  checks,
  falhas,
  resultado: falhas.length === 0 ? 'aprovado' : 'falhou',
}
fs.writeFileSync(path.join(raiz, 'relatorios/auditoria-cobertura.json'), JSON.stringify(resumo, null, 2) + '\n')
console.log(JSON.stringify({linhas: resumo.linhas, integrantes: resumo.integrantes, cenas: resumo.cenas, fontes: resumo.fontesResolvidas.length, checks: Object.keys(checks).length, falhas}, null, 1))
if (falhas.length) process.exit(1)
