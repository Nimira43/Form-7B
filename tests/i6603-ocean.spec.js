import { test, expect } from '@playwright/test'
import {
  start,
  act,
  liftTo,
  argue,
  talkToSelf,
  settle,
  drain,
  flags,
  inPocket,
  stamps,
  expectEnding,
} from './helpers.js'
import { after5502 } from './seeds.js'

const TAXATION = {
  paperwork: 'in the post',
  triplicate: 'filed it in triplicate',
  "doesn't exist": "It's pending",
}

test.describe('Incident 6603: Ocean of Administrative Forms', () => {
  test('the proper route', async ({ page }) => {
    await start(page, after5502())
    await act(page, 'Take', 340, 305)
    expect(await inPocket(page, 'report6603')).toBe(true)
    await liftTo(page, 'Ocean')

    // a watched parcel never arrives: ask, then walk away and stop watching
    await act(page, 'Talk', 330, 380)
    expect((await flags(page)).o_asked).toBe(true)
    await act(page, null, 820, 505)
    await page.evaluate(() => {
      form7b.g.anim.pelicanLast = performance.now() - 10000 // skip the wait
    })
    await settle(page)
    expect(await stamps(page)).toContain('PENDING')

    await act(page, 'Talk', 640, 260) // the Staplesaurus: triplicate
    await act(page, 'Talk', 205, 370) // Taxation
    await argue(page, TAXATION)
    expect((await flags(page)).o_light).toBe(true)

    await act(page, 'PENDING', 790, 266) // the form that doesn't exist
    await act(page, 'DENIED', 500, 410) // deny the rejected boat
    await act(page, 'PENDING', 640, 260) // freeze the Staplesaurus
    await act(page, 'Take', 500, 410) // sail
    await expectEnding(page, 'FOUND (PENDING)')
    expect(await inPocket(page, 'indexcard')).toBe(true)
  })

  test('watching the pelican stops the delivery', async ({ page }) => {
    await start(page, after5502())
    await act(page, 'Take', 340, 305)
    await liftTo(page, 'Ocean')
    await act(page, 'Talk', 330, 380)
    await page.evaluate(() => {
      form7b.g.anim.pelicanLast = performance.now() - 10000
    })
    await page.waitForTimeout(500) // standing right next to him
    expect(await stamps(page)).not.toContain('PENDING')
  })

  test('the cheat: sail the New Game button', async ({ page }) => {
    await start(page, after5502())
    await act(page, 'Take', 340, 305)
    await liftTo(page, 'Ocean')
    await talkToSelf(page, 760)
    expect((await flags(page)).o_fourth).toBe(true)
    await page.locator('#newgame').click()
    await drain(page)
    await expect(page.locator('#newgame')).toHaveText('On loan')
    await expectEnding(page, 'BUTTON BORROWED')
    await expect(page.locator('#newgame')).toHaveText('New game')
  })
})
