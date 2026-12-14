// Helpers for driving the game like a player: pick tools, click the scene, wait for the
// celery to finish walking and the dialogue to finish, answer arguments, dance.
import { expect } from '@playwright/test'

const SAVE_KEY = 'form7b-save-v1'

// Load the game in test mode, optionally from a saved state.
export async function start(page, save = null) {
  await page.goto('/?test')
  await page.evaluate(
    ([key, s]) => {
      localStorage.clear()
      if (s) localStorage.setItem(key, JSON.stringify(s))
    },
    [SAVE_KEY, save],
  )
  await page.goto('/?test')
  await page.waitForFunction(() => window.form7b)
  if (save) await settle(page)
}

// Click through any dialogue lines waiting for a click.
export async function drain(page) {
  for (let i = 0; i < 100; i++) {
    const more = await page.locator('#more').innerText()
    if (!more.includes('continue')) return
    await page.locator('#msg').click()
  }
}

// Wait until the celery has stopped walking, no cutscene is playing and no line is waiting.
// Stops early if a choice (dialogue tree, argument, dance) is waiting to be answered.
export async function settle(page) {
  for (let i = 0; i < 200; i++) {
    const s = await page.evaluate(() => ({
      walking: form7b.walking(),
      blocked: form7b.blocked(),
    }))
    const more = await page.locator('#more').innerText()
    if (more.includes('continue')) {
      await page.locator('#msg').click()
      continue
    }
    if (s.walking || s.blocked) {
      await page.waitForTimeout(100)
      continue
    }
    // give any scene tick (deliveries, cutscene endings) a moment to start new lines
    await page.waitForTimeout(150)
    const again = await page.locator('#more').innerText()
    if (
      !again.includes('continue') &&
      !(await page.evaluate(() => form7b.walking() || form7b.blocked()))
    )
      return
  }
  throw new Error('The game never settled')
}

export async function tool(page, name) {
  await page.locator('#tools button', { hasText: name }).first().click()
}

// Click a point in the scene, in the game's 960x540 coordinates.
export async function clickScene(page, x, y) {
  const cv = page.locator('#cv')
  await cv.scrollIntoViewIfNeeded()
  const b = await cv.boundingBox()
  await page.mouse.click(b.x + (x / 960) * b.width, b.y + (y / 540) * b.height)
}

// Pick a tool, click something, and wait for everything to finish.
export async function act(page, toolName, x, y) {
  await settle(page)
  if (toolName) await tool(page, toolName)
  await clickScene(page, x, y)
  await page.waitForTimeout(100)
  await settle(page)
}

// Select a pocket item, retrying past the pocket dimension's occasional glitch.
export async function selectItem(page, name) {
  await settle(page)
  for (let i = 0; i < 10; i++) {
    const btn = page.locator('#pocket button', { hasText: name }).first()
    await btn.click()
    await drain(page)
    if ((await btn.getAttribute('aria-pressed')) === 'true') return
  }
  throw new Error(`Could not select ${name}`)
}

// Use a pocket item on something in the scene.
export async function useItem(page, name, x, y) {
  await tool(page, 'Take')
  await selectItem(page, name)
  await clickScene(page, x, y)
  await page.waitForTimeout(100)
  await settle(page)
}

// Stamp a pocket item.
export async function stampItem(page, stamp, name) {
  await settle(page)
  await tool(page, stamp)
  await page.locator('#pocket button', { hasText: name }).first().click()
  await settle(page)
}

// Pick an answer in a dialogue tree or choice list.
export async function choose(page, text) {
  await settle(page)
  await page.locator('#choices button', { hasText: text }).first().click()
  await settle(page)
}

// Take the office lift, choosing a destination if it asks.
export async function liftTo(page, dest) {
  await act(page, 'Take', 900, 300)
  if (await page.locator('#choices button').count()) await choose(page, dest)
  await expect(page.locator('#loc')).toHaveText(
    dest === 'Valley' ? 'Valley of Incorrect Weather' : new RegExp(dest),
  )
}

// Win an argument: answers maps a phrase from each jab to a phrase from the right comeback.
export async function argue(page, answers) {
  for (let round = 0; round < 6; round++) {
    await settle(page)
    if (!(await page.locator('#choices button').count())) break
    const jab = await page.locator('#line').innerText()
    const key = Object.keys(answers).find((k) => jab.includes(k))
    expect(key, `no answer for jab: ${jab}`).toBeTruthy()
    await page.locator('#choices button', { hasText: answers[key] }).first().click()
  }
  await settle(page)
}

// Dance back the Queen of Pigeons' two sequences.
const MOVE = { flap: 'Flap', bob: 'Bob', strut: 'Strut', spin: 'Spin', coo: 'Coo' }
export async function dance(page) {
  for (let round = 0; round < 2; round++) {
    await settle(page) // sits through the Queen's performance, then the moves are offered
    const seq = await page.evaluate(() => form7b.g.anim.lastDance)
    expect(seq, 'the Queen never danced').toBeTruthy()
    expect(seq.length).toBe(round === 0 ? 3 : 4)
    for (const m of seq) await page.locator('#choices button', { hasText: MOVE[m] }).first().click()
  }
  await settle(page)
}

// Talk to yourself: click the celery while holding Talk, somewhere clear.
export async function talkToSelf(page, clearX = 480) {
  await act(page, null, clearX, 505)
  const [x, y] = await page.evaluate(() => [form7b.player.x, form7b.player.y])
  await act(page, 'Talk', x, y - 60)
}

export const flags = (page) => page.evaluate(() => form7b.st.f)
export const inPocket = (page, id) => page.evaluate((i) => form7b.st.inv.includes(i), id)
export const stamps = (page) => page.evaluate(() => form7b.st.stamps)

export async function expectEnding(page, stampText) {
  await settle(page)
  await expect(page.locator('#end')).toBeVisible()
  await expect(page.locator('#endStamp')).toHaveText(stampText)
}
