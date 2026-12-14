import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Session,point,dist} from '../src/sim.js'
import {lessons} from '../src/lessons.js'

function run(s,controller){
 while(!s.done)s.step(1/120,controller(s))
 return s.reason
}
function controls(s){
 const {p,t,side,boss}=s
 const walk=(x,z)=>Math.hypot(p.x-x,p.z-z)<.06?{}:{x:x-p.x,z:z-p.z}
 const evadeWave=()=>s.hazards.some(o=>o.kind==='wave'&&dist(p,o)-o.r<2.4&&dist(p,o)>o.r)
 switch(s.id){
  case 'halka': return {jump:evadeWave()}
  case 'kule':{
   const tower=s.hazards.find(o=>o.kind==='orb'&&o.assigned)
   return tower?{...walk(tower.x,tower.z),block:s.tank&&tower.left<.64}:{}
  }
  case 'daralma':return t<7.2?walk(side*2,5):walk(4.35*side,4.35)
  case 'goz':return t<2.71?walk(side*7,-2):walk(0,6)
  case 'darbe':return t<2.01?{}:walk(5,7)
  case 'patlama':return t<3.21?walk(0,11):walk(0,2)
  case 'hortum':return walk(9*Math.sin(t*.50+.68),9*Math.cos(t*.50+.68))
  case 'zikel':{
   const i=Math.min(3,Math.floor(t/4.1))
   const wait=[[1.4,3],[1.85,1.85],[0,3],[1.4,-1.4]]
   const enter=[[1.4,0],[-1.85,1.85],[0,1.08],[1.4,1.4]]
   return walk(...(t%4.1<1.96?wait:enter)[i])
  }
  case 'kule-halka':return {...(s.tank?walk(0,-6):walk(side*7,7)),block:s.tank&&t>=3.72&&t<4.1,jump:evadeWave()}
  case 'renk':return {...walk(side*5,6),jump:evadeWave()}
  case 'firtina':return {...walk(9*Math.sin(t*.51),9*Math.cos(t*.51)),jump:evadeWave()}
  case 'nefes':return walk(side*9,t<6.55?6:-2)
  case 'kanat':return walk(side*(t<3.2?5:-5),-5)
  case 'koruma':{
   const target=s.hazards.find(o=>o.kind==='disk'&&o.c===s.color&&!s.hazards.some(q=>q.kind==='ally'&&dist(q,o)<.1))
   const f=t<7?1-2.35/dist(target):1
   return walk(target.x*f,target.z*f)
  }
  case 'bingo':
  case 'bingo-2':{
   const first=s.id==='bingo'
   if(t<1.91)return {}
   if(first&&t<4.61)return walk(2,2)
   if(first&&t<5.61)return walk(2,6)
   if(t<(first?9.05:6.65))return walk(-6,2)
   if(!first&&t<7.66)return walk(-2,2)
   const target=s.hazards.find(o=>o.kind==='grid').dest
   const passing=s.hazards.some(o=>o.kind==='wave'&&Math.abs(dist(p,o)-o.r)<3)
   return {...(passing?{}:walk(target.x,target.z)),jump:evadeWave()}
  }
 }
}
for(const l of lessons){
 test(l.id+' requires action',()=>assert.ok(run(new Session(l),()=>({}))))
 test(l.id+' reachable on either side',()=>{
  for(const rand of [.04,.24,.44,.56,.73,.92]){
   const s=new Session(l,false,()=>rand)
   const reason=run(s,controls)
   assert.equal(reason,'',l.id+' '+rand+' '+s.t+' '+reason)
  }
 })
}
for(const l of lessons.filter(l=>['kule','kule-halka'].includes(l.id))){
 test(l.id+' red orb requires block',()=>{
  assert.equal(run(new Session(l,true),controls),'')
  assert.match(run(new Session(l,true),s=>({...controls(s),block:false})),/blok/)
 })
}

