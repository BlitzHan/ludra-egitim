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
  case 'kule':return s.tank?{...walk(0,1),block:t>3}:walk(side*6,5)
  case 'daralma':return walk(5*side,3)
  case 'goz':return t<2.71?walk(side*7,-2):walk(0,6)
  case 'darbe':return t<2.01?{}:walk(5,7)
  case 'patlama':return t<3.21?walk(0,11):walk(0,2)
  case 'hortum':return walk(9*Math.sin(t*.50+.68),9*Math.cos(t*.50+.68))
  case 'zikel':return t%4.25<2.18?walk(0,3.4):walk(0,0)
  case 'kule-halka':return {...(s.tank?walk(0,-6):walk(side*7,7)),block:s.tank&&t>=3.72&&t<4.1,jump:evadeWave()}
  case 'renk':return {...walk(side*5,6),jump:evadeWave()}
  case 'firtina':return {...walk(9*Math.sin(t*.51),9*Math.cos(t*.51)),jump:evadeWave()}
  case 'nefes':return walk(side*9,6)
  case 'kanat':return walk(side*(t<3?4:-4),-5)
  case 'koruma':return t<7?walk(side*2.8,5):walk(side*5,5)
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
