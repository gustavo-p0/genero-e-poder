export interface AcoesMidia {
  pausar: () => void
  reiniciar: () => void
  silenciar: () => void
  parar: () => void
}

export function barraControles(acoes: AcoesMidia) {
  const barra = document.createElement('div')
  barra.className = 'controles-midia'
  barra.innerHTML = `<button type="button" data-a="pausar" aria-label="Pausar ou retomar">Pausar/retomar</button><button type="button" data-a="reiniciar">Reiniciar</button><button type="button" data-a="silenciar">Som</button><button type="button" data-a="parar">Parar</button>`
  barra.querySelector('[data-a="pausar"]')?.addEventListener('click', acoes.pausar)
  barra.querySelector('[data-a="reiniciar"]')?.addEventListener('click', acoes.reiniciar)
  barra.querySelector('[data-a="silenciar"]')?.addEventListener('click', acoes.silenciar)
  barra.querySelector('[data-a="parar"]')?.addEventListener('click', acoes.parar)
  return barra
}
