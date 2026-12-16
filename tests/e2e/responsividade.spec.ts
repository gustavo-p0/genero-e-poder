import {test, expect} from '@playwright/test'

for (const viewport of [{width: 320, height: 568}, {width: 390, height: 844}, {width: 768, height: 1024}]) {
  test(`mídias e ementa em ${viewport.width}x${viewport.height}`, async ({page}) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({reducedMotion: 'reduce'})
    await page.goto('/?grafico=svg#46')
    for (const id of [46, 3, 9, 56, 85, 91, 112, 130, 131, 153]) {
      await page.evaluate(n => { location.hash = String(n) }, id)
      await expect(page.locator('#palco')).toHaveAttribute('data-id', String(id))
      const content = page.locator('#conteudo')
      expect(await content.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
      if (id === 153) {
        await expect(page.locator('.ementa-lista li')).toHaveCount(5)
        await page.locator('.ementa-lista li').last().scrollIntoViewIfNeeded()
        continue
      }
      const text = await page.locator('.texto').boundingBox()
      const media = await page.locator('.midia').boundingBox()
      expect(text).not.toBeNull()
      expect(media).not.toBeNull()
      if (!text || !media) throw new Error('Composição incompleta')
      expect(media.y).toBeGreaterThanOrEqual(text.y + text.height - 1)
      if (![3, 130, 131].includes(id)) {
        const player = await page.locator('.midia-quadro').boundingBox()
        expect(player).not.toBeNull()
        if (!player) throw new Error('Player ausente')
        expect(player.width).toBeGreaterThanOrEqual(viewport.width * .85)
        expect(player.width / player.height).toBeCloseTo(16 / 9, 1)
      }
      await expect(page.locator('.fio-trilha')).toBeVisible()
    }
  })
}
