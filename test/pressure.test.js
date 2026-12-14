import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Session,dist} from '../src/sim.js'
import {lessons} from '../src/lessons.js'

function run(s,controller){
 while(!s.done)s.step(1/120,controller(s))
 return s.reason
}
const drill=(id,seed=.31,tank=false)=>new Session(lessons.find(l=>l.id===id),tank,()=>seed,null,true)
const tower=s=>s.hazards.find(o=>o.kind==='orb'&&o.assigned)
const jumps=s=>s.hazards.some(o=>o.kind==='wave'&&dist(s.p,o)-o.r<3.5&&dist(s.p,o)>o.r)
function pilot(s){
 const {p,t,side}=s
 const walk=(x,z)=>Math.hypot(p.x-x,p.z-z)<.055?{}:{x:x-p.x,z:z-p.z}
 const target=tower(s)
 switch(s.id){
  case 'halka':return {jump:jumps(s)}
  case 'kule':
  case 'kule-halka':return {
   ...(target?walk(target.x,target.z):{}),jump:jumps(s),
   block:s.tank&&target?.left<.12
  }
  case 'daralma':return t<5.98?walk(2*side,5):walk(4.35*side,4.35)
  case 'goz':return s.hazards.some(o=>o.kind==='eye')?walk(6*side,-2):walk(2*side,5)
  case 'darbe':return s.hazards.some(o=>o.kind==='disk'&&o.f===.18)?walk(0,8):walk(6,8)
  case 'patlama':return s.hazards.some(o=>o.kind==='donut')?walk(0,3):walk(0,11.1)
  case 'hortum':return walk(side*8*Math.sin(t*.785+.96),8*Math.cos(t*.785+.96))
  case 'renk':return {...walk(5*side,6),jump:jumps(s)}
  case 'firtina':return {...walk(side*9*Math.sin(t*.45),9*Math.cos(t*.45)),jump:jumps(s)}
  case 'zikel':{
   const i=Math.min(3,Math.floor(t/3.25))
   const wait=[[1.4,3],[1.85,1.85],[0,2.02],[1.4,-1.4]]
   const enter=[[1.4,0],[-1.85,1.85],[0,1.43],[1.4,1.4]]
   return walk(...(s.hazards.find(o=>o.kind==='rift').clear?enter:wait)[i])
  }
  case 'nefes':return walk(9*side,s.hazards.some(o=>o.kind==='disk'&&o.f>=.4)||t>5.5?-2:6)
  case 'kanat':{
   const {a}=s.hazards.find(o=>o.kind==='pizza')
   return walk(5*Math.sin(a),-10+5*Math.cos(a))
  }
  case 'koruma':{
   const target=s.hazards.find(o=>o.kind==='disk'&&o.c===s.color&&!s.hazards.some(q=>q.kind==='ally'&&dist(q,o)<.1))
   const f=t<5.15?1-2.2/dist(target):1
   return walk(target.x*f,target.z*f)
  }
  case 'bingo':
  case 'bingo-2':{
   const first=s.id==='bingo'
   if(!s.lock[0])return {}
   if(first&&!s.lock[1])return walk(2,2)
   if(first&&s.tiles.length<2)return walk(2,6)
   if(!first&&!s.lock[1]||first&&!s.caught)return walk(6*side,2)
   if(!first&&s.tiles.length<2)return walk(2*side,2)
   const dest=s.hazards.find(o=>o.kind==='grid').dest
   return {...(dest&&(!first?t>9.1:true)?walk(dest.x,dest.z):{}),jump:jumps(s)}
  }
 }
}

for(const l of lessons)test('Baskın temposu · '+l.id+' requires input, has a viable path and survives retry',()=>{
 assert.ok(run(drill(l.id),()=>({})))
 for(const seed of [0,.15,.32,.49,.501,.62,.78,.9999]){
  const s=drill(l.id,seed)
  const retry=new Session(l,false,()=>{throw Error('Retry drew a new layout')},s.plan,true)
  const reason=run(s,pilot)
  assert.equal(reason,'',l.id+' seed '+seed+' t='+s.t+' '+reason)
  assert.equal(run(retry,pilot),'')
  assert.deepEqual(retry.log,s.log)
 }
})
for(const id of ['kule','kule-halka'])test(id+' · red pickup requires timed guard',()=>{
 for(const seed of [.01,.45,.51,.999]){
  const s=drill(id,seed,true)
  assert.equal(run(s,pilot),'')
  assert.match(run(drill(id,seed,true),s=>({...pilot(s),block:true})),/blok/)
 }
})
test('Pressure only: holding Q cannot renew after its recovery',()=>{
 const s=drill('kanat')
 while(s.t<1.86)s.step(1/120,{block:true})
 assert.equal(s.block,false)
 assert.ok(s.t>s.blockReady)
 s.step(1/120,{})
 s.step(1/120,{block:true})
 assert.equal(s.block,true)
 assert.equal(run(drill('kanat'),s=>({block:s.t>1.91&&s.t<2.35||s.t>3.75})),'')
})
test('Pressure: deliberately late jumps and entering a shelter early both fail',()=>{
 assert.match(run(drill('halka'),s=>({jump:s.hazards.some(o=>o.kind==='wave'&&dist(s.p,o)-o.r<1)})),/Geç zıpladın/)
 assert.match(run(drill('koruma'),s=>{
  const target=s.hazards.find(o=>o.kind==='disk'&&o.c===s.color&&!s.hazards.some(q=>q.kind==='ally'&&dist(q,o)<.1))
  return {x:target.x-s.p.x,z:target.z-s.p.z}
 }),/Erken girdin/)
})

test('Pressure Bingo: a corner of the same marked tile is not an escape',()=>{
 const s=drill('bingo')
 while(!s.lock[0])s.step(1/120)
 assert.equal(s.hazards.find(o=>o.kind==='tile').w,2)
 assert.match(run(s,s=>s.p.x<-.25?{x:1,z:1}:{}),/kareden çık/)
})
test('Pressure: tighter tower footprint is also used for the floor marker',()=>{
 const s=drill('kule')
 assert.equal(tower(s).r,1.22)
 assert.match(run(s,s=>{
  const target=tower(s),x=target.x+1.4,z=target.z
  return Math.hypot(s.p.x-x,s.p.z-z)<.055?{}:{x:x-s.p.x,z:z-s.p.z}
 }),/Küre yere/)
})
