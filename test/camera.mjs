import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
const url=process.argv[2]||new URL('../Ludra.html',import.meta.url).href
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}),errors=[]
async function launch(saved){
 const page=await (await browser.newContext({viewport:{width:1366,height:768}})).newPage()
 page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 if(saved)await page.addInitScript(v=>{if(!localStorage.getItem('ludra-v1'))localStorage.setItem('ludra-v1',v)},JSON.stringify(saved))
 await page.goto(url);await page.waitForSelector('[data-mode=ready]');return page
}
const chosen=async p=>{await p.click('#settings');const v=await p.locator('[data-key=cam][aria-pressed=true]').getAttribute('data-v');return v}
try{
 // The new camera reaches old players once. After that their own choice stays.
 const old=await launch({mode:'normal',cam:'takip',stats:{halka:{wins:1,tries:1}}})
 assert.equal(await old.locator('#count').textContent(),'1 / 23')
 assert.equal(await chosen(old),'arkadan')
 await old.click('[data-key=cam][data-v=takip]');await old.reload();await old.waitForSelector('[data-mode=ready]')
 assert.equal(await chosen(old),'takip');await old.close()
 console.log('Default camera and saved choice OK')
 const p=await launch()
 await p.keyboard.press('Enter');await p.waitForSelector('[data-mode=play]')
 await p.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS')
 assert.ok(await p.locator('#north').isHidden())
 await p.mouse.move(600,400);await p.mouse.move(900,400,{steps:6})
 await p.waitForFunction(()=>!document.querySelector('#north').hidden)
 await p.evaluate(()=>document.exitPointerLock());await p.waitForSelector('[data-mode=paused]')
 console.log('Mouse look and releasing the mouse OK')
 // The demo has no captured mouse, so the camera has to find the dragon alone.
 await p.goto(url.split('#')[0]+'#/pence');await p.locator('h1',{hasText:'Pençe'}).waitFor()
 await p.keyboard.press('g');await p.waitForSelector('[data-mode=play]')
 await p.waitForFunction(()=>!document.querySelector('#north').hidden)
 console.log('Camera follows the dragon without a mouse OK')
}finally{await browser.close()}
console.log('Browser errors',errors);assert.deepEqual(errors,[])
