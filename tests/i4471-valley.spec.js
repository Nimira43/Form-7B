import { test, expect } from '@playwright/test'
import {
  start,
  act,
  stampItem,
  useItem,
  liftTo,
  talkToSelf,
  flags,
  inPocket,
  stamps,
  expectEnding,
} from './helpers.js'
import { fresh } from './seeds.js'

test.describe('Incident 4471: Valley of Incorrect Weather', () => {
  test('the proper route', async ({ page }) => {
    await start(page, fresh())
    await act(page, 'Take', 340, 305) // in-tray
    expect(await inPocket(page, 'report')).toBe(true)
    await act(page, 'Take', 630, 330) // filing cabinet
    await stampItem(page, 'APPROVED', 'Form 12')
    await useItem(page, 'Form 12', 765, 300) // Stamp-O-Matic
    expect(await stamps(page)).toContain('DENIED')
    await act(page, 'Tea', 635, 210) // urn
    await liftTo(page, 'Valley')
    await act(page, 'DENIED', 445, 300) // the upward rain
    expect((await flags(page)).denied).toBe(true)
    await act(page, 'Tea', 445, 90) // the sulking cloud
    expect((await flags(page)).calm).toBe(true)
    await act(page, 'DENIED', 229, 320) // the lying signpost
    await expectEnding(page, 'RESOLVED')
    expect(await inPocket(page, 'form7a')).toBe(true)
  })

  test('the cheat: approve your own incident report', async ({ page }) => {
    await start(page, fresh())
    await act(page, 'Take', 340, 305)
    await stampItem(page, 'APPROVED', 'Incident Report 4471')
    expect((await flags(page)).solved).toBeFalsy() // refuses until it's been suggested
    await talkToSelf(page)
    expect((await flags(page)).fourth).toBe(true)
    await stampItem(page, 'APPROVED', 'Incident Report 4471')
    await expectEnding(page, 'RESOLVED (TECHNICALLY)')
  })
})
