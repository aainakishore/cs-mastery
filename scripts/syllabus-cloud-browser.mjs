import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, devices, webkit } from 'playwright'

if (!process.env.CSM_TEST_PAIRING_FILE) throw new Error('Set CSM_TEST_PAIRING_FILE to a disposable test relay code.')
const code = (await readFile(process.env.CSM_TEST_PAIRING_FILE, 'utf8')).trim()
const base = process.env.CSM_TEST_BASE ?? 'http://127.0.0.1:4186/cs-mastery/'
const mac = await chromium.launch()
const phone = await webkit.launch()
try {
  const desktop = await mac.newPage({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
  const mobile = await phone.newPage({ ...devices['iPhone 14'], serviceWorkers: 'block' })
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
    await page.getByRole('button', { name: 'Pair this device' }).click()
    await page.getByText(/Last synced at/).waitFor({ timeout: 20000 })
  }
  for (const page of [desktop, mobile]) {
    await page.getByRole('button', { name: 'Disconnect this device' }).waitFor()
    await page.bringToFront()
    await page.reload()
    await page.getByText(/Last synced at/).waitFor({ timeout: 20000 })
    await page.getByRole('link', { name: 'View syllabus checklist' }).click()
    await page.getByRole('heading', { name: 'Syllabus jade coins · 2 / 51' }).waitFor({ timeout: 80000 })
    await page.getByRole('link', { name: 'Start LC 242 · Valid Anagram' }).waitFor()
  }
  const upload = desktop.waitForResponse(response => response.request().method() === 'PUT' && response.status() === 204)
  await desktop.bringToFront()
  await markComplete(desktop, 242)
  await upload
  await mobile.bringToFront()
  await mobile.reload()
  for (const page of [desktop, mobile]) {
    await page.getByRole('heading', { name: 'Syllabus jade coins · 3 / 51' }).waitFor({ timeout: 80000 }).catch(async error => {
      console.log(page === desktop ? 'Mac' : 'iPhone', await page.getByRole('heading', { name: /Syllabus jade coins/ }).textContent())
      throw error
    })
    await page.getByRole('link', { name: 'Start LC 125 · Valid Palindrome' }).waitFor()
    const local = await page.evaluate(() => JSON.parse(localStorage.getItem('csm:dailyEngineeringV1')).data.attempts.length)
    assert.equal(local, page === desktop ? 2 : 1)
  }
  console.log('Both devices paired, merged their saved exercises and synced a later exercise without a file.')
} finally {
  await Promise.all([mac.close(), phone.close()])
}
