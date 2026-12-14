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
  case 'acilis': return t<2.3?walk(5,0):walk(0,5)
  case 'kule':{
   const tower=s.hazards.find(o=>o.kind==='orb'&&o.assigned)
   return tower?{...walk(tower.x,tower.z),block:s.tank&&tower.left<.64}:{}
  }
  case 'daralma':return walk(5*side,3)
  case 'goz':return t<2.71?walk(side*7,-2):walk(0,6)
  case 'darbe':return t<2.01?{}:walk(5,7)
  case 'patlama':return t<3.21?walk(0,11):walk(0,2)
  case 'hortum':return walk(9*Math.sin(t*.50+.68),9*Math.cos(t*.50+.68))
  case 'zikel':return t%4.25<2.18?walk(0,3.4):walk(0,0)
  case 'kule-halka':return {...(s.tank?walk(0,-6):walk(side*7,7)),block:s.tank&&t>=3.72&&t<4.1,jump:evadeWave()}
  case 'renk':return {...walk(side*5,6),jump:evadeWave()}
  case 'firtina':return {...walk(9*Math.sin(t*.51),9*Math.cos(t*.51)),jump:evadeWave()}
  case 'nefes':return walk(side*9,t<5.4?6:-2)
  case 'kanat':return walk(side*(t<3?4:-4),-5)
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

import {rehearsal} from '../src/lessons.js'
function rehearsalPath(s){
 const {t,side,p}=s
 const to=(x,z)=>Math.hypot(p.x-x,p.z-z)<.08?{}:{x:x-p.x,z:z-p.z}
 if(t<4.04)return to(side*5.35,2.12)
 if(t<6.5)return to(side*6,-2)
 if(t<9.4)return to(0,3)
 if(t<12.4)return to(0,11)
 return to(0,5)
}
test('Rehearsal: both towers, turn the eye, exit and return',()=>{
 for(const r of [0,1])assert.equal(run(new Session(rehearsal,false,()=>r),rehearsalPath),'')
})
test('Rehearsal: missed tower, poor aim, late exit and early return',()=>{
 assert.match(run(new Session(rehearsal),()=>({})),/Küre/)
 assert.match(run(new Session(rehearsal),s=>s.t>4&&s.t<6.7?{x:-s.p.x}:rehearsalPath(s)),/ekibe/)
 assert.match(run(new Session(rehearsal),s=>s.t>9?{}:rehearsalPath(s)),/Merkez/)
 assert.match(run(new Session(rehearsal),s=>s.t>11.4?{z:-1}:rehearsalPath(s)),/Merkez/)
})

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

import {drills} from '../src/kick.js'
function kickPath(s){
 const t=s.t+s.lesson.offset
 const to=(x,z)=>Math.hypot(s.p.x-x,s.p.z-z)<.065?{}:{x:x-s.p.x,z:z-s.p.z}
 if(t<5.8)return to(0,2.55)
 if(t<8)return {z:t<5.84?1:0,dash:t<5.84}
 if(t<15.9)return to(s.side*6,3.9)
 if(t<21)return to(-s.side*2,4)
 if(t<26.7)return to(0,10.7)
 return to(0,4)
}
for(const d of drills){
 test(d.id+' playable in isolation and from both sides',()=>{
  for(const r of [.3,.7]){
   const s=new Session(d,false,()=>r)
   assert.equal(run(s,kickPath),'')
   assert.ok(s.t>=d.length)
  }
 })
}
test('Kick: tells own strike and ally strike apart',()=>{
 assert.match(run(new Session(drills[1]),()=>({})),/Kendi alanından/)
 assert.match(run(new Session(drills[1]),s=>s.t+2.7>5.7?{x:1}:{}),/oyuncunun/)
})
test('Kick: distinguishes early departure, late exit and early return',()=>{
 assert.match(run(new Session(drills[3]),()=>({z:1})),/Mor sınır/)
 assert.match(run(new Session(drills[3]),()=>({})),/Patladığında/)
 assert.match(run(new Session(drills[3]),s=>s.t>6?{z:-1}:kickPath(s)),/Erken döndün/)
})

test('Kick: isolated orb has a deadline and exit starts without a phantom orb',()=>{
 assert.match(run(new Session(drills[2]),()=>({})),/Küre yere düştü/)
 const exit=new Session(drills[3])
 assert.equal(exit.hazards.some(h=>h.kind==='orb'),false)
 assert.equal(exit.log.length,0)
})
test('Kick: late dodge is recognized on both clocks',()=>{
 for(const d of drills.slice(0,2)){
  const s=new Session(d)
  run(s,s=>s.t+d.offset<6.39?{...kickPath(s),dash:false,z:s.t+d.offset<5.8?kickPath(s).z:0}:s.t+d.offset<6.44?{z:1,dash:true}:kickPath(s))
  assert.ok(s.log.some(hit=>hit.label==='Perfect dodge'))
 }
})
