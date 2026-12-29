import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Session,dist} from '../src/sim.js'
import {lessons} from '../src/lessons.js'
import {solve as controls} from '../src/bot.js'
import {modes,variant,clip} from '../src/modes.js'
import {nearestSafe} from '../src/escape.js'
import {fanSafe,fan} from '../src/patterns.js'
import {area} from '../src/moves.js'

function run(s,controller){
 while(!s.done)s.step(1/120,controller(s))
 return s.reason
}
for(const l of lessons){
 test(l.id+' requires action',()=>assert.ok(run(new Session(l),()=>({}))))
 test(l.id+' reachable on either side in every mode',()=>{
  for(const mode in modes)for(let i=0,n=mode==='normal'?40:16;i<n;i++){
   const s=new Session(l,false,()=>(i+.5)/n,mode)
   const reason=run(s,controls)
   assert.equal(reason,'',mode+' '+l.id+' '+i+' '+s.t+' '+reason)
  }
  for(const mode of ['easy','hard'])assert.ok(run(new Session(l,false,Math.random,mode),()=>({})),mode)
 })
}
for(const l of lessons.filter(l=>['kule','kule-halka'].includes(l.id))){
 test(l.id+' red orb requires block',()=>{
  assert.equal(run(new Session(l,true),controls),'')
  assert.match(run(new Session(l,true),s=>({...controls(s),block:false})),/blok/)
 })
}

