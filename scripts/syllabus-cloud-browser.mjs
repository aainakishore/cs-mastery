import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, devices, webkit } from 'playwright'

if (!process.env.CSM_TEST_PAIRING_FILE) throw new Error('Set CSM_TEST_PAIRING_FILE to a disposable test relay code.')
const code = (await readFile(process.env.CSM_TEST_PAIRING_FILE, 'utf8')).trim()
const base = process.env.CSM_TEST_BASE ?? 'http://127.0.0.1:4186/cs-mastery/'
const mac = await chromium.launch()
const phone = await webkit.launch()
try {
  const desktop = await mac.newPage({ viewport: { width: 1440, height: 900 } })
  const mobile = await phone.newPage(devices['iPhone 14'])
  async function markComplete(page, id) {
    await page.evaluate(problemId => {
      const key = 'csm:dailyEngineeringV1'
      const current = JSON.parse(localStorage.getItem(key) ?? '{"data":{"draft":null,"attempts":[]}}')
      current.data.attempts.push({
        problemId, code: 'Private raw answer', outcome: 'independent',
        acceptedSubmission: 'https://leetcode.com/submissions/detail/123/',
      })
      localStorage.setItem(key, JSON.stringify(current))
      window.dispatchEvent(new CustomEvent('csm:saved-data-change', { detail: key }))
    }, id)
  }
  for (const [page, initial] of [[desktop, 217], [mobile, 1]]) {
    await page.goto(base + 'device')
    await page.getByRole('heading', { name: 'Automatic syllabus sync' }).waitFor()
    await markComplete(page, initial)
    await page.getByLabel('Private pairing code').fill(code)
  }
  await Promise.all([desktop, mobile].map(page => page.getByRole('button', { name: 'Pair this device' }).click()))
  for (const page of [desktop, mobile]) {
    await page.getByRole('button', { name: 'Disconnect this device' }).waitFor()
    await page.goto(base + 'syllabus')
    await page.getByRole('heading', { name: 'Syllabus jade coins · 2 / 51' }).waitFor({ timeout: 80000 })
    await page.getByRole('link', { name: 'Start LC 242 · Valid Anagram' }).waitFor()
  }
  await markComplete(desktop, 242)
  await mobile.reload()
  for (const page of [desktop, mobile]) {
    await page.getByRole('heading', { name: 'Syllabus jade coins · 3 / 51' }).waitFor({ timeout: 80000 })
    await page.getByRole('link', { name: 'Start LC 125 · Valid Palindrome' }).waitFor()
    const local = await page.evaluate(() => JSON.parse(localStorage.getItem('csm:dailyEngineeringV1')).data.attempts.length)
    assert.equal(local, page === desktop ? 2 : 1)
  }
  console.log('Both devices paired, merged simultaneous changes and synced a later exercise without a file.')
} finally {
  await Promise.all([mac.close(), phone.close()])
}
