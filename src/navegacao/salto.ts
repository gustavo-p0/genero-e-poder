import {ordem} from '../conteudo/compilar'

export function abrirSalto(ir: (id: number) => void) {
  let dlg = document.getElementById('salto') as HTMLDialogElement | null
  if (!dlg) {
    dlg = document.createElement('dialog')
    dlg.id = 'salto'
    dlg.className = 'salto'
    dlg.setAttribute('aria-labelledby', 'salto-titulo')
    dlg.innerHTML = `<form class="salto-form" novalidate>
      <h2 id="salto-titulo">Ir para a tela</h2>
      <label>Número entre 1 e 153
        <input name="destino" type="text" inputmode="numeric" autocomplete="off" aria-describedby="salto-erro">
      </label>
      <p class="salto-erro" id="salto-erro" role="alert"></p>
      <div class="acoes"><button type="submit">Ir</button><button type="button" data-fechar>Cancelar</button></div>
    </form>`
    document.body.append(dlg)
    const form = dlg.querySelector('form') as HTMLFormElement
    const input = dlg.querySelector('input') as HTMLInputElement
    const erro = dlg.querySelector('.salto-erro') as HTMLElement
    form.addEventListener('submit', e => {
      e.preventDefault()
      const n = Number(input.value.trim())
      if (Number.isInteger(n) && n >= 1 && n <= 153) {
        dlg?.close()
        ir(ordem[n-1])
      } else {
        erro.textContent = 'Escolha um número inteiro de 1 a 153.'
        input.focus()
        input.select()
      }
    })
    dlg.querySelector('[data-fechar]')?.addEventListener('click', () => dlg?.close())
  }
  if (dlg.open) return
  const input = dlg.querySelector('input') as HTMLInputElement
  const erro = dlg.querySelector('.salto-erro') as HTMLElement
  input.value = ''
  erro.textContent = ''
  dlg.showModal()
  input.focus()
}
