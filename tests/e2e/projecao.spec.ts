import {test, expect} from '@playwright/test'
import telas from '../../conteudo/palco.json' with {type: 'json'}
import falas from '../../conteudo/falas.json' with {type: 'json'}

const RESOLUCOES = [
  {width: 1920, height: 1080},
  {width: 1366, height: 768},
  {width: 1280, height: 720},
  {width: 1024, height: 768},
]
const TITULOS = telas.map(t => t.title)
const NOTAS_PRIVADAS = falas.map(f => f.notes.replace(/\s+/g, ' ').trim())

test('o enquadramento usa fotos locais, contextualiza o argumento e não duplica o gráfico no fundo', async ({page}) => {
  await page.goto('/#1')
  const capa = page.locator('#paisagem img')
  await expect(capa).toBeVisible()
  const imagem = await capa.getAttribute('src')
  expect(imagem).toMatch(/^\/arte\//)
  for (const id of [15, 34, 68, 81, 93, 113, 126, 149]) {
    await page.evaluate(n => { location.hash = String(n) }, id)
    await expect(page.locator('#palco')).toHaveAttribute('data-estavel', String(id))
    await expect.poll(() => capa.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(480)
    if (id !== 149) expect((await page.locator('.texto .sub').innerText()).length).toBeGreaterThan(34)
    if (id === 68) {
      await expect(page.locator('.grade-camara .lugar')).toHaveCount(513)
      await expect(page.locator('#grafico')).toBeHidden()
    }
  }
  await expect(capa).toHaveAttribute('src', imagem ?? '')
})

for (const vp of RESOLUCOES) {
  test(`matriz 152 telas em ${vp.width}x${vp.height}`, async ({browser}) => {
    const ctx = await browser.newContext({viewport: vp, reducedMotion: 'reduce'})
    const page = await ctx.newPage()
    const erros: string[] = []
    page.on('pageerror', e => erros.push(e.message))
    page.on('console', m => {
      if (m.type() === 'error') erros.push(m.text())
    })
    await page.goto('/?grafico=svg#1')
    const resultado = await page.evaluate(
      async ({titulos, notasPrivadas}) => {
        const wait = (ms = 20) => new Promise(r => setTimeout(r, ms))
        const norm = (s: string) => s.replace(/\s+/g, ' ').trim()
        const falhas: string[] = []
        const tipos = new Map<string, number>()
        const falha = (id: number, tipo: string, detalhe = '') => {
          tipos.set(tipo, (tipos.get(tipo) ?? 0) + 1)
          if ((tipos.get(tipo) ?? 0) <= 8) falhas.push(`${id} ${tipo} ${detalhe}`)
        }
        const parse = (c: string) => {
          const m = c.match(/rgba?\(([^)]+)\)/)
          if (!m) return null
          const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number)
          return [p[0], p[1], p[2], p[3] ?? 1]
        }
        const lum = ([r, g, b]: number[]) => {
          const f = (v: number) => {
            v /= 255
            return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
          }
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
        }
        const ratio = (fg: number[], bg: number[]) => {
          const l1 = lum(fg)
          const l2 = lum(bg)
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
        }
        const contraste = new Map<string, number>()
        const TEXTO =
          'h1, h1 em, .sub, .sobretitulo, .rodape span, .midia-legenda, .midia figcaption, .midia small, .tocar, .tocar span, .plenario-contagem strong, .plenario-contagem span, .aviso, .controles-midia button, .midia-erro, .selo-sintese, .midia-tipo, small'
        const palco = document.querySelector('main') as HTMLElement
        const cont = document.getElementById('conteudo') as HTMLElement
        if (!palco || !cont) return {conferidas: 0, falhas: ['sem palco'], contraste: []}

        for (let id = 1; id <= 152; id++) {
          if (id > 1) {
            location.hash = String(id)
            await wait()
          }
          if (palco.dataset.estavel !== String(id)) falha(id, 'estavel', String(palco.dataset.estavel))
          for (const img of palco.querySelectorAll('img')) {
            try { await img.decode() } catch { falha(id, 'imagem-indisponivel', img.src) }
          }
          const r = (el: Element | null | undefined) => el?.getBoundingClientRect()
          const vis = (el: Element | null | undefined) => {
            if (!el) return false
            const cs = getComputedStyle(el)
            const b = r(el)
            return cs.display !== 'none' && cs.visibility !== 'hidden' && !!b && b.width > 0 && b.height > 0
          }
          const W = innerWidth
          const H = innerHeight

          const h1 = cont.querySelector('.texto h1')
          if (!h1 || norm(h1.textContent ?? '') !== norm(titulos[id - 1])) falha(id, 'titulo', norm(h1?.textContent ?? ''))
          if (norm(cont.innerText).includes(notasPrivadas[id - 1])) falha(id, 'nota-privada-no-palco')

          const blocos = ([
            ['.topo', cont.querySelector('.topo')],
            ['.texto', cont.querySelector('.texto')],
            ['.visual-wrap', cont.querySelector('.visual-wrap')],
            ['.midia', cont.querySelector('.midia')],
            ['.rodape', cont.querySelector('.rodape')],
          ] as [string, Element | null][]).filter(([, el]) => vis(el)) as [string, Element][]

          for (const [sel, el] of blocos) {
            const b = r(el) as DOMRect
            if (b.left < -1 || b.top < -1 || b.right > W + 1 || b.bottom > H + 1) {
              falha(id, 'fora-viewport', `${sel} [${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}]`)
            }
            if (b.left < W * 0.06 - 3 || b.right > W * 0.94 + 3 || b.top < H * 0.06 - 3 || b.bottom > H * 0.94 + 3) {
              falha(id, 'margem-segura', `${sel} l=${Math.round(b.left)} r=${Math.round(W - b.right)} t=${Math.round(b.top)} b=${Math.round(H - b.bottom)}`)
            }
          }
          for (let i = 0; i < blocos.length; i++) {
            for (let j = i + 1; j < blocos.length; j++) {
              const [sa, a] = blocos[i]
              const [sb, b] = blocos[j]
              const ra = r(a) as DOMRect
              const rb = r(b) as DOMRect
              const ix = Math.max(0, Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left))
              const iy = Math.max(0, Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top))
              if (ix > 2 && iy > 2) falha(id, 'sobreposicao', `${sa}×${sb} ${Math.round(ix)}x${Math.round(iy)}`)
            }
          }

          if (h1) {
            const range = document.createRange()
            range.selectNodeContents(h1)
            const tops = new Set([...range.getClientRects()].map(x => Math.round(x.top)))
            if (tops.size > 4) falha(id, 'linhas-h1', String(tops.size))
            const hb = h1 as HTMLElement
            if (hb.scrollWidth > hb.clientWidth + 2) falha(id, 'h1-overflow-x')
            const fs = parseFloat(getComputedStyle(h1).fontSize)
            if (fs < 30) falha(id, 'h1-fonte', String(fs))
          }
          for (const el of cont.querySelectorAll('.texto h1, .texto .sub, .texto .sobretitulo, .topo, .rodape, .midia figcaption, .midia-legenda, .tocar span')) {
            if (!vis(el)) continue
            const he = el as HTMLElement
            if (he.scrollWidth > he.clientWidth + 2) falha(id, 'overflow-x', `${he.className} ${he.scrollWidth}>${he.clientWidth}`)
          }
          const rodape = cont.querySelector('.rodape') as HTMLElement | null
          if (rodape) {
            const fs = parseFloat(getComputedStyle(rodape).fontSize)
            if (fs < 12) falha(id, 'rodape-fonte', String(fs))
            if (W >= 1920 && fs < 30) falha(id, 'rodape-1080p', String(fs))
          }

          // visual: dentro da viewport e sem invadir texto, topo, rodapé ou mídia
          const vwrap = cont.querySelector('.visual-wrap')
          if (vis(vwrap)) {
            const proibidos = ['.texto', '.topo', '.rodape', '.midia'].map(s => cont.querySelector(s)).filter(vis) as Element[]
            for (const el of Array.from(vwrap?.querySelectorAll('.visual *') ?? [])) {
              if (!(el instanceof HTMLElement || el instanceof SVGElement)) continue
              const b = r(el)
              if (!b || b.width === 0 || b.height === 0) continue
              if (b.left < -1 || b.right > W + 1 || b.top < -1 || b.bottom > H + 1) {
                falha(id, 'visual-viewport', `${el.tagName.toLowerCase()}.${String(el.getAttribute('class') ?? '')}`)
                break
              }
              let bateu = false
              for (const p of proibidos) {
                const pb = r(p) as DOMRect
                const ix = Math.max(0, Math.min(b.right, pb.right) - Math.max(b.left, pb.left))
                const iy = Math.max(0, Math.min(b.bottom, pb.bottom) - Math.max(b.top, pb.top))
                if (ix > 2 && iy > 2) {
                  falha(id, 'visual-sobre-conteudo', `${el.tagName.toLowerCase()}.${String(el.getAttribute('class') ?? '')}×${(p as HTMLElement).className || p.tagName}`)
                  bateu = true
                  break
                }
              }
              if (bateu) break
            }
          }

          // mídia: botão, cartaz e legenda dentro do quadro/bloco
          const midia = cont.querySelector('.midia')
          if (vis(midia)) {
            const quadro = midia?.querySelector('.midia-quadro')
            if (!vis(quadro)) falha(id, 'midia-sem-quadro')
            else {
              const qb = r(quadro) as DOMRect
              const botao = midia?.querySelector('.tocar')
              if (botao && vis(botao)) {
                const bb = r(botao) as DOMRect
                if (bb.left < qb.left - 1 || bb.right > qb.right + 1 || bb.top < qb.top - 1 || bb.bottom > qb.bottom + 1) {
                  falha(id, 'botao-fora-do-quadro')
                }
              }
              const img = quadro?.querySelector('img')
              if (img) {
                if (!(img as HTMLImageElement).complete || (img as HTMLImageElement).naturalWidth === 0) falha(id, 'cartaz-nao-carregou', img.getAttribute('src') ?? '')
                const ib = r(img) as DOMRect
                if (Math.abs(ib.width - qb.width) > 2 || Math.abs(ib.height - qb.height) > 2) falha(id, 'cartaz-desenquadrado')
              }
            }
            const legenda = midia?.querySelector('.midia-legenda, figcaption')
            if (!vis(legenda)) falha(id, 'midia-sem-legenda')
          }

          // informação não depende só de cor: nova = contorno tracejado sem preenchimento; eleita = preenchida com contorno
          if (id === 68) {
            const nova = cont.querySelector('.lugar.nova')
            const eleita = cont.querySelector('.lugar.eleita')
            const csN = nova ? getComputedStyle(nova) : null
            const csE = eleita ? getComputedStyle(eleita) : null
            if (!csN || csN.fill !== 'none' || csN.strokeDasharray === 'none') falha(id, 'marca-nova-so-cor')
            if (!csE || csE.fill === 'none' || parseFloat(csE.strokeWidth) < 1) falha(id, 'marca-eleita-so-cor')
          }

          if (id >= 73 && id <= 75) {
            const anel = r(cont.querySelector('.mundo-trilha'))!
            const centro = r(cont.querySelector('.mundo-centro'))!
            if (centro.left < anel.left || centro.right > anel.right || centro.bottom > anel.bottom || centro.top < anel.top) falha(id,'fora-do-anel')
          }
          // Contraste de paleta. A leitura contra as fotos é medida nas capturas de projeção.
          const bgBase = cont.classList.contains('papel') ? [244,235,219] : [8,13,16]
          for (const el of Array.from(cont.querySelectorAll(TEXTO))) {
            if (!(el instanceof HTMLElement)) continue
            const cs = getComputedStyle(el)
            const b = el.getBoundingClientRect()
            if (cs.display === 'none' || cs.visibility === 'hidden' || b.width < 2 || b.height < 2) continue
            const c = parse(cs.color)
            if (!c) continue
            const own = parse(cs.backgroundColor)
            let bg = bgBase
            if (own && own[3] > 0.85) bg = own.slice(0, 3)
            else {
              let a = el.parentElement
              while (a && a !== cont) {
                const p = parse(getComputedStyle(a).backgroundColor)
                if (p && p[3] > 0.85) {
                  bg = p.slice(0, 3)
                  break
                }
                a = a.parentElement
              }
            }
            const fg = [c[0] * c[3] + bg[0] * (1 - c[3]), c[1] * c[3] + bg[1] * (1 - c[3]), c[2] * c[3] + bg[2] * (1 - c[3])]
            const cr = ratio(fg, bg)
            const fs = parseFloat(cs.fontSize)
            const bold = Number(cs.fontWeight) >= 600
            const minimo = fs >= 24 || (fs >= 18.66 && bold) ? 3 : 4.5
            const chave = el.className || el.tagName
            contraste.set(chave, Math.min(contraste.get(chave) ?? 99, cr))
            if (cr < minimo) falha(id, 'contraste', `${chave} ${cr.toFixed(2)} < ${minimo}`)
          }
        }
        return {
          conferidas: 152,
          falhas,
          porTipo: Object.fromEntries(tipos),
          menorContraste: Math.min(...contraste.values()),
        }
      },
      {titulos: TITULOS, notasPrivadas: NOTAS_PRIVADAS},
    )
    expect(resultado.conferidas).toBe(152)
    expect(resultado.falhas).toEqual([])
    expect(resultado.menorContraste).toBeGreaterThanOrEqual(4.5)
    expect(erros).toEqual([])
    await ctx.close()
  })
}

