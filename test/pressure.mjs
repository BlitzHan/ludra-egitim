import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.argv[2]||new URL('../Ludra.html',import.meta.url).href
const browser=await chromium.launch({
 ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
 args:['--enable-unsafe-swiftshader']
})
const errors=[]
async function open(touch){
 const page=await browser.newPage({
  ...(touch?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1270,height:720}}),
  deviceScaleFactor:Number(process.env.DPR||1)
 })
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(base+'#/patlama')
 await page.waitForSelector('[data-mode=ready]')
 assert.equal(await page.inputValue('#tempo'),'pressure')
 assert.match(await page.innerText('#prompt'),/Dış kuşak dar/)
 assert.equal(await page.locator('nav a').count(),16)
 return page
}
async function clearBlast(page,touch){
 const leave=()=>page.keyboard.down('s')
 const enter=async()=>{await page.keyboard.up('s');await page.keyboard.down('w');await page.keyboard.press('Shift')}
 let release,turn
 if(touch){
  // Exercise slow practice independently of the tighter pressure hitboxes.
  await page.selectOption('#speed','.5')
  const cdp=await page.context().newCDPSession(page)
  await page.tap('#prompt .primary')
  const rect=await page.locator('#pad').boundingBox()
  const point=dir=>({x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2+28*dir),id:1})
  const input=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  await input('touchStart',[point(1)])
  const dash=await page.locator('#dash').boundingBox()
  turn=async()=>{
   await input('touchMove',[point(-1)])
   await input('touchStart',[point(-1),{x:dash.x+dash.width/2,y:dash.y+dash.height/2,id:2}])
  }
  release=()=>input('touchEnd',[])
 }else{
  await page.keyboard.press('Enter')
  await leave()
 }
 await page.waitForFunction(()=>document.querySelector('#cue').innerText.includes('Merkeze dön')||document.querySelector('#game').dataset.mode==='result')
 assert.equal(await page.getAttribute('#game','data-mode'),'play',await page.innerText('#prompt'))
 if(touch)await turn();else await enter()
 await page.waitForSelector('[data-mode=result]')
 if(touch)await release();else await page.keyboard.up('w')
 assert.equal(await page.innerText('#prompt h2'),'Başarılı')
 assert.match(await page.innerText('#prompt'),/Aynı düzen/)
 console.log(touch?'Touch':'Keyboard','· blast + return OK')
}
try{
 const page=await open(false)
 await clearBlast(page,false)
 assert.equal(await page.innerText('#count'),'1 / 16')
 await page.selectOption('#tempo','learning')
 assert.equal(await page.innerText('#count'),'0 / 16')
 await page.selectOption('#speed','.75')
 await page.reload()
 assert.equal(await page.inputValue('#tempo'),'learning')
 assert.equal(await page.inputValue('#speed'),'.75')
 await page.selectOption('#tempo','pressure')
 assert.equal(await page.innerText('#count'),'1 / 16')
 await page.click('nav a[href="#/kule"]')
 await page.waitForSelector('[data-mode=ready]')
 await page.selectOption('#speed','1.25')
 await page.keyboard.press('Enter')
 await page.waitForSelector('[data-mode=result]')
 assert.match(await page.innerText('#prompt'),/Küre yere/)
 await page.click('#raid')
 await page.locator('h1').filter({hasText:'Baskın Simülasyonu'}).waitFor()
 assert.match(await page.innerText('#prompt'),/mor daireden çık/)
 await page.click('#guide')
 assert.match(await page.innerText('#content'),/0,85 saniye/)
 await page.click('#close')
 await page.keyboard.press('r')
 await page.waitForSelector('[data-mode=play]')
 assert.match(await page.innerText('#cue'),/Pençe ve daire/)
 await page.waitForSelector('[data-mode=result]')
 assert.match(await page.innerText('#prompt'),/Mor dairede kaldın/)
 await page.keyboard.press('r')
 await page.waitForSelector('[data-mode=play]')
 await page.keyboard.press('p')
 await page.waitForSelector('[data-mode=paused]')
 console.log('Separate stats, difficulty choice, speed, raid and pause OK')
 await page.close()
 const phone=await open(true)
 await clearBlast(phone,true)
 await phone.setViewportSize({width:375,height:812})
 assert.ok(await phone.locator('#tempo').isVisible())
 const fits=await phone.locator('#game').evaluate(el=>el.scrollWidth<=el.clientWidth)
 assert.ok(fits,'Phone controls overflow')
 assert.deepEqual(errors,[])
 console.log('Browser tests passed:',base)
}finally{
 console.log('Browser errors',errors)
 await browser.close()
}
