import {test, expect, type BrowserContext, type Page} from '@playwright/test'
import telas from '../../conteudo/palco.json' with {type: 'json'}
import falas from '../../conteudo/falas.json' with {type: 'json'}
import midias from '../../conteudo/midias.json' with {type: 'json'}
import acervo from '../../conteudo/acervo.json' with {type: 'json'}

async function bloquearInternet(context: BrowserContext) {
  const externas: string[] = []
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.hostname === '127.0.0.1') return route.continue()
    externas.push(url.href)
    return route.abort()
  })
  return externas
}

function coletarErros(page: Page) {
  const erros: string[] = []
  page.on('pageerror', e => erros.push(e.message))
  return erros
}

test('sem rede externa, sem WebGL e com movimento reduzido: 152 telas, sínteses, dados, mapa e créditos acessíveis', async ({browser}) => {
  const context = await browser.newContext({reducedMotion: 'reduce'})
  const externas = await bloquearInternet(context)
  const page = await context.newPage()
  const erros = coletarErros(page)
  await page.goto('/?grafico=svg#1')
  const estado = await page.evaluate(() => window.__sala?.())
  expect(estado?.grafico).toBe(false)
  expect(estado?.reduzido).toBe(true)

  const resultado = await page.evaluate(
    async ({midias, notas}) => {
      const wait = (ms = 30) => new Promise(r => setTimeout(r, ms))
      const norm = (s: string) => s.replace(/\s+/g, ' ').trim()
      const cont = document.getElementById('conteudo') as HTMLElement
      const palco = document.getElementById('palco') as HTMLElement
      const falhas: string[] = []
      const textos: Record<number, string> = {}
      for (let id = 1; id <= 152; id++) {
        if (id > 1) {
          location.hash = String(id)
          await wait()
        }
        if (palco.dataset.estavel !== String(id)) falhas.push(`${id}: não estabilizou`)
        const txt = norm(cont.innerText)
        textos[id] = txt
        if (txt.includes(notas[id - 1])) falhas.push(`${id}: nota privada no palco`)
        if (!cont.querySelector('.texto h1')?.textContent?.trim()) falhas.push(`${id}: sem título`)
        const m = midias.find(x => x.id === id)
        if (!m) continue
        const img = cont.querySelector<HTMLImageElement>('.midia-quadro img')
        if (!img) {
          falhas.push(`${id}: sem cartaz`)
          continue
        }
        if (!img.complete || img.naturalWidth === 0) {
          await wait(150)
        }
        if (!img.complete || img.naturalWidth === 0) falhas.push(`${id}: cartaz não carregou (${img.getAttribute('src')})`)
        if (m.tipo === 'imagem') {
          if (img.getAttribute('src') !== m.arquivo) falhas.push(`${id}: arquivo de imagem divergente`)
        } else if (m.tipo === 'youtube') {
          if (img.getAttribute('src') !== m.cartaz) falhas.push(`${id}: cartaz de vídeo online divergente`)
          if (!cont.querySelector('.midia .tocar')) falhas.push(`${id}: botão de reprodução ausente`)
          if (!cont.querySelector('.midia-legenda')?.textContent?.includes(m.idioma ?? '')) falhas.push(`${id}: legenda sem idioma`)
        } else if (m.tipo === 'sintese') {
          if (img.getAttribute('src') !== m.cartaz) falhas.push(`${id}: cartaz de síntese divergente`)
          if (!norm(cont.querySelector('.midia-sintese figcaption')?.textContent ?? '').includes(norm(m.sintese ?? ''))) {
            falhas.push(`${id}: síntese ausente ou alterada`)
          }
          if (cont.querySelector('.selo-sintese')?.textContent !== 'Síntese') falhas.push(`${id}: selo de síntese ausente`)
        }
      }
      const dados: Record<string, number[]> = {}
      for (const [id, txt] of Object.entries(textos)) {
        for (const token of ['21,2%', '27,5%', '43.995', '12.082', '2,6 milh', '21,3', '11,7', '9h36']) {
          if (txt.includes(token)) (dados[token] ??= []).push(Number(id))
        }
      }
      return {falhas, dados, total: Object.keys(textos).length}
    },
    {midias, notas: falas.map(f => f.notes.replace(/\s+/g, ' ').trim())},
  )
  expect(resultado.total).toBe(152)
  expect(resultado.falhas).toEqual([])
  for (const [token, ids] of Object.entries({
    '21,2%': [66],
    '27,5%': [73],
    '43.995': [74],
    '12.082': [74],
    '21,3': [113],
    '11,7': [113],
    '9h36': [115],
  })) {
    for (const id of ids) expect(resultado.dados[token], `${token} em ${id}`).toContain(id)
  }
  expect(resultado.dados['2,6 milh']?.length).toBeGreaterThan(0)

  // Mapa: busca pública não encontra notas privadas; filtro por integrante; salto com retorno.
  await page.locator('body').click({position: {x: 2, y: 2}})
  await page.keyboard.press('m')
  await expect(page.locator('dialog#mapa[open]')).toHaveCount(1)
  const busca = page.locator('dialog#mapa input[type="search"]')
  await busca.fill('doméstico variava segundo')
  await expect(page.locator('.mapa-item:visible')).toHaveCount(0)
  await expect(page.locator('.mapa-vazio')).toBeVisible()
  await busca.fill('')
  await page.locator('dialog#mapa select').selectOption('3')
  await expect(page.locator('.mapa-item:visible')).toHaveCount(21)
  await expect(page.locator('.mapa-item:visible').first()).toHaveAttribute('data-speaker', '3')
  await busca.fill('Sufragistas')
  await expect(page.locator('.mapa-item:visible')).toHaveCount(1)
  await expect(page.locator('.mapa-item:visible')).toHaveAttribute('data-id', '46')
  await page.locator('.mapa-item:visible').click()
  await expect(page.locator('dialog#mapa[open]')).toHaveCount(0)
  await expect(page.locator('#palco')).toHaveAttribute('data-id', '46')
  await expect(page.locator('#palco')).toHaveAttribute('data-estavel', '46')
  await page.keyboard.press('Backspace')
  await expect(page.locator('#palco')).toHaveAttribute('data-id', '152')
  await expect(page.locator('#palco')).toHaveAttribute('data-estavel', '152')

  // Créditos completos offline.
  await page.keyboard.press('Enter')
  const creditos = page.locator('dialog#creditos[open]')
  await expect(creditos).toHaveCount(1)
  const textoCreditos = await creditos.innerText()
  expect(textoCreditos).toContain('Referências e créditos')
  expect(textoCreditos).toContain('Silvera')
  expect(textoCreditos).toContain('Silveira')
  expect(textoCreditos).toContain('SAMEORIGIN')
  expect(textoCreditos).toContain('BEAUVOIR')
  expect(textoCreditos).toContain('COSTA')
  expect(textoCreditos).toContain('SCOTT')
  for (const m of midias) {
    expect(textoCreditos, `crédito de ${m.id}`).toContain(m.titulo)
    expect(textoCreditos, `síntese de ${m.id} nos créditos`).toContain(m.sintese)
  }
  for (const a of acervo) expect(textoCreditos).toContain(a.label)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog#creditos[open]')).toHaveCount(0)

  expect(externas).toEqual([])
  expect(erros).toEqual([])
  await context.close()
})

