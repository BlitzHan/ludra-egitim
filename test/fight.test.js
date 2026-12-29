import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Fight,course,starts,fightLength,drillOf} from '../src/raid.js'
import {fightPath} from '../src/bot.js'
import {lessons} from '../src/lessons.js'
import {modes} from '../src/modes.js'
function run(f,controller=fightPath,limit=900){
 while(!f.done&&f.clock<limit)f.step(1/120,controller(f))
 return f
}
const describe=f=>JSON.stringify({t:f.clock,hits:f.hits})
for(const mode in modes)for(const tank of [false,true])
 test('Full fight without a single hit: '+mode+(tank?' tank':''),()=>{
  for(const seed of [13,7932,39608]){
   const f=run(new Fight(tank,Math.random,{seed},mode))
   assert.equal(f.reason,'');assert.deepEqual(f.hits,[],describe(f))
   assert.equal(f.bossHp,0);assert.equal(f.deaths,0)
  }
 })
test('The order of the casts matches the clear videos and only uses existing parts of drills',()=>{
 const count=(mode,id)=>course(mode).flatMap(s=>s.steps).filter(v=>v[0]===id).length
 for(const mode in modes){
  const list=course(mode)
  assert.deepEqual(list.map(s=>s.hp),[...list.map(s=>s.hp)].sort((a,b)=>b-a))
  for(const s of list)for(const [id,from=0,to] of s.steps){
   const l=lessons.find(l=>l.id===id)
   if(l)assert.ok(from<(to??l.length)&&(to??l.length)<=l.length,s.id+' '+id)
  }
  for(const id of ['bingo','bingo-2','koruma','cokus'])assert.equal(count(mode,id),1,mode+' '+id)
  assert.equal(count(mode,'zikel'),2,mode)
 }
 // One frontal breath and one half-room breath in the whole Normal clear.
 assert.equal(count('normal','koni'),1);assert.equal(count('normal','nefes')+count('normal','okuma'),1)
 assert.equal(count('normal','kule-halka'),3);assert.equal(count('normal','firtina'),2)
 assert.ok(course('normal').flatMap(s=>s.steps).length<course('hard').flatMap(s=>s.steps).length)
 const steps=course('normal').flatMap(s=>s.steps.map(v=>v[0]))
 steps.forEach((id,i)=>assert.notEqual(id,steps[i-1],'back to back '+id))
 const used=new Set(Object.keys(modes).flatMap(m=>course(m).flatMap(s=>s.steps.map(v=>v[0]))))
 assert.deepEqual(lessons.filter(l=>!used.has(l.id)).map(l=>l.id),[])
 assert.ok(fightLength('normal')>390&&fightLength('normal')<460,'normal '+fightLength('normal'))
 assert.ok(fightLength('hard')>510&&fightLength('hard')<580,'hard '+fightLength('hard'))
})
test('Towers bring loose tornadoes on Normal and Hard, the jump after a teleport brings only rings',()=>{
 const most={}
 for(const mode in modes){
  const f=new Fight(false,Math.random,{seed:4,from:'bingo2'},mode);let n=0
  while(!f.done){
   f.step(1/120,fightPath(f));n=Math.max(n,f.wild.length)
   if(f.seg.id==='isin')assert.ok(!f.hazards.some(o=>o.kind==='storm'))
   if(f.seg.id==='renk')assert.ok(!f.hazards.some(o=>o.kind==='wave'))
  }
  most[mode]=n
 }
 assert.deepEqual(most,{easy:0,normal:2,hard:3})
})
test('Standing still: Normal and Hard end with the third fall, Easy keeps reviving',()=>{
 for(const mode of ['normal','hard']){
  const f=run(new Fight(false,Math.random,{seed:5},mode),()=>({}))
  assert.ok(f.reason);assert.equal(f.deaths,3);assert.equal(f.hits.filter(h=>h.lethal).length,3)
  assert.ok(f.bossHp>50&&f.clock<200)
  for(const h of f.hits)assert.ok(drillOf(h.id),h.id)
 }
 const easy=run(new Fight(false,Math.random,{seed:5},'easy'),()=>({}))
 assert.equal(easy.reason,'');assert.equal(easy.bossHp,0);assert.ok(easy.deaths>5)
})
test('A heavy hit costs health by mode and heals, a fall blocks input for a moment',()=>{
 const left={}
 for(const mode in modes){
  const f=new Fight(false,Math.random,{seed:5},mode)
  while(!f.hits.length)f.step(1/120,{})
  assert.equal(f.hits[0].lethal,false);left[mode]=f.hp
  const hurt=f.hp
  while(f.clock-f.lastHit<4&&f.hits.length<2)f.step(1/120,fightPath(f))
  assert.ok(f.hp>hurt)
 }
 assert.ok(left.easy>left.normal&&left.normal>left.hard)
 assert.equal(new Fight(false,Math.random,{seed:5},'normal').castName,'Sıradaki: Pençe ve kuyruk')
 const f=new Fight(false,Math.random,{seed:5},'normal')
 while(!f.down)f.step(1/120,{})
 const {x,z}=f.p
 for(let i=0;i<60;i++)f.step(1/120,{x:1})
 assert.ok(Math.hypot(f.p.x-x,f.p.z-z)<.8)
 while(f.down)f.step(1/120,{})
 f.step(1/120,{});assert.equal(f.hp,100)
})
test('Every starting place begins at its health and the same plan repeats the same fight',()=>{
 for(const mode in modes)for(const s of starts(mode)){
  const f=new Fight(false,Math.random,{seed:3,from:s.id},mode)
  assert.equal(Math.round(f.bossHp),s.hp)
 }
 const trace=plan=>{
  const f=new Fight(false,Math.random,plan,'normal'),list=[]
  while(f.clock<90){f.step(1/120,fightPath(f));if(f.seg.id!=='ara')list.push(f.seg.id+f.seg.side+f.seg.safeIndex)}
  return {list:[...new Set(list)].join(),plan:f.plan}
 }
 const first=trace(null)
 assert.equal(trace(first.plan).list,first.list)
})
test('Nine teammates stay on the platform',()=>{
 const f=new Fight(false,Math.random,{seed:3},'hard')
 while(!f.done){
  f.step(1/120,fightPath(f))
  assert.equal(f.crew.list.length,9)
  for(const q of f.crew.list)assert.ok(Math.abs(q.x)<=12&&Math.abs(q.z)<=12&&Number.isFinite(q.y),f.seg.id+' '+q.x+' '+q.z)
 }
})
