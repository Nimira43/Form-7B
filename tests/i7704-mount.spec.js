import { test, expect } from '@playwright/test'
import {
  start,
  act,
  choose,
  dance,
  useItem,
  liftTo,
  talkToSelf,
  settle,
  flags,
  inPocket,
  expectEnding,
} from './helpers.js'
import { after6603 } from './seeds.js'

test.describe('Incident 7704: Mount Bureaucracy', () => {
  test('the proper route', async ({ page }) => {
    await start(page, after6603())
    await act(page, 'Take', 340, 305)
    expect(await inPocket(page, 'report7704')).toBe(true)
    await liftTo(page, 'Mount')

    await act(page, 'Talk', 396, 320) // Gwendolyn, HR
    await choose(page, 'climb')
    await choose(page, 'Goodbye')

    await act(page, 'Talk', 170, 390) // the Queen of Pigeons dances
    await dance(page)
    expect(await inPocket(page, 'assent')).toBe(true)
    await useItem(page, 'Royal Assent', 396, 320)

    // back to the office for a reference from Colin
    await act(page, 'Take', 60, 350)
    await expect(page.locator('#loc')).toHaveText('Department of Impossible Administration')
    await act(page, 'Talk', 135, 210)
    expect(await inPocket(page, 'reference')).toBe(true)
    await liftTo(page, 'Mount')
    await useItem(page, "Colin's reference", 396, 320)
    expect(await inPocket(page, 'climbpermit')).toBe(true)

    await act(page, 'TRANSFERRED', 596, 410) // the crate's this-way-up-ness
    await act(page, 'TRANSFERRED', 660, 300) // onto the elevator
    expect((await flags(page)).m_upright).toBe(true)
    await act(page, 'Take', 664, 380) // ride up
    await expectEnding(page, 'SUMMITTED')
    expect(await inPocket(page, 'slip')).toBe(true)
  })

  test('a wrong dance move is refused', async ({ page }) => {
    await start(page, after6603())
    await act(page, 'Take', 340, 305)
    await liftTo(page, 'Mount')
    await act(page, 'Talk', 170, 390)
    await settle(page)
    const seq = await page.evaluate(() => form7b.g.anim.lastDance)
    const wrong = { flap: 'Bob', bob: 'Flap', strut: 'Spin', spin: 'Strut', coo: 'Flap' }[seq[0]]
    await choose(page, wrong)
    await expect(page.locator('#line')).toContainText('not amused')
    expect(await inPocket(page, 'assent')).toBe(false)
  })

  test('the cheat: climb the sidebar', async ({ page }) => {
    await start(page, after6603())
    await act(page, 'Take', 340, 305)
    await liftTo(page, 'Mount')
    await talkToSelf(page)
    expect((await flags(page)).m_fourth).toBe(true)
    await page.locator('#gameTitle').click()
    await expectEnding(page, 'CLIMBED THE SIDEBAR')
    await expect(page.locator('.summit-flag')).toHaveCount(0)
  })
})
