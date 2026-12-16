import type {Cena} from './tipos'

const preenchidas = (id: number) => (id === 62 || id === 64 ? 0 : id === 67 ? 90 : 109)
const novas = (id: number) => (id === 68 || id === 69 ? 19 : 0)

function grade(id: number) {
  const n = preenchidas(id)
  const nova = novas(id)
  const celulas: string[] = []
  for (let i = 0; i < 513; i++) {
    const x = 43 + (i % 27) * 34
    const y = 54 + Math.floor(i / 27) * 34
    const classe = i < n - nova ? 'eleita' : i < n ? 'nova' : 'vazia'
    celulas.push(`<rect class="lugar ${classe}" x="${x}" y="${y}" width="30" height="30" rx="2"/>`)
  }
  return `<svg class="grade-camara" viewBox="0 0 1000 760" role="img" aria-label="513 cadeiras da Câmara${n ? `; ${n} mulheres eleitas` : ''}">
    <text class="grade-topo" x="43" y="30">Câmara dos Deputados · Brasil</text>
    ${celulas.join('')}
    <text class="grade-base" x="43" y="746">1 marca = 1 cadeira</text>
    <text class="grade-base" x="956" y="746" text-anchor="end">${n ? `${n} de 513` : '513 vagas'}</text>
  </svg>`
}

export const cena: Cena = {
  nome: 'Plenário',
  classe: 'cena-7',
  visual: ({tela}) => `<div class="visual plenario">
    ${grade(tela.id)}
    ${tela.id >= 68 ? '<div class="plenario-contagem"><span>2022 · 90</span><strong>+19</strong><span>2026 · 109</span></div>' : ''}
  </div>`,
}
