import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, devices, webkit } from 'playwright'

const base = process.env.CSM_TEST_BASE ?? 'http://127.0.0.1:4184/cs-mastery/'
const mac = await chromium.launch()
const phone = await webkit.launch()
try {
  const desktop = await mac.newPage({ acceptDownloads: true, viewport: { width: 1440, height: 900 } })
  const mobile = await phone.newPage({ ...devices['iPhone 14'], acceptDownloads: true })
  for (const [page, problemId] of [[desktop, 217], [mobile, 1]]) {
    await page.goto(base)
    await page.evaluate(id => localStorage.setItem('csm:dailyEngineeringV1', JSON.stringify({
      data: { draft: null, attempts: [{
        problemId: id, code: 'Private solution stays on this test device', outcome: 'independent',
        day: '2026-12-15', hints: 0, startedAt: 1, finishedAt: 2,
        acceptedSubmission: 'https://leetcode.com/submissions/detail/123/',
      }] },
      updatedAt: new Date().toISOString(),
    })), problemId)
    await page.goto(base + 'syllabus')
    await page.getByRole('heading', { name: 'Syllabus jade coins · 1 / 51' }).waitFor()
    await page.getByRole('link', { name: 'Sync Mac and iPhone' }).click()
    await page.getByRole('heading', { name: 'Sync syllabus progress' }).waitFor()
  }
  async function download(page) {
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download syllabus file' }).click(),
    ])
    const bytes = await readFile(await file.path())
    assert.doesNotMatch(bytes.toString(), /Private solution|acceptedSubmission/)
    return { name: file.suggestedFilename(), mimeType: 'application/json', buffer: bytes }
  }
  async function merge(page, file, added) {
    await page.getByLabel('Choose syllabus sync file').setInputFiles(file)
    await page.getByText(new RegExp(`Merged ${added} new exercise`)).waitFor()
  }
  await merge(mobile, await download(desktop), 1)
  const shared = await download(mobile)
  await merge(desktop, shared, 1)
  await merge(desktop, shared, 0)
  for (const page of [desktop, mobile]) {
    await page.getByRole('link', { name: 'View syllabus checklist' }).click()
    await page.getByRole('heading', { name: 'Syllabus jade coins · 2 / 51' }).waitFor()
    const track = page.getByRole('region', { name: 'Data structures & algorithms', exact: true })
    await track.getByRole('link', { name: 'Start LC 242 · Valid Anagram' }).waitFor()
    await track.getByText(/^View all/).click()
    await track.getByRole('link', { name: 'Review LC 217 · Contains Duplicate' }).waitFor()
    await track.getByRole('link', { name: 'Review LC 1 · Two Sum' }).waitFor()
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('csm:dailyEngineeringV1')).data.attempts.length), 1)
  }
  console.log('Mac and iPhone-sized WebKit agree after the round trip: 2 coins, both exercises complete, Valid Anagram next')
} finally {
  await Promise.all([mac.close(), phone.close()])
}