test('sem WebGL nativo e sem internet, o apresentador privado permanece isolado do palco', async ({browser, request}) => {
  const context = await browser.newContext({viewport: {width: 1366, height: 768}})
  const externas = await bloquearInternet(context)
  await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, tipo: string, ...args: unknown[]) {
      if (tipo === 'webgl2' || tipo === 'webgl' || tipo === 'experimental-webgl') return null
      return (original as (...a: unknown[]) => unknown).call(this, tipo, ...args)
    } as typeof HTMLCanvasElement.prototype.getContext
    Object.defineProperty(Screen.prototype, 'isExtended', {get: () => true, configurable: true})
  })
  const proj = await context.newPage()
  const erros = coletarErros(proj)
  await proj.goto('/#112')
  await expect(proj.locator('#palco')).toHaveAttribute('data-estavel', '112')
  await expect(proj.locator('#grafico')).toBeHidden()
  expect(await proj.evaluate(() => window.__sala?.().grafico)).toBe(false)
  await expect(proj.locator('.texto h1')).toHaveText(telas[111].title)
  const palcoTexto = await proj.locator('#conteudo').innerText()
  expect(palcoTexto).not.toContain(falas[111].notes)

  const ap = await context.newPage()
  await ap.goto('/apresentador.html')
  await expect(ap.locator('#revelar')).toBeEnabled()
  await ap.locator('#revelar').click()
  await expect(ap.locator('.mesa-notas p')).toHaveText(falas[111].notes)
  await ap.locator('[data-acao="avancar"]').click()
  await expect(proj.locator('#palco')).toHaveAttribute('data-id', '113')
  await expect(proj.locator('#palco')).toHaveAttribute('data-estavel', '113')
  await expect(ap.locator('.mesa-wrap')).toHaveAttribute('data-tela', '113')
  await expect(ap.locator('.mesa-notas p')).toHaveText(falas[112].notes)
  expect(await proj.locator('#conteudo').innerText()).not.toContain(falas[112].notes)
  expect(erros).toEqual([])
  expect(externas).toEqual([])

  // O bundle público não carrega nenhuma nota; o bundle do apresentador carrega.
  const html = await (await request.get('/')).text()
  const publicos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map(m => m[1])
  expect(publicos.length).toBeGreaterThan(0)
  for (const src of publicos) {
    const js = await (await request.get(src)).text()
    for (const f of falas) expect(js.includes(f.notes), `nota de ${f.id} em ${src}`).toBe(false)
  }
  const apHtml = await (await request.get('/apresentador.html')).text()
  const privados = [...apHtml.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map(m => m[1])
  let contemNota = false
  for (const src of privados) {
    const js = await (await request.get(src)).text()
    if (falas.some(f => js.includes(f.notes))) contemNota = true
  }
  expect(contemNota).toBe(true)
  await context.close()
})