// Everything that a drill draws over its whole length.
function seen(id,mode,kind,tank=false){
 const s=new Session(lessons.find(l=>l.id===id),tank,()=>.3,mode),most={n:0}
 while(!s.done){s.step(1/120,controls(s));most.n=Math.max(most.n,s.hazards.filter(kind).length)}
 return most.n
}
test('Modes: tornadoes, red orbs, burning rings and the circle after Zikel',()=>{
 const storm=o=>o.kind==='storm',red=o=>o.kind==='orb'&&o.c==='#ff5366',flame=o=>o.kind==='flame'
 for(const id of ['hortum','firtina']){
  const [a,b,c]=['easy','normal','hard'].map(m=>seen(id,m,storm))
  assert.equal(a,0);assert.ok(b>0&&c>b,id+' '+[a,b,c])
 }
 for(const id of ['kule','kule-halka','daralma'])assert.deepEqual(['easy','normal','hard'].map(m=>seen(id,m,red)),[1,1,2],id)
 for(const id of ['bingo','bingo-2'])assert.deepEqual(['easy','normal','hard'].map(m=>seen(id,m,flame)>0),[false,false,true],id)
 assert.deepEqual(['easy','normal','hard'].map(m=>seen('zikel',m,o=>o.kind==='disk')),[0,0,1])
})
test('Hard Bingo: walking into the shelter during a teammate\'s turn burns both',()=>{
 const l=lessons.find(l=>l.id==='bingo')
 const s=new Session(l,false,()=>.3,'hard')
 assert.match(run(s,s=>{
  const d=s.hazards.find(o=>o.kind==='grid')?.dest
  return s.t>9.1&&d?{x:d.x-s.p.x,z:d.z-s.p.z}:controls(s)
 }),/Alev halkaları/)
 const late=new Session(l,false,()=>.3,'hard')
 assert.match(run(late,s=>s.t<9.1?controls(s):{}),/korumayı almadın/)
})
test('Hard Zikel: staying in the cleared strip after the blast fails',()=>{
 const l=lessons.find(l=>l.id==='zikel')
 assert.match(run(new Session(l,false,()=>.3,'hard'),s=>s.t<3.5?controls(s):{}),/Ayağının altındaki daire/)
})
test('Modes: every note belongs to a drill and every clip link is complete',()=>{
 for(const mode in modes)for(const l of lessons){
  const v=variant(l.id,mode),c=clip(l,mode)
  if(v)assert.ok(v.note.startsWith(modes[mode].name),l.id)
  if(c)assert.ok(modes[c.mode].video&&c.sec>0,l.id)
 }
 assert.equal(variant('halka','hard'),null)
 assert.equal(lessons.every(l=>!variant(l.id,'normal')),true)
})
const lesson=id=>lessons.find(l=>l.id===id)
test('Zikel: early entry, laser contact and late entry have separate causes',()=>{
 assert.match(run(new Session(lesson('zikel')),s=>s.p.z>.1?{z:-1}:{}),/Erken girdin/)
 assert.match(run(new Session(lesson('zikel')),s=>s.t>2&&s.p.z>.1?{z:-1}:{}),/lazerine/)
 assert.match(run(new Session(lesson('zikel')),s=>s.p.x<1.35?{x:1}:{}),/Mavi patlama/)
})
test('Zikel beams burn from all four walls as they pass and leave nothing behind',()=>{
 for(let i=0;i<4;i++)for(const [at,hit] of [[2.64,true],[2.9,false]]){
  const s=new Session(lesson('zikel'))
  while(!s.done&&s.t<i*4.1+at)s.step(1/120,controls(s))
  assert.equal(s.done,false)
  Object.assign(s.p,{x:0,z:0})
  s.step(1/120)
  if(hit)assert.match(s.reason,new RegExp(['Güney','Batı','Doğu','Kuzey'][i]+' lazerine'))
  else assert.equal(s.reason||'','')
 }
})
test('Airborne orb pickup removes its target early and survives leaving the tower',()=>{
 const s=new Session(lesson('kule'))
 while(s.t<3.92)s.step(1/120,{...controls(s),jump:s.t>3.2&&s.t<3.23})
 assert.equal(s.caught,true)
 assert.equal(s.hazards.some(o=>o.assigned),false)
 assert.equal(s.log[0].label,'Havada yakaladın')
 while(s.t<4.7&&!s.done)s.step(1/120,{x:-s.side})
 assert.equal(s.done,false)
 assert.equal(run(s,controls),'')
 assert.equal(s.log.length,2)
})
test('A jump from the wrong tower or too early cannot catch an orb',()=>{
 const s=new Session(lesson('kule'))
 assert.match(run(s,s=>({jump:s.t>3.4})),/Küre yere/)
 const early=new Session(lesson('kule'))
 while(early.t<3.88)early.step(1/120,{...controls(early),jump:early.t>1.9&&early.t<2})
 assert.equal(early.caught,false)
})
test('Double fan: the second blow mirrors the first and each can be blocked',()=>{
 for(let a=-1.5;a<=1.5;a+=.05)assert.equal(fanSafe(a,true),fanSafe(-a,false))
 assert.equal(fanSafe(0,false)||fanSafe(0,true),false)
 assert.equal(fanSafe((fan.gap[0]+fan.gap[1])/2,false),true)
 const s=new Session(lesson('kanat'))
 assert.match(run(s,s=>s.t<3.1?controls(s):{}),/İkinci darbe/)
 const guard=new Session(lesson('kanat'))
 assert.equal(run(guard,s=>({block:(s.t>2.52&&s.t<3.2)||s.t>4.91})),'')
 assert.equal(guard.log.filter(h=>h.label==='Kanat bloklandı').length,2)
 const left=new Session(lesson('kanat'))
 left.p.x=-5
 assert.equal(run(left,controls),'')
})
test('Breath disappears before the delayed circles hit and the floor reopens',()=>{
 const s=new Session(lesson('nefes'))
 assert.equal(run(s,s=>s.t<6.48?controls(s):s.p.x*s.side>-2?{x:-s.side}:{}),'')
 assert.ok(s.p.x*s.side<0)
 const idle=new Session(lesson('nefes'))
 assert.match(run(idle,s=>s.t<6?controls(s):{}),/daireye/)
})
test('Shrink: rushing directly to the landing spot or orb fails',()=>{
 const s=new Session(lesson('daralma'))
 assert.match(run(s,s=>s.p.z>1?{z:-1}:{}),/İniş/)
 const rush=new Session(lesson('daralma'))
 assert.match(run(rush,s=>s.t<1.45?{x:s.side*4.35-s.p.x,z:4.35-s.p.z}:{}),/Hortum/)
})
test('Breath sweeps a little past the middle',()=>{
 const s=new Session(lesson('nefes'))
 assert.match(run(s,s=>s.p.x*s.side<1?{x:s.side}:{}),/yetişti/)
})
test('Colored shelter: orange circles strike first, early entry runs out, late entry holds',()=>{
 const enter=at=>s=>s.t<at?s.t<area.drop+.3?controls(s):{}:{x:s.lot.x-s.p.x,z:s.lot.z-s.p.z}
 const rush=new Session(lesson('koruma'))
 assert.match(run(rush,s=>({x:5*s.side-s.p.x,z:5-s.p.z})),/Turuncu/)
 assert.match(run(new Session(lesson('koruma')),enter(area.drop+.4)),/Erken girdin/)
 assert.match(run(new Session(lesson('koruma')),s=>s.t<area.drop+.3?controls(s):{}),/boş dairenin içinde değildin/)
 assert.equal(area.guard-area.last,2)
})
test('Hands: one jump clears both rings on the right, the left side needs two',()=>{
 const stand=(x,again)=>s=>{
  const {p,t}=s,near=s.hazards.some(o=>o.kind==='wave'&&dist(p,o)-o.r<2.2&&dist(p,o)>o.r)
  const first=again||!s.log.length
  return {...(Math.abs(p.x-x)>.1||Math.abs(p.z+4)>.1?{x:x-p.x,z:-4-p.z}:{}),jump:near&&first&&t<4}
 }
 const play=(x,again)=>{const s=new Session(lesson('el'));while(!s.done&&s.t<4)s.step(1/120,stand(x,again)(s));return s}
 assert.equal(play(7.2,false).done,false)
 assert.match(play(-7.2,false).reason,/Halka|zıpla/)
 assert.equal(play(-7.2,true).done,false)
})
test('Head reading: the beam hits the side that the head turns to',()=>{
 for(const rand of [.2,.8]){
  const s=new Session(lesson('okuma'),false,()=>rand)
  assert.match(run(s,s=>s.tell?{x:s.tell}:{}),/baktığı tarafı/)
 }
})
test('Double lightning follows the player to the second spot',()=>{
 assert.match(run(new Session(lesson('yildirim')),s=>s.t<3.1?controls(s):{}),/İkinci yıldırım/)
})
test('Collapse: the middle and the outer floor both fail',()=>{
 assert.match(run(new Session(lesson('cokus')),()=>({})),/dışındaki zemin/)
 assert.match(run(new Session(lesson('cokus')),s=>dist(s.p)>.3?{x:-s.p.x,z:-s.p.z}:{}),/merkeze indi/)
})
test('Continuing after a hit keeps the clock but never counts as a clean run',()=>{
 for(const l of lessons){
  const s=new Session(l)
  let guard=0
  while(guard++<40){
   run(s,()=>({}))
   if(!s.canResume)break
   const t=s.t
   assert.equal(s.resume(),true)
   assert.equal(s.t,t)
   assert.equal(s.done,false)
  }
  assert.ok(guard<40,l.id)
  assert.ok(s.reason||s.misses.length,l.id)
 }
 const clean=new Session(lesson('halka'))
 assert.equal(run(clean,controls),'')
 assert.equal(clean.resume(),false)
})
test('The marked spot would have survived the hit',()=>{
 for(const l of lessons)for(const rand of [.3,.8]){
  const s=new Session(l,false,()=>rand)
  run(s,()=>({}))
  const spot=nearestSafe(s)
  if(s.failKey?.startsWith('wave')){assert.equal(spot,null);continue}
  if(!spot){assert.ok(['goz'].includes(l.id),l.id+' '+s.reason);continue}
  assert.ok(Math.abs(spot.x)<=12&&Math.abs(spot.z)<=12)
  assert.ok(dist(spot,s.p)>.1,l.id)
  assert.equal(s.done,true)
 }
})
test('Every drill belongs to a phase and carries its own texts',()=>{
 assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length)
 for(const l of lessons){
  assert.ok([1,2].includes(l.phase)&&l.goal&&l.guide&&l.length>4,l.id)
 }
})