test('retorno reutiliza a fita de 01 em 149, descolore em 151 e oferece créditos em 152', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'})
  await page.goto('/?grafico=svg#1')
  const palco = page.locator('main')
  await expect(palco).toHaveAttribute('data-estavel', '1')
  const fitas01 = await page.locator('.visual svg.fita-svg path').evaluateAll(ps => ps.map(p => p.getAttribute('d')))

  await page.evaluate(() => {
    location.hash = '149'
  })
  await expect(palco).toHaveAttribute('data-estavel', '149')
  const fitas149 = await page.locator('.visual svg.fita-svg path').evaluateAll(ps => ps.map(p => p.getAttribute('d')))
  expect(fitas149).toEqual(fitas01)
  await expect(palco).not.toHaveClass(/descolorir/)
  await expect(page.locator('.retorno .retorno-rotulo')).toHaveText('a mesma festa')

  await page.evaluate(() => {
    location.hash = '151'
  })
  await expect(palco).toHaveAttribute('data-estavel', '151')
  await expect(palco).toHaveClass(/descolorir/)
  await expect(page.locator('.retorno.descolorida')).toHaveCount(1)
  const traco = await page.locator('.retorno .fita-a').evaluate(el => getComputedStyle(el).stroke)
  expect(traco).toBe('rgb(185, 179, 162)')

  await page.evaluate(() => {
    location.hash = '152'
  })
  await expect(palco).toHaveAttribute('data-estavel', '152')
  await expect(palco).not.toHaveClass(/descolorir/)
  await expect(page.locator('.creditos-atalho')).toContainText('Referências e créditos')
  await expect(page.locator('.creditos-atalho')).toContainText('Enter')
})