test('WebGL ausente ou perdido não interrompe a navegação', async ({browser}) => {
  // Ausente desde o início, sem o parâmetro ?grafico=svg.
  const semCtx = await browser.newContext()
  await semCtx.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, tipo: string, ...args: unknown[]) {
      if (tipo === 'webgl2' || tipo === 'webgl' || tipo === 'experimental-webgl') return null
      return (original as (...a: unknown[]) => unknown).call(this, tipo, ...args)
    } as typeof HTMLCanvasElement.prototype.getContext
  })
  const p1 = await semCtx.newPage()
  const erros1 = coletarErros(p1)
  await p1.goto('/#1')
  await expect(p1.locator('#palco')).toHaveAttribute('data-estavel', '1')
  await expect(p1.locator('#grafico')).toBeHidden()
  expect(await p1.evaluate(() => window.__sala?.().grafico)).toBe(false)
  await p1.keyboard.press('ArrowRight')
  await expect(p1.locator('#palco')).toHaveAttribute('data-id', '2')
  await expect(p1.locator('#palco')).toHaveAttribute('data-estavel', '2')
  await p1.evaluate(() => {
    location.hash = '70'
  })
  await expect(p1.locator('#palco')).toHaveAttribute('data-estavel', '70')
  await expect(p1.locator('.texto h1')).toHaveText(telas[69].title)
  expect(erros1).toEqual([])
  await semCtx.close()

  // WebGL funcionando e perdido durante o uso.
  const comCtx = await browser.newContext()
  const p2 = await comCtx.newPage()
  const erros2 = coletarErros(p2)
  await p2.goto('/#1')
  await expect(p2.locator('#palco')).toHaveAttribute('data-estavel', '1')
  await expect.poll(() => p2.evaluate(() => window.__sala?.().grafico)).toBe(true)
  const perdeu = await p2.evaluate(() => {
    const canvas = document.getElementById('grafico') as HTMLCanvasElement
    const gl = canvas.getContext('webgl2')
    const ext = gl?.getExtension('WEBGL_lose_context')
    if (!ext) return false
    ext.loseContext()
    return true
  })
  expect(perdeu).toBe(true)
  await expect.poll(() => p2.evaluate(() => window.__sala?.().grafico)).toBe(false)
  await expect(p2.locator('#grafico')).toBeHidden()
  await expect(p2.locator('#aviso')).toContainText('WebGL indisponível')
  await p2.keyboard.press('ArrowRight')
  await expect(p2.locator('#palco')).toHaveAttribute('data-id', '2')
  await expect(p2.locator('#palco')).toHaveAttribute('data-estavel', '2')
  await p2.evaluate(() => {
    location.hash = '149'
  })
  await expect(p2.locator('#palco')).toHaveAttribute('data-estavel', '149')
  await expect(p2.locator('.retorno-rotulo')).toContainText('a mesma festa')
  await p2.evaluate(() => {
    location.hash = '152'
  })
  await expect(p2.locator('#palco')).toHaveAttribute('data-estavel', '152')
  await p2.keyboard.press('Enter')
  await expect(p2.locator('dialog#creditos[open]')).toContainText('Referências e créditos')
  await p2.keyboard.press('Escape')
  expect(erros2).toEqual([])
  await comCtx.close()
})

