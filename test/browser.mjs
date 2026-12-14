import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {lessons} from '../src/lessons.js'

const url=process.argv[2]||new URL('../Ludra.html',import.meta.url).href
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
const errors=[]
async function launch(mobile=false){
 const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1366,height:768}})
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(url,{waitUntil:'networkidle'})
 await page.locator('#prompt .primary').waitFor()
 await page.selectOption('#tempo','learning')
 return page
}
try{
 const page=await launch()
 assert.equal(await page.locator('nav a').count(),lessons.length)
 assert.match(await page.locator('h1').textContent(),/Tam Baskın/)
 await page.locator('nav a[href="#/halka"]').click()
 await page.waitForSelector('[data-mode="ready"]')
 await page.selectOption('#speed','.75')
 await page.keyboard.press('Enter')
 async function remaining(page,seconds){
  await page.waitForFunction(s=>parseFloat(document.querySelector('#timer').textContent)<=s,seconds)
 }
 await remaining(page,4.35)
 await page.keyboard.press('Space')
 await remaining(page,2.85)
 await page.keyboard.press('Space')
 await page.waitForSelector('[data-mode="result"]',{timeout:10000})
 assert.equal(await page.locator('#prompt h2').innerText(),'Başarılı')
 await page.reload()
 assert.equal(await page.inputValue('#speed'),'.75')
 assert.equal(await page.inputValue('#tempo'),'learning')
 assert.equal(await page.locator('#count').textContent(),'1 / '+lessons.length)
 await page.keyboard.press('r')
 await page.keyboard.press('p')
 await page.waitForSelector('[data-mode="paused"]')
 await page.locator('#prompt .primary').click()
 await page.waitForSelector('[data-mode="result"]')
 assert.match(await page.locator('#prompt p').innerText(),/Halka/)
 console.log('Keyboard, double jump, pause, restart, hit detection and persistence OK')
 for(const l of lessons){
  await page.locator('nav a[href="#/'+l.id+'"]').click()
  await page.waitForSelector('[data-mode="ready"]')
  assert.equal(await page.locator('h1').textContent(),l.name)
  await page.locator('#prompt .primary').click()
  await page.waitForSelector('[data-mode="play"]')
  await page.keyboard.press('p')
 }
 console.log('Started all lessons')
 for(const sel of ['#raid','#raid2','#fullraid']){
  await page.locator(sel).click()
  await page.waitForSelector('[data-mode="ready"]')
  await page.locator('#prompt .primary').click()
  await page.waitForSelector('[data-mode="play"]')
  await page.keyboard.press('p')
 }
 console.log('Started all raid modes')
 await page.locator('#warm').click()
 await page.locator('#warmRand').click()
 for(let i=1;i<=5;i++){
  assert.match(await page.innerText('#status'),new RegExp(i+' / 5'))
  await page.locator('#prompt .primary').click()
  await page.waitForSelector('[data-mode="result"]',{timeout:15000})
  if(i<5)await page.locator('#prompt .primary').click()
 }
 assert.equal(await page.innerText('#prompt h2'),'Isınma tamamlandı')
 console.log('Five-drill warm-up OK')
 await page.close()
 const touch=await launch(true)
 await touch.tap('#menu')
 await touch.tap('nav a[href="#/patlama"]')
 await touch.tap('#prompt .primary')
 const rect=await touch.locator('#pad').boundingBox()
 const cdp=await touch.context().newCDPSession(touch)
 const hold=(dir)=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2+38*dir}]})
 const lift=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await hold(1); await remaining(touch,2.6);await lift()
 await hold(-1);await remaining(touch,1.05);await lift()
 await touch.waitForSelector('[data-mode="result"]')
 assert.equal(await touch.innerText('#prompt h2'),'Başarılı')
 console.log('Touch movement and mobile navigation OK')
 assert.deepEqual(errors,[])
}finally{
 console.log('Browser errors',errors)
 await browser.close()
}