import {raid} from '../src/raid.js'
function raidPath(s){
 const {t,p}=s, j=Math.min(2,Math.floor(t/20)), u=t-j*20
 const {lane,side,delay}=s.plan[j]
 const go=(x,z)=>Math.hypot(p.x-x,p.z-z)<.06?{}:{x:x-p.x,z:z-p.z}
 if(u<3.45)return {block:u>1.85}
 const x=s.tank?side*4.9*.55:lane*4.7,z=s.tank?-.5:4.4
 const jumping=s.hazards.some(o=>o.kind==='wave'&&dist(p,o)-o.r<2.45&&dist(p,o)>o.r)
 if(u<10.75)return {...go(x,z),jump:jumping,block:s.tank&&u>8.15+delay&&u<8.34+delay}
 if(u<12.54)return go(lane*(j?7.5:5.9),j?2.2:4.2)
 if(u<13.44+delay)return go((2.8-Math.max(0,u-13.5)*6.3)*lane,7.6)
 if(u<14.95+delay)return {...go(delay>.5?7.5*side:-5*lane,delay>.5?2:4),dash:u<13.49+delay}
 if(u<15.45)return {}
 if(u<18.42)return go(p.x,11)
 return go(0,4)
}
test('Raid: incoming attacks occur once and stop on the third mistake',()=>{
 const s=new Session(raid)
 run(s,()=>({}))
 assert.equal(s.life,0)
 assert.equal(s.log.filter(a=>a.error).length,3)
 assert.ok(s.t<60)
})
test('Raid: retry preserves wave pattern and restores lives',()=>{
 const s=new Session(raid); run(s,()=>({}))
 const retry=new Session(raid,false,Math.random,s.plan)
 assert.deepEqual(retry.plan,s.plan)
 assert.equal(retry.life,3)
 assert.equal(retry.streak,0)
})
test('Raid: complete the entire run with either role',()=>{
 for(const seed of [.05,.95])for(const tank of [false,true]){
  const s=new Session(raid,tank,()=>seed)
  const reason=run(s,raidPath)
  assert.equal(reason,'',JSON.stringify({seed,tank,t:s.t,errors:s.log.filter(a=>a.error)}))
  assert.ok(s.t>=60)
 }
})
const lesson=id=>lessons.find(l=>l.id===id)
test('Zikel: early entry, laser contact and late entry have separate causes',()=>{
 assert.match(run(new Session(lesson('zikel')),s=>s.p.z>.1?{z:-1}:{}),/Erken girdin/)
 assert.match(run(new Session(lesson('zikel')),s=>s.t>2&&s.p.z>.1?{z:-1}:{}),/lazerine/)
 assert.match(run(new Session(lesson('zikel')),s=>s.p.x<1.35?{x:1}:{}),/Mavi patlama/)
})
test('Zikel checks all four walls, including while the player is in the cleared strip',()=>{
 for(let i=0;i<4;i++){
  const s=new Session(lesson('zikel'))
  while(!s.done&&s.t<i*4.1+2.9)s.step(1/120,controls(s))
  assert.equal(s.done,false)
  Object.assign(s.p,{x:0,z:0})
  s.step(1/120)
  assert.match(s.reason,new RegExp(['Güney','Batı','Doğu','Kuzey'][i]+' lazerine'))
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
test('Pizza swaps sides and allows two individually timed blocks',()=>{
 const s=new Session(lesson('kanat'))
 assert.match(run(s,s=>s.t<3.1?controls(s):{}),/İkinci darbe/)
 const guard=new Session(lesson('kanat'))
 assert.equal(run(guard,s=>({block:(s.t>2.52&&s.t<3.2)||s.t>4.91})),'')
 assert.equal(guard.log.filter(h=>h.label==='Kanat bloklandı').length,2)
})
test('Breath disappears before the delayed circles hit and the floor reopens',()=>{
 const s=new Session(lesson('nefes'))
 assert.equal(run(s,s=>s.t<6.48?controls(s):s.p.x*s.side>1?{x:-s.side}:{}),'')
 assert.ok(Math.abs(s.p.x)<2)
 const idle=new Session(lesson('nefes'))
 assert.match(run(idle,s=>s.t<6?controls(s):{}),/daireye/)
})
test('Shrink: rushing directly to the landing spot or orb fails',()=>{
 const s=new Session(lesson('daralma'))
 assert.match(run(s,s=>s.p.z>1?{z:-1}:{}),/İniş/)
 const rush=new Session(lesson('daralma'))
 assert.match(run(rush,s=>s.t<1.45?{x:s.side*4.35-s.p.x,z:4.35-s.p.z}:{}),/Hortum/)
})