test('falha após iniciar o player elimina controles mortos e entrega o argumento no palco', async ({page}) => {
  await page.route('https://www.youtube.com/iframe_api', route => route.fulfill({
    contentType: 'text/javascript',
    body: `window.YT = { Player: class {
      constructor(el, opts) {
        el.replaceWith(document.createElement('iframe'))
        queueMicrotask(() => opts.events.onReady())
        window.falha = () => opts.events.onError({data: 150})
      }
      playVideo(){}
      destroy(){ document.querySelector('iframe')?.remove() }
    }}
    window.onYouTubeIframeAPIReady()`,
  }))
  await page.goto('/#9')
  await page.locator('.tocar').click()
  await expect(page.locator('[data-a="parar"]')).toBeVisible()
  await page.evaluate('window.falha()')
  await expect(page.locator('iframe,.controles-midia')).toHaveCount(0)
  await expect(page.locator('.midia-erro')).toContainText('150')
  await expect(page.locator('#conteudo')).toContainText(midias.find(m => m.id === 9)!.sintese)
  await page.locator('.tocar-voltar').click()
  await expect(page.locator('.midia-quadro img')).toBeVisible()
})

test('ao repetir automaticamente o Short para, e a tela aguarda o passador', async ({page}) => {
  await page.route('https://www.youtube.com/iframe_api', route => route.fulfill({
    contentType:'text/javascript',
    body:`window.YT = { PlayerState: {PLAYING:1, PAUSED:2}, Player:class {
      constructor(el, opts) {
        this.events = opts.events
        this.tempo = 59.5
        queueMicrotask(() => opts.events.onReady())
      }
      getDuration(){return 59.84}
      getCurrentTime(){return this.tempo}
      getPlayerState(){return this.estado}
      playVideo(){
        this.estado = 1
        this.events.onStateChange({data:1})
        setTimeout(() => {this.tempo = 0.1}, 800)
      }
      pauseVideo(){this.estado = 2; this.events.onStateChange({data:2})}
      destroy(){}
    }}
    window.onYouTubeIframeAPIReady()`,
  }))
  await page.goto('/?grafico=svg#130')
  await page.locator('.tocar').click()
  await expect.poll(() => page.evaluate(() => window.__sala?.().midia)).toBe('tocando')
  await expect.poll(() => page.evaluate(() => window.__sala?.().midia)).toBe('fim')
  await expect(page.locator('#palco')).toHaveAttribute('data-id','130')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.controles-midia')).toHaveCount(0)
})

