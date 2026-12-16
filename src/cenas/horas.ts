import type {Cena} from './tipos'

const horas = [
  {rotulo: 'mulheres', valor: 21.3, y: 190, classe: 'mulheres'},
  {rotulo: 'homens', valor: 11.7, y: 340, classe: 'homens'},
]

export const cena: Cena = {
  nome: 'Horas disponíveis',
  classe: 'cena-12',
  visual: ({tela}) => {
    const id = tela.id
    const foco = id === 113 ? 'foco-mulheres' : id === 114 ? 'foco-homens' : ''
    const diferenca = id >= 115 && id <= 118
    return `<div class="visual horas ${foco}">
      <div class="horas-titulo"><span>Afazeres e cuidados</span><small>Média de horas por semana</small></div>
      <svg viewBox="0 0 1000 620" role="img" aria-label="Mulheres: 21,3 horas semanais; homens: 11,7; diferença de 9,6 horas">
        <line class="horas-base" x1="90" y1="90" x2="90" y2="500"/>
        ${[0, 6, 12, 18, 24].map(h => `<line class="horas-tick" x1="${90 + h * 36.667}" y1="500" x2="${90 + h * 36.667}" y2="516"/><text class="horas-num" x="${90 + h * 36.667}" y="552">${h}</text>`).join('')}
        ${horas.map(h => `<g class="barra ${h.classe}"><rect class="barra-trilha" x="90" y="${h.y}" width="880" height="58" rx="4"/><rect class="barra-valor" x="90" y="${h.y}" width="${h.valor * 36.667}" height="58" rx="4"/><text class="barra-rotulo" x="90" y="${h.y - 16}">${h.rotulo}</text><text class="barra-num" x="${90 + h.valor * 36.667 - 14}" y="${h.y + 38}" text-anchor="end">${h.valor.toString().replace('.', ',')} h</text></g>`).join('')}
        ${diferenca ? `<g class="diferenca"><line x1="${90 + 11.7 * 36.667}" y1="470" x2="${90 + 21.3 * 36.667}" y2="470"/><line x1="${90 + 11.7 * 36.667}" y1="462" x2="${90 + 11.7 * 36.667}" y2="478"/><line x1="${90 + 21.3 * 36.667}" y1="462" x2="${90 + 21.3 * 36.667}" y2="478"/><text x="600" y="452">9,6 h · 9h36</text></g>` : ''}
        ${id === 116 ? '<text class="horas-pergunta" x="90" y="600">o que você faria com essas horas?</text>' : ''}
        ${id === 117 ? '<text class="horas-pergunta" x="90" y="600">estudar · trabalhar · descansar · participar</text>' : ''}
        ${id === 118 ? '<text class="horas-pergunta" x="90" y="600">o tempo também é poder</text>' : ''}
      </svg>
    </div>`
  },
}
