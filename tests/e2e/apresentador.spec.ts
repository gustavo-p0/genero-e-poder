import {test, expect, type BrowserContext} from '@playwright/test'
import telas from '../../conteudo/palco.json' with {type: 'json'}
import falas from '../../conteudo/falas.json' with {type: 'json'}

async function janelaApresentador(context: BrowserContext, estendido: boolean) {
  const page = await context.newPage()
  if (estendido) {
    await page.addInitScript(() => {
      Object.defineProperty(Screen.prototype, 'isExtended', {get: () => true, configurable: true})
    })
  }
  await page.goto('/apresentador.html')
  return page
}

test('janela do apresentador nasce coberta e não revela sem área estendida', async ({context}) => {
  const proj = await context.newPage()
  await proj.goto('/?grafico=svg#19')
  await expect(proj.locator('main')).toHaveAttribute('data-estavel', '19')
  const ap = await context.newPage()
  await ap.goto('/apresentador.html')
  await expect(ap.locator('#cobertura')).toBeVisible()
  await expect(ap.locator('#revelar')).toBeDisabled()
  await expect(ap.locator('#protecao-motivo')).toContainText('roteiro impresso')
  await expect(ap.locator('#sincronia-status')).toContainText('Projeção conectada')
  await ap.evaluate(() => (document.getElementById('revelar') as HTMLButtonElement).click())
  await expect(ap.locator('#mesa')).toBeHidden()
  expect(await ap.locator('body').innerText()).not.toContain(falas[18].notes)
  expect(await ap.locator('body').innerText()).not.toContain(falas[18].direction)
  expect(await proj.locator('#conteudo').innerText()).not.toContain(falas[18].notes)
})

test('mesa sincronizada mostra notas privadas, passagens e não cria segundo player', async ({context}) => {
  const proj = await context.newPage()
  const erros: string[] = []
  proj.on('pageerror', e => erros.push(e.message))
  await proj.goto('/?grafico=svg#19')
  await expect(proj.locator('main')).toHaveAttribute('data-estavel', '19')
  const ap = await janelaApresentador(context, true)
  ap.on('pageerror', e => erros.push(e.message))
  await expect(ap.locator('#revelar')).toBeEnabled()
  await expect(ap.locator('#monitor-status')).toContainText('área estendida detectada')
  await ap.locator('#revelar').click()
  await expect(ap.locator('#mesa')).toBeVisible()
  await expect(ap.locator('.mesa-wrap')).toHaveAttribute('data-tela', '19')
  await expect(ap.locator('.mesa-atual h2')).toHaveText(telas[18].title)
  await expect(ap.locator('.mesa-notas p')).toHaveText(falas[18].notes)
  await expect(ap.locator('.mesa-fala p')).toHaveText(falas[18].original)
  await expect(ap.locator('.mesa-troca')).toContainText('Integrante 2')
  await expect(ap.locator('#mesa video, #mesa iframe, #mesa .tocar, #mesa audio')).toHaveCount(0)
  expect(await proj.locator('#conteudo').innerText()).not.toContain(falas[18].notes)

  await ap.locator('[data-acao="avancar"]').click()
  await expect(proj.locator('main')).toHaveAttribute('data-id', '20')
  await expect(ap.locator('.mesa-wrap')).toHaveAttribute('data-tela', '20')
  await expect(ap.locator('.mesa-atual h2')).toHaveText(telas[19].title)
  await ap.locator('[data-acao="voltar"]').click()
  await expect(proj.locator('main')).toHaveAttribute('data-id', '19')
  await expect(ap.locator('.mesa-wrap')).toHaveAttribute('data-tela', '19')

  for (const [id, proximo] of [
    [39, 3],
    [60, 4],
    [102, 5],
  ] as const) {
    await ap.locator('.mesa-ir input').fill(String(id))
    await ap.locator('.mesa-ir button').click()
    await expect(proj.locator('main')).toHaveAttribute('data-id', String(id))
    await expect(ap.locator('.mesa-wrap')).toHaveAttribute('data-tela', String(id))
    await expect(ap.locator('.mesa-troca')).toContainText(`Integrante ${proximo}`)
    await expect(ap.locator('.mesa-notas p')).toHaveText(falas[id - 1].notes)
  }

  await ap.locator('.mesa-ir input').fill('153')
  await ap.locator('.mesa-ir button').click()
  await expect(proj.locator('main')).toHaveAttribute('data-id', '152')
  await expect(ap.locator('.mesa-wrap')).toHaveAttribute('data-tela', '152')
  await expect(ap.locator('.mesa-proxima.mesa-fim')).toHaveCount(1)
  await expect(ap.locator('.mesa-proxima')).toContainText('Última tela')
  await expect(ap.locator('.mesa-proxima')).not.toContainText('A seguir')
  await expect(ap.locator('.mesa-troca')).toHaveCount(0)

  await ap.locator('.mesa-ir input').fill('200')
  await ap.locator('.mesa-ir button').click()
  await expect(ap.locator('.mesa-erro')).toHaveText('Escolha um número inteiro de 1 a 153.')
  await expect(proj.locator('main')).toHaveAttribute('data-id', '152')

  // Comandos repetidos com o mesmo comandoId não avançam duas vezes.
  await proj.evaluate(() => {
    location.hash = '20'
  })
  await expect(proj.locator('main')).toHaveAttribute('data-estavel', '20')
  await proj.evaluate(() => {
    const c = new BroadcastChannel('genero-poder')
    c.postMessage({tipo: 'comando', sessao: '', comandoId: 'repetido-1', acao: 'avancar'})
    c.postMessage({tipo: 'comando', sessao: '', comandoId: 'repetido-1', acao: 'avancar'})
    setTimeout(() => c.close(), 800)
  })
  await expect(proj.locator('main')).toHaveAttribute('data-id', '21')
  await proj.waitForTimeout(500)
  await expect(proj.locator('main')).toHaveAttribute('data-id', '21')

  await ap.locator('[data-cobrir]').click()
  await expect(ap.locator('#cobertura')).toBeVisible()
  await expect(ap.locator('#mesa')).toBeHidden()
  expect(await ap.locator('body').innerText()).not.toContain(falas[19].notes)
  expect(erros).toEqual([])
})

