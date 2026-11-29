import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
const base='http://127.0.0.1:4173/cs-mastery/'
for(const engine of [chromium,webkit]){
 const browser=await engine.launch()
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base)
  await page.getByRole('button',{name:'Start 25-minute attempt'}).click()
  const editor=page.locator('#attempt-code')
  await editor.fill('class Solution {')
  await editor.press('End')
  await editor.press('Enter')
  await editor.press('Tab')
  assert.equal(await editor.inputValue(),'class Solution {\n        ')
  await editor.press('Shift+Tab')
  assert.equal(await editor.inputValue(),'class Solution {\n    ')
  await page.getByRole('button',{name:'Indent',exact:true}).click()
  assert.equal(await editor.inputValue(),'class Solution {\n        ')
  await page.getByRole('button',{name:'Outdent',exact:true}).click()
  assert.equal(await editor.inputValue(),'class Solution {\n    ')
  await editor.press('Escape');await editor.press('Tab')
  assert.equal(await editor.evaluate(el=>el===document.activeElement),false)
  await page.reload()
  await editor.waitFor()
  assert.equal(await editor.inputValue(),'class Solution {\n    ')
  await page.getByRole('button',{name:'Save attempt',exact:true}).click()
  await page.getByRole('heading',{name:'Daily goal met.',exact:true}).waitFor()
  await page.getByRole('button',{name:'Start another problem'}).click()
  await page.getByRole('heading',{name:'Two Sum',exact:true}).waitFor()
  await page.getByRole('heading',{name:'Daily goal met. Keep practicing.',exact:true}).waitFor()
  await editor.fill('Second approach')
  await page.reload()
  assert.equal(await editor.inputValue(),'Second approach')
  await page.getByRole('button',{name:'Save attempt',exact:true}).click()
  await page.getByText('2 attempt(s) today',{exact:false}).waitFor()
  await page.getByRole('button',{name:'Attempt history'}).click()
  assert.equal(await page.getByText(/LC (217|1) · partial/).count(),2)
  for(const [route,heading] of [['visual-labs','Visual labs'],['engineering','Production engineering lab'],['interview','Interview simulator'],['device','Device & study setup'],['syllabus','Engineering syllabus'],['review','Recall lab'],['missing-test-route','Page not found']]){
   await page.goto(base+route)
   await page.getByRole('heading',{name:heading,exact:true}).waitFor()
  }
  await page.goto(base)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'mobile viewport overflows')
  // Verify cached app can load from a fresh navigation when controlled. Chromium has reliable offline emulation.
  if(engine===chromium){
   await page.evaluate(async()=>{await navigator.serviceWorker.ready})
   await page.reload()
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
   await context.setOffline(true)
   await page.goto(base)
   await page.getByRole('heading',{name:'Daily goal met.',exact:true}).waitFor()
   await context.setOffline(false)
  }
  assert.deepEqual(errors,[])
  await context.close()
  console.log(engine.name()+': browser smoke passed')
 }finally{await browser.close()}
}