test('Shorts de duas criadoras: crédito, quadro vertical e síntese se não houver rede', async ({page}) => {
  await page.route('https://www.youtube.com/**', route => route.abort())
  await page.goto('/?grafico=svg#130')
  for (const [id, autora] of [[130,'Lu Monteiro'],[131,'Jailine Nunes']] as const) {
    await expect(page.locator('.midia-legenda')).toContainText(autora)
    const box = await page.locator('.midia-quadro').boundingBox()
    expect(box!.width / box!.height).toBeCloseTo(9/16, 2)
    const botao = page.locator('.tocar[data-tipo=youtube]')
    expect(await botao.getAttribute('data-video')).toHaveLength(11)
    await botao.click()
    await expect(page.locator('.midia-erro')).toContainText(autora)
    await expect(page.locator('video,iframe')).toHaveCount(0)
    await expect(page.locator('#palco')).toHaveAttribute('data-id',String(id))
    await page.keyboard.press('ArrowRight')
  }
  await expect(page.locator('#palco')).toHaveAttribute('data-id','132')
})

test('perda de rede durante a reprodução: YouTube cai para o cartaz sem avançar', async ({browser}) => {
  // YouTube: perda de rede durante a reprodução e tentativa seguinte com a API já carregada.
  const ctxOnline = await browser.newContext()
  const q = await ctxOnline.newPage()
  const errosOnline = coletarErros(q)
  await q.goto('/?grafico=svg#46')
  await expect(q.locator('#palco')).toHaveAttribute('data-estavel', '46')
  await q.locator('.midia .tocar').click()
  await q.waitForSelector('.midia-quadro iframe', {timeout: 20000})
  await q.waitForTimeout(2200)
  if (await q.evaluate(() => window.__sala?.().midia === 'pronta')) {
    await q.locator('.midia-quadro iframe').click()
  }
  await expect.poll(() => q.evaluate(() => window.__sala?.().midia), {timeout: 15000}).toBe('tocando')
  await ctxOnline.setOffline(true)
  await q.waitForTimeout(4000)
  const durante = await q.evaluate(() => ({
    id: document.getElementById('palco')?.dataset.id,
    midia: window.__sala?.().midia,
    controles: document.querySelectorAll('.controles-midia button').length,
  }))
  expect(durante.id).toBe('46')
  expect(['tocando', 'pausada', 'erro']).toContain(String(durante.midia))
  const botaoParar = q.locator('.controles-midia [data-a="parar"]')
  if (await botaoParar.count()) await botaoParar.click()
  await expect(q.locator('#palco')).toHaveAttribute('data-id', '46')
  await expect(q.locator('.midia-quadro img')).toHaveAttribute('src', midias.find(m => m.id === 46)!.cartaz!)
  await expect(q.locator('.midia .tocar')).toBeVisible()

  // Sem internet e com a API já em memória, uma nova reprodução cai no cartaz em vez de ficar vazia.
  await q.evaluate(() => {
    location.hash = '9'
  })
  await expect(q.locator('#palco')).toHaveAttribute('data-estavel', '9')
  await q.locator('.midia .tocar').click()
  await expect(q.locator('.midia-erro')).toBeVisible({timeout: 15000})
  await expect(q.locator('.tocar-voltar')).toBeVisible()
  await expect(q.locator('#palco')).toHaveAttribute('data-id', '9')
  const estadoErro = await q.evaluate(() => ({
    midia: window.__sala?.().midia,
    players: document.querySelectorAll('#conteudo video, #conteudo iframe').length,
    controles: document.querySelectorAll('.controles-midia button').length,
  }))
  expect(estadoErro).toEqual({midia: 'erro', players: 0, controles: 0})
  await q.locator('.tocar-voltar').click()
  await expect(q.locator('.midia-erro')).toHaveCount(0)
  await expect(q.locator('.midia-quadro img')).toHaveAttribute('src', midias.find(m => m.id === 9)!.cartaz!)
  await expect(q.locator('.midia .tocar')).toBeVisible()
  await expect(q.locator('#palco')).toHaveAttribute('data-id', '9')
  await expect(q.locator('.texto h1')).toHaveText(telas[8].title)
  expect(errosOnline).toEqual([])
  await ctxOnline.setOffline(false)
  await ctxOnline.close()
})
