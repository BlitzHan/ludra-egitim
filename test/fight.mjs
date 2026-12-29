// Modes and the full fight in a real browser. usage: node test/fight.mjs [url]
import {CURRENT_VERSION} from '../src/changelog.js'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const url=process.argv[2]||new URL('../Ludra.html',import.meta.url).href
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
async function open(size={width:1366,height:800},ready=async()=>{},hash=''){
 const p=await browser.newPage({viewport:size})
 await ready(p)
 p.setDefaultTimeout(20000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto(url+hash);await p.locator('#prompt .primary').waitFor()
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
// What v2.2 brought: rotation keys, voice, patch notes, scoreboard, its saved results and its links.
async function extras(){
 const sent=[]
 let online=false
 const p=await open(undefined,async p=>{
  await p.route(/supabase\.co/,r=>{
   if(!online)return r.abort()
   if(r.request().method()==='POST')sent.push(r.request().postDataJSON())
   return r.fulfill({json:r.request().method()==='POST'?sent.slice(-1):[{player_name:'<i>Mira</i>',role:'tank',cleared:true,survived_sec:431,lives_left:2,best_streak:40,avg_jump_ms:60,rotation_uptime:80,score:8100}],headers:{'access-control-allow-origin':'*'}})
  })
  await p.addInitScript(()=>{
   window.said=[];speechSynthesis.speak=u=>said.push(u.text)
   if(!localStorage.getItem('ludra-v1'))localStorage.setItem('ludra-v1',JSON.stringify({pressure:true,speed:1.25,nick:'Deniz',stats:{halka:{wins:1,tries:2},'tam-baskin':{wins:1,tries:1}},pressureStats:{halka:{wins:2,tries:3},baskin:{wins:4,tries:4}}}))
  })
 },'#/tam-baskin')
 assert.equal(await p.locator('h1').textContent(),'Tam Dövüş')
 assert.equal(await p.locator('#count').textContent(),'1 / 23')
 assert.doesNotMatch(await p.innerText('#status'),/başarılı/)
 await p.click('#patchBtn');assert.match(await p.innerText('.patch-card.latest'),new RegExp(CURRENT_VERSION));await p.click('#close')
 // The server is unreachable first, then it answers.
 const before=errors.length
 await p.click('#boardBtn');await p.locator('#boardBody',{hasText:'ulaşılamıyor'}).waitFor()
 errors.splice(before)
 online=true
 await p.click('#boardBody button');await p.locator('#boardBody td',{hasText:'8100'}).waitFor()
 assert.match(await p.innerText('#boardBody'),/<i>Mira<\/i>/)
 await p.click('[data-b=old]');await p.click('[data-list=baskin]');await p.locator('#boardBody',{hasText:'7:11'}).waitFor();await p.click('#close')
 await p.click('#voiceBtn');await p.click('#rotBtn');await p.click('[data-mode-pick=hard]')
 await p.click('#boardBtn');await p.click('#close')
 await p.keyboard.press('Enter');await p.waitForSelector('[data-mode=play]')
 assert.equal(await p.locator('.slot').count(),7)
 await p.keyboard.press('4')
 await p.locator('.slot:nth-child(4) i',{hasText:/\d/}).waitFor()
 await p.locator('#uptime',{hasText:'Rotasyon'}).waitFor()
 await p.waitForSelector('[data-mode=result]',{timeout:150000})
 const said=await p.evaluate(()=>said)
 assert.ok(said.includes('Pençe! Yanına geç!'),said.join())
 // Typing a name must not trigger the shortcuts of the arena.
 assert.equal(await p.inputValue('#nick'),'Deniz')
 await p.fill('#nick','');await p.locator('#nick').pressSequentially('Rpg Deniz')
 assert.equal(await p.getAttribute('#game','data-mode'),'result')
 await p.keyboard.press('Enter');await p.locator('.submit-box',{hasText:'kaydedildi'}).waitFor()
 assert.equal(sent.length,1)
 assert.equal(sent[0].mode,'tam-dovus-hard');assert.equal(sent[0].player_name,'Rpg Deniz');assert.equal(sent[0].cleared,false)
 assert.ok(sent[0].score>0&&sent[0].score<4000,JSON.stringify(sent[0]))
 console.log('Rotation, voice, patch notes, scoreboard and old results OK')
 await p.close()
}
try{
 await Promise.all([modes(),defeat(),opening(),extras()])
 assert.deepEqual(errors,[])
}finally{console.log('Browser errors',errors);await browser.close()}
