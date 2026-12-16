import midias from '../../conteudo/midias.json'
import {pad, telas, numeroTela, ordem, type Tela} from '../conteudo/compilar'

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

let dlg: HTMLDialogElement | null = null
let irAtual: (id: number) => void = () => {}

function item(t: Tela) {
  const temMidia = midias.some(m => m.id === t.id)
  const temFonte = t.sources.some(k => k !== 'grupo')
  const busca = norm([numeroTela(t.id), t.title, t.sub, t.chapter, t.concept, t.scene, `integrante ${t.speaker}`].join(' '))
  return `<button type="button" class="mapa-item" data-id="${t.id}" data-speaker="${t.speaker}" data-busca="${busca.replace(/"/g, '&quot;')}">
    <span class="mapa-id">${pad(t.id)}</span>
    <span class="mapa-titulo">${t.title}</span>
    <span class="mapa-meta">${t.scene}${temMidia ? ' · mídia' : ''}${temFonte ? ' · fonte' : ''}</span>
  </button>`
}

function montar() {
  dlg = document.createElement('dialog')
  dlg.id = 'mapa'
  dlg.className = 'mapa'
  dlg.setAttribute('aria-labelledby', 'mapa-titulo')
  const grupos = [1, 2, 3, 4, 5].map(s => {
    const itens = ordem.map(id => telas[id-1]).filter(t => t.speaker === s)
    return `<section class="mapa-grupo" data-speaker="${s}">
      <h3>Integrante ${s} · ${itens[0]?.chapter ?? ''}</h3>
      <div class="mapa-itens">${itens.map(item).join('')}</div>
    </section>`
  })
  dlg.innerHTML = `<div class="mapa-conteudo">
    <header class="mapa-topo">
      <h2 id="mapa-titulo">Mapa da apresentação</h2>
      <button type="button" class="fechar" data-fechar aria-label="Fechar mapa">Fechar</button>
    </header>
    <div class="mapa-filtros">
      <label>Buscar no roteiro público
        <input type="search" placeholder="título, conceito, capítulo ou número" autocomplete="off">
      </label>
      <label>Integrante
        <select>
          <option value="0">Todos</option>
          <option value="1">1 · A invenção do natural</option>
          <option value="2">2 · A construção da subordinação</option>
          <option value="3">3 · A conquista da cidadania</option>
          <option value="4">4 · O mundo que habitamos</option>
          <option value="5">5 · A liberdade de escolher</option>
        </select>
      </label>
    </div>
    <div class="mapa-lista">${grupos.join('')}</div>
    <p class="mapa-vazio" hidden>Nenhuma tela encontrada. A busca usa somente títulos, conceitos e capítulos públicos.</p>
  </div>`
  document.body.append(dlg)
  const input = dlg.querySelector('input') as HTMLInputElement
  const select = dlg.querySelector('select') as HTMLSelectElement
  const vazio = dlg.querySelector('.mapa-vazio') as HTMLElement
  const filtrar = () => {
    const q = norm(input.value.trim())
    const sp = Number(select.value)
    let visiveis = 0
    for (const sec of Array.from(dlg?.querySelectorAll<HTMLElement>('.mapa-grupo') ?? [])) {
      const doGrupo = Number(sec.dataset.speaker) === sp || sp === 0
      let noGrupo = 0
      for (const b of Array.from(sec.querySelectorAll<HTMLElement>('.mapa-item'))) {
        const ok = doGrupo && (!q || (b.dataset.busca ?? '').includes(q))
        b.hidden = !ok
        if (ok) noGrupo++
      }
      sec.hidden = noGrupo === 0
      visiveis += noGrupo
    }
    vazio.hidden = visiveis > 0
  }
  input.addEventListener('input', filtrar)
  select.addEventListener('change', filtrar)
  dlg.querySelector('[data-fechar]')?.addEventListener('click', () => dlg?.close())
  dlg.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.mapa-item')
    if (!b) return
    const n = Number(b.dataset.id)
    dlg?.close()
    irAtual(n)
  })
}

export function abrirMapa(ir: (id: number) => void) {
  irAtual = ir
  if (!dlg) montar()
  if (!dlg || dlg.open) return
  dlg.showModal()
  ;(dlg.querySelector('input') as HTMLInputElement).focus()
}