test('foco visível no botão de mídia e nos diálogos por teclado', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'})
  await page.goto('/?grafico=svg#46')
  await expect(page.locator('main')).toHaveAttribute('data-estavel', '46')
  await page.keyboard.press('Tab')
  const focoMidia = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    const cs = el ? getComputedStyle(el) : null
    return {classe: el?.className ?? '', focoVisivel: !!el?.matches(':focus-visible'), outline: cs?.outlineStyle ?? '', largura: cs ? parseFloat(cs.outlineWidth) : 0}
  })
  expect(focoMidia.classe).toContain('tocar')
  expect(focoMidia.focoVisivel).toBe(true)
  expect(focoMidia.outline).toBe('solid')
  expect(focoMidia.largura).toBeGreaterThanOrEqual(2)

  await page.keyboard.press('m')
  await expect(page.locator('dialog#mapa[open]')).toHaveCount(1)
  const focoMapa = await page.evaluate(() => {
    const el = document.activeElement as HTMLInputElement | null
    const cs = el ? getComputedStyle(el) : null
    return {tag: el?.tagName ?? '', tipo: el?.type ?? '', focoVisivel: !!el?.matches(':focus-visible'), outline: cs?.outlineStyle ?? ''}
  })
  expect(focoMapa.tag).toBe('INPUT')
  expect(focoMapa.tipo).toBe('search')
  expect(focoMapa.focoVisivel).toBe(true)
  expect(focoMapa.outline).toBe('solid')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog#mapa[open]')).toHaveCount(0)
})
