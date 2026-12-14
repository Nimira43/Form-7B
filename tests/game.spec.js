// The things around the incidents: the opening, Synyta, saving, and the office reacting.
import { test, expect } from '@playwright/test'
import { start, act, settle, drain, flags } from './helpers.js'
import { fresh, after4471 } from './seeds.js'

test('the opening film plays, can be skipped, and leads into the game', async ({ page }) => {
  await start(page)
  expect(await page.evaluate(() => form7b.blocked())).toBe(true) // the cover card
  await page.locator('#cv').click() // start the film
  await page.waitForTimeout(1500)
  await page.locator('#cv').click() // skip
  await settle(page)
  await expect(page.locator('#loc')).toHaveText('Department of Impossible Administration')
  await expect(page.locator('#incident')).toHaveText('Incident 4471')
})

test('Synyta gives three hints per incident, then refuses', async ({ page }) => {
  await start(page, fresh())
  await act(page, null, 915, 40) // her web, top right of the office
  await expect(page.locator('#line')).toBeVisible()
  expect(await page.evaluate(() => form7b.st.hints['4471'])).toBe(1)
  await page.evaluate(() => {
    form7b.st.hints['4471'] = 3
  })
  await act(page, null, 915, 40)
  expect(await page.evaluate(() => form7b.st.hints['4471'])).toBe(3)
  expect(await page.evaluate(() => form7b.st.retorts)).toContain('diva') // learned from her refusal
})

test('progress is saved and restored', async ({ page }) => {
  await start(page, fresh())
  await act(page, 'Take', 340, 305)
  await page.reload()
  await page.waitForFunction(() => window.form7b)
  await expect(page.locator('#line')).toContainText('Welcome back')
  await drain(page)
  expect((await flags(page)).report).toBe(true)
})

test('the Committee reacts when you return from a closed incident', async ({ page }) => {
  const s = after4471()
  s.st.scene = 'valley'
  delete s.st.f.ack4471
  await start(page, s)
  await page.evaluate(() => form7b.g.travel('office'))
  await expect(page.locator('#who')).toHaveText('The Committee')
  await settle(page)
  expect((await flags(page)).ack4471).toBe(true)
})

test('a new game wipes the save after a second click', async ({ page }) => {
  await start(page, after4471())
  await page.locator('#newgame').click()
  await expect(page.locator('#newgame')).toHaveText('Sure? Click again')
  await page.locator('#newgame').click()
  expect((await flags(page)).solved).toBeFalsy()
})
