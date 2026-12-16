import type {Cena} from './tipos'

const centro: Record<number, string> = {
  71: 'no mundo',
  72: '1º jan. 2026',
  73: '27,5%',
  74: '43.995 assentos',
  75: 'uma em quatro',
  76: '?',
}

const nota: Record<number, string> = {
  72: 'data de referência',
  73: 'dos assentos ocupados por mulheres',
  74: 'todas as câmaras · 12.082 mulheres · não é ranking',
  75: 'pouco mais de uma em quatro cadeiras',
  76: 'onde começa a exclusão política?',
}

function ticks() {
  const out: string[] = []
  for (let i = 0; i < 100; i++) {
    const a = (-90 + i * 3.6) * (Math.PI / 180)
    const r1 = 286
    const r2 = i < 27 ? 260 : 270
    const x1 = 500 + r1 * Math.cos(a)
    const y1 = 500 + r1 * Math.sin(a)
    const x2 = 500 + r2 * Math.cos(a)
    const y2 = 500 + r2 * Math.sin(a)
    out.push(`<line class="mundo-tick ${i < 27 ? 'cheio' : i === 27 ? 'meio' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`)
  }
  return out.join('')
}

export const cena: Cena = {
  nome: 'Outro universo',
  classe: 'cena-8',
  visual: ({tela}) => `<div class="visual mundo">
    <svg viewBox="140 140 720 720" role="img" aria-label="Arco de 99 graus: 27,5% dos assentos em parlamentos nacionais">
      <circle class="mundo-trilha" cx="500" cy="500" r="300"/>
      <path class="mundo-arco" d="M500 200A300 300 0 0 1 796.3 546.9"/>
      ${ticks()}
    </svg>
    <div class="mundo-centro"><strong>${centro[tela.id] ?? ''}</strong><span>${nota[tela.id] ?? ''}</span></div>
  </div>`,
}
