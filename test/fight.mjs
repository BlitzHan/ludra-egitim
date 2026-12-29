// Modes and the full fight in a real browser. usage: node test/fight.mjs [url]
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const url=process.argv[2]||new URL('../Ludra.html',import.meta.url).href
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
async function open(size={width:1366,height:800}){
 const p=await browser.newPage({viewport:size})
 p.setDefaultTimeout(20000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto(url);await p.locator('#prompt .primary').waitFor()
 return p
}
async function modes(){
 const p=await open()
 assert.equal(await p.getAttribute('[data-mode-pick=normal]','aria-pressed'),'true')
 assert.equal(await p.locator('nav em').count(),0)
 await p.click('[data-mode-pick=hard]')
 assert.equal(await p.locator('nav em').count(),8)
 const visit=async(id,name)=>{await p.click('nav a[href="#/'+id+'"]');await p.locator('h1',{hasText:name}).waitFor()}
 await visit('bingo','Bingo I')
 assert.match(await p.innerText('#prompt'),/alev halkası/)
 assert.match(await p.innerText('#status'),/Hard/)
 assert.match(await p.getAttribute('#reference','href'),/b4bSW_g6Vkk/)
 await p.click('[data-mode-pick=easy]')
 assert.equal(await p.locator('nav em').count(),2)
 await visit('hortum','Hortum takibi')
 assert.match(await p.innerText('#prompt'),/kovalayan hortum yok/)
 await p.reload();await p.locator('#prompt .primary').waitFor()
 assert.equal(await p.getAttribute('[data-mode-pick=easy]','aria-pressed'),'true')
 await p.click('#raid')
 await p.locator('h1',{hasText:'Tam Dövüş'}).waitFor()
 assert.match(await p.innerText('.facts'),/Sınırsız/)
 await p.click('#guide')
 assert.equal(await p.locator('#content table tbody tr').count(),7)
 await p.click('#close')
 console.log('Mode switch, notes, clips and comparison OK')
 await p.close()
}
async function defeat(){
 const p=await open()
 await p.click('[data-mode-pick=hard]');await p.click('#raid');await p.locator('.starts').waitFor()
 await p.selectOption('#speed','1.25')
 await p.locator('.starts button',{hasText:'Renkli sığınak'}).click()
 await p.locator('#prompt .primary').click()
 await p.waitForSelector('[data-mode=play]')
 assert.equal(await p.innerText('#bossbar span'),'%8')
 assert.match(await p.innerText('#health'),/Diriltme 2/)
 await p.locator('#banner').filter({hasText:'Yere düştün'}).waitFor()
 await p.waitForSelector('[data-mode=result]',{timeout:45000})
 assert.match(await p.innerText('#prompt h2'),/Dövüş bitti/)
 assert.ok(await p.locator('.rows button').count()>1)
 await p.locator('#prompt .primary').click()
 await p.waitForSelector('[data-mode=play]')
 await p.keyboard.press('p');await p.waitForSelector('[data-mode=paused]')
 console.log('Defeat, report and retry from the stage OK')
 await p.close()
}
async function opening(){
 const p=await open()
 await p.click('#raid');await p.locator('.starts').waitFor()
 await p.locator('#prompt .primary').click()
 await p.locator('#cue').filter({hasText:'Pençe'}).waitFor()
 await p.locator('#cue').filter({hasText:'Sıradaki'}).waitFor()
 await p.keyboard.press('r')
 await p.locator('#cue').filter({hasText:'Pençe'}).waitFor()
 console.log('Opening and restart OK')
 await p.close()
}
try{
 await Promise.all([modes(),defeat(),opening()])
 assert.deepEqual(errors,[])
}finally{console.log('Browser errors',errors);await browser.close()}
