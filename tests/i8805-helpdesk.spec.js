import { test, expect } from '@playwright/test'
import {
  start,
  act,
  choose,
  argue,
  liftTo,
  talkToSelf,
  settle,
  flags,
  inPocket,
  expectEnding,
} from './helpers.js'
import { after7704, after8805 } from './seeds.js'

const PHONE = [690, 300]
const PEMBERTON = [310, 350]
const TICKETS = [160, 360]

// Ring the Helpdesk and press a button on the phone tree.
async function press(page, option) {
  await act(page, 'Talk', ...PHONE)
  await choose(page, option)
}

async function toHelpdesk(page) {
  await start(page, after7704())
  await act(page, 'Take', 340, 305)
  expect(await inPocket(page, 'report8805')).toBe(true)
  await liftTo(page, 'Helpdesk')
}

test.describe('Incident 8805: the Helpdesk', () => {
  test('the proper route', async ({ page }) => {
    await toHelpdesk(page)

    await act(page, 'Take', ...PHONE) // caller number four quadrillion...
    expect((await flags(page)).h_transfers).toBe(1)

    await act(page, 'Take', ...TICKETS)
    expect(await inPocket(page, 'ticket78')).toBe(true)

    await act(page, 'TRANSFERRED', ...PEMBERTON) // his place at the front of the queue
    await act(page, 'TRANSFERRED', ...PHONE)
    expect((await flags(page)).h_first).toBe(true)

    await press(page, 'Press 1') // Colin, Forms
    await press(page, 'Press 2') // Nigel, IT Support
    await press(page, 'Press 3') // the cloud, Existential Queries
    const retorts = await page.evaluate(() => form7b.st.retorts)
    expect(retorts).toEqual(expect.arrayContaining(['normal', 'offon', 'hold']))
    expect((await flags(page)).h_transfers).toBe(4)

    await act(page, 'PENDING', ...PHONE)
    await press(page, 'Press 0')
    await argue(page, {
      'no Room 7': 'pending',
      terminated: 'off and on',
      abnormal: 'perfectly normal',
      'ignore you': 'Please hold',
    })
    await expectEnding(page, 'FORM 78 REQUIRED')
    expect(await inPocket(page, 'form7b')).toBe(true)

    // back at the office, the Committee has something to say
    await page.locator('#keep').click()
    await act(page, 'Take', 60, 350)
    await expect(page.locator('#loc')).toHaveText('Department of Impossible Administration')
    expect((await flags(page)).ack8805).toBe(true)
  })

  test('the operator will not answer a line that is not pending', async ({ page }) => {
    await toHelpdesk(page)
    await act(page, 'TRANSFERRED', ...PEMBERTON)
    await act(page, 'TRANSFERRED', ...PHONE)
    await act(page, 'Talk', ...PHONE)
    await page.locator('#choices button', { hasText: 'Press 0' }).click()
    await expect(page.locator('#line')).toContainText('Doreen is busy')
    await settle(page)
    expect((await flags(page)).h_through).toBeFalsy()
  })

  test('no cheating: the cheat gets transferred', async ({ page }) => {
    await toHelpdesk(page)
    await talkToSelf(page)
    expect((await flags(page)).h_cheats).toBe(1)
    expect(await page.evaluate(() => form7b.ended())).toBe(false)
  })

  test('Form 78: the very end', async ({ page }) => {
    await start(page, after8805())
    // note every line the pop-up shows, in order (test mode plays the pauses at a tenth of their length)
    await page.evaluate(() => {
      window.curtainLines = []
      new MutationObserver(() => {
        const p = document.getElementById('curtainLine')
        const t = p && p.textContent.trim()
        if (t && t !== window.curtainLines.at(-1)) window.curtainLines.push(t)
      }).observe(document.body, { subtree: true, childList: true, characterData: true })
    })
    await act(page, 'Take', 340, 305) // Form 78, in the in-tray all along
    await expect(page.locator('#curtain')).toHaveClass(/black/, { timeout: 15000 })
    expect(await page.evaluate(() => window.curtainLines)).toEqual([
      "Look - you've already completed the game. Congratulations.",
      "That's it. That's the last of the budget. Goodbye!",
      "Go away! It's over! Go play GTA 6 or something",
      'Bloody humans',
    ])
    expect((await flags(page)).h_form78).toBe(true)
  })
})
