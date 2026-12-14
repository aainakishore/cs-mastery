import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, devices, webkit } from 'playwright'

const base = process.env.CSM_TEST_BASE ?? 'http://127.0.0.1:4173/cs-mastery/'
const curriculum = JSON.parse(await readFile('src/game/jade-curriculum.json', 'utf8'))
const story = curriculum.routes[0]
const movements = [
  { offset: [0, -1], key: 'ArrowUp', direction: 'north' },
  { offset: [-1, 0], key: 'ArrowLeft', direction: 'west' },
  { offset: [0, 1], key: 'ArrowDown', direction: 'south' },
  { offset: [1, 0], key: 'ArrowRight', direction: 'east' },
]

function nextLandmark(from, landmark) {
  const approached = (x, y) => story.landmarks.findIndex(([tx, ty]) => Math.abs(x - tx) + Math.abs(y - ty) <= 1)
  const queue = [{ point: from, moves: [] }]
  const seen = new Set([from.join(',')])
  for (const entry of queue) {
    const [x, y] = entry.point
    if (approached(x, y) === landmark) return entry
    for (const movement of movements) {
      const [dx, dy] = movement.offset
      const point = [x + dx, y + dy]
      const [px, py] = point
      const key = point.join(',')
      if (seen.has(key) || ![' ', '.'].includes(story.terrain[py]?.[px])) continue
      if (story.landmarks.some(([tx, ty]) => px === tx && py === ty)) continue
      seen.add(key)
      queue.push({ point, moves: [...entry.moves, movement] })
    }
  }
  throw new Error(`No path to landmark ${landmark}`)
}

async function turnPages(page) {
  const dialog = page.getByRole('dialog')
  while (await dialog.getByRole('button', { name: 'Next panel' }).count()) {
    await dialog.getByRole('button', { name: 'Next panel' }).click()
  }
  await dialog.getByRole('button', { name: 'Return to atlas' }).click()
}

