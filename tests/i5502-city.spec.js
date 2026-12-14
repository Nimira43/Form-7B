import { test, expect } from '@playwright/test'
import {
  start,
  act,
  choose,
  useItem,
  liftTo,
  argue,
  talkToSelf,
  flags,
  inPocket,
  stamps,
  expectEnding,
} from './helpers.js'
import { after4471 } from './seeds.js'

const SELF_DOUBT = {
  'wrong newspaper': 'There are no wrong ideas',
  'celery in a hat': 'very nice beanie',
  'never finish': 'come round the inside',
}

test.describe('Incident 5502: City of Forgotten Ideas', () => {
  test('the proper route', async ({ page }) => {
    await start(page, after4471())
    await act(page, 'Take', 340, 305)
    expect(await inPocket(page, 'report5502')).toBe(true)
    await liftTo(page, 'City')

    await act(page, 'Talk', 290, 380) // Professor Sandwich
    await choose(page, 'borrow')
    await choose(page, 'Goodbye')

    // collect comebacks, then win the argument with Self-Doubt
    await act(page, 'Talk', 396, 262) // lightbulb
    await act(page, 'Talk', 666, 300) // door
    await act(page, 'Talk', 912, 330) // old inspector in the skip
    expect(await page.evaluate(() => form7b.st.retorts)).toEqual(
      expect.arrayContaining(['noWrong', 'inside', 'beanie']),
    )
    await act(page, 'Take', 170, 380) // newsstand: Self-Doubt objects
    await argue(page, SELF_DOUBT)
    expect(await inPocket(page, 'newspaper')).toBe(true)

    await useItem(page, "Yesterday's News", 290, 380) // blackmail
    expect(await stamps(page)).toContain('TRANSFERRED')

    await act(page, 'TRANSFERRED', 396, 262) // lift the lightbulb's glow
    await act(page, 'TRANSFERRED', 524, 400) // into the cave
    await act(page, 'TRANSFERRED', 770, 370) // the bananas' flavour
    await act(page, 'TRANSFERRED', 800, 230) // onto the socks
    expect((await flags(page)).c_cave && (await flags(page)).c_socks).toBe(true)
    await act(page, 'TRANSFERRED', 850, 340) // the mannequin's reversibility
    await act(page, 'TRANSFERRED', 666, 300) // onto the door
    await expectEnding(page, 'THOUGHT THROUGH')
    expect(await inPocket(page, 'memory')).toBe(true)
  })

  test('losing an argument can be retried', async ({ page }) => {
    await start(page, after4471())
    await act(page, 'Take', 340, 305)
    await liftTo(page, 'City')
    await act(page, 'Take', 170, 380)
    // no comebacks yet: anything we say loses
    for (let i = 0; i < 3; i++) await choose(page, 'Um')
    await expect(page.locator('#line')).toContainText('better comebacks')
    expect((await flags(page)).c_doubt).toBeFalsy()
  })

  test('the cheat: read the deleted hints in the skip', async ({ page }) => {
    await start(page, after4471())
    await act(page, 'Take', 340, 305)
    await liftTo(page, 'City')
    await talkToSelf(page)
    expect((await flags(page)).c_fourth).toBe(true)
    await act(page, 'Take', 940, 350) // the box of hints
    await expectEnding(page, 'SPOILED')
  })
})