test('recarregar, trocar a configuração de monitores e perder a projeção recobrem as notas', async ({context}) => {
  const proj = await context.newPage()
  await proj.goto('/?grafico=svg#10')
  await expect(proj.locator('main')).toHaveAttribute('data-estavel', '10')
  const ap = await janelaApresentador(context, true)
  await ap.locator('#revelar').click()
  await expect(ap.locator('.mesa-notas p')).toHaveText(falas[9].notes)

  await ap.reload()
  await expect(ap.locator('#cobertura')).toBeVisible()
  await expect(ap.locator('#mesa')).toBeHidden()
  expect(await ap.locator('body').innerText()).not.toContain(falas[9].notes)
  await expect(ap.locator('#revelar')).toBeEnabled()
  await ap.locator('#revelar').click()
  await expect(ap.locator('.mesa-notas p')).toHaveText(falas[9].notes)

  // Simula alteração de monitor (assinatura da tela muda) e dispara o evento de resize.
  await ap.evaluate(() => {
    Object.defineProperty(window.screen, 'width', {value: 811, configurable: true})
    window.dispatchEvent(new Event('resize'))
  })
  await expect(ap.locator('#cobertura')).toBeVisible()
  await expect(ap.locator('#protecao-motivo')).toContainText('configuração de monitores mudou')
  await expect(ap.locator('#mesa')).toBeHidden()

  await ap.locator('#revelar').click()
  await expect(ap.locator('.mesa-notas p')).toHaveText(falas[9].notes)
  await proj.close()
  await expect(ap.locator('#cobertura')).toBeVisible({timeout: 17000})
  await expect(ap.locator('#protecao-motivo')).toContainText('Sem contato com a projeção')
  expect(await ap.locator('body').innerText()).not.toContain(falas[9].notes)

  // Nova projeção: a sessão muda e a mesa revelada volta a cobrir.
  const proj2 = await context.newPage()
  await proj2.goto('/?grafico=svg#10')
  await expect(ap.locator('#sincronia-status')).toContainText('Projeção conectada', {timeout: 8000})
  await ap.locator('#revelar').click()
  await expect(ap.locator('.mesa-notas p')).toHaveText(falas[9].notes)
  await proj2.reload()
  await expect(ap.locator('#cobertura')).toBeVisible({timeout: 8000})
  await expect(ap.locator('#protecao-motivo')).toContainText('A projeção foi reiniciada')
  await expect(ap.locator('#mesa')).toBeHidden()
})

test('atalho P abre a janela independente já coberta', async ({context}) => {
  const proj = await context.newPage()
  await proj.goto('/?grafico=svg#1')
  const [popup] = await Promise.all([context.waitForEvent('page'), proj.keyboard.press('p')])
  await popup.waitForLoadState()
  expect(popup.url()).toContain('/apresentador.html')
  await expect(popup.locator('#cobertura')).toBeVisible()
  await expect(popup.locator('#revelar')).toBeDisabled()
  await expect(popup.locator('#sincronia-status')).toContainText('Projeção conectada')
  expect(await popup.locator('body').innerText()).not.toContain(falas[0].notes)
})