for (const [engine, settings, touch] of [
  [chromium, { viewport: { width: 1440, height: 900 } }, false],
  [webkit, devices['iPhone 14'], true],
]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage(settings)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base)
    await page.getByRole('link', { name: 'Syllabus · 0 of 51 jade coins' }).waitFor()
    await page.getByRole('button', { name: 'Explore tools' }).click()
    assert.equal(await page.getByRole('heading', { name: 'Find your next step' }).evaluate(el => el === document.activeElement), true)
    await page.getByRole('link', { name: 'Syllabus Follow the study roadmap', exact: false }).waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'Today overflows the viewport')
    await page.getByRole('link', { name: 'Play Jade Circuit', exact: true }).click()
    await page.getByRole('heading', { name: story.name, exact: true }).waitFor()
    await page.getByRole('button', { name: 'Enter valley' }).click()
    const atlas = page.getByRole('img', { name: new RegExp(story.name + ' atlas') })
    await atlas.waitFor()

    for (const ending of story.endings) {
      let position = story.spawn
      if (await page.getByRole('dialog').count()) await turnPages(page)
      for (const [index, chapter] of story.chapters.entries()) {
        const route = nextLandmark(position, index)
        for (const move of route.moves) {
          const open = page.getByRole('dialog')
          if (await open.count()) await turnPages(page)
          const prior = await atlas.getAttribute('aria-label')
          if (touch) await page.getByRole('button', { name: `Walk ${move.direction}` }).tap()
          else await page.keyboard.press(move.key)
          assert.notEqual(await atlas.getAttribute('aria-label'), prior)
        }
        position = route.point
        const dialogue = page.getByRole('dialog')
        if (await dialogue.count()) {
          await dialogue.locator('img').evaluate(image => image.decode())
          await turnPages(page)
        }
        await page.getByRole('button', { name: 'Open trial scroll' }).click()
        const scroll = page.getByRole('dialog', { name: chapter.title })
        await scroll.getByText('Warm up with a smaller example').click()
        await scroll.getByText('Check the warm-up').click()
        const answer = chapter.response.kind === 'range' ? `${chapter.response.start}–${chapter.response.end}` : String(chapter.response.expected)
        await scroll.getByRole('textbox', { name: 'Your answer' }).fill(answer)
        await scroll.getByRole('button', { name: 'Check answer' }).click()
        await scroll.getByRole('heading', { name: 'Worked explanation' }).waitFor()
        await scroll.getByRole('button', { name: /and continue|Continue to atlas/ }).click()
      }
      await page.getByRole('button', { name: 'Choose ending' }).click()
      await page.getByRole('button', { name: ending.action }).click()
      await page.getByRole('heading', { name: ending.title }).waitFor()
      await page.reload()
      await page.getByRole('heading', { name: ending.title }).waitFor()
      if (ending !== story.endings.at(-1)) {
        await page.getByRole('button', { name: 'Replay valley' }).click()
        await page.getByRole('button', { name: 'Start a new journey' }).click()
      }
    }
    await page.getByRole('button', { name: /0 \/ 51 coins/ }).waitFor()
    await page.getByRole('button', { name: 'Today', exact: true }).click()
    assert.equal(new URL(page.url()).pathname, new URL(base).pathname)
    await page.getByRole('link', { name: 'Syllabus · 0 of 51 jade coins' }).waitFor()
    await page.getByRole('button', { name: 'Start 25-minute attempt' }).click()
    await page.locator('#attempt-code').fill('Reviewed the submitted solution and its duplicate cases.')
    await page.getByText('Record an Accepted LeetCode submission', { exact: true }).click()
    await page.getByRole('textbox', { name: 'Submission detail link' }).fill('https://leetcode.com/problems/contains-duplicate/submissions/123/')
    await page.getByRole('checkbox', { name: /I checked that LeetCode accepted/ }).check()
    await page.getByRole('radio', { name: /Solved without help and tested/ }).check()
    await page.getByRole('button', { name: 'Save attempt' }).click()
    const balance = page.getByRole('link', { name: 'Syllabus · 1 of 51 jade coins' })
    await balance.waitFor()
    await page.reload()
    await balance.waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'Today overflows the viewport after replay')
    await balance.click()
    await page.getByRole('heading', { name: 'Syllabus jade coins · 1 / 51' }).waitFor()
    const dsa = page.getByRole('region', { name: 'Data structures & algorithms', exact: true })
    await dsa.getByText(/^View all/).click()
    await dsa.getByRole('link', { name: 'Review LC 217 · Contains Duplicate' }).waitFor()
    await dsa.getByRole('link', { name: 'Start LC 1 · Two Sum', exact: true }).first().click()
    await page.getByRole('heading', { name: 'Two Sum', exact: true }).waitFor()
    await page.getByRole('link', { name: 'Back to syllabus checklist' }).click()
    const cs = page.getByRole('region', { name: 'Computer science fundamentals', exact: true })
    await cs.getByRole('link', { name: /Open assessment Java, JVM/ }).click()
    await page.locator('#skill-java-jvm[open] textarea').waitFor()
    await page.getByRole('link', { name: 'Syllabus', exact: true }).click()
    const lld = page.getByRole('region', { name: 'Low-level design & machine coding', exact: true })
    await lld.getByRole('link', { name: 'Start LRU cache' }).click()
    await page.getByRole('heading', { name: 'LRU cache', exact: true }).waitFor()
    await page.goBack()
    const design = page.getByRole('region', { name: 'High-level system design', exact: true })
    await design.getByRole('link', { name: 'Start Multi-channel notification service' }).click()
    await page.getByRole('button', { name: 'Start Multi-channel notification service' }).click()
    await page.getByRole('heading', { name: 'Multi-channel notification service', exact: true }).waitFor()
    assert.deepEqual(errors, [])
    console.log(`${engine.name()} ${touch ? 'iPhone touch' : 'Mac keyboard'}: navigation, movement, dialogue, scrolls, both endings, replay, saved balance and checklist links passed`)
  } finally {
    await browser.close()
  }
}
