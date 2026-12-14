import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Session,dist} from '../src/sim.js'
import {raid} from '../src/raid.js'

function rand(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
}
// Respond to actual floor/guard cues, using only the same inputs as a player.
// The assigned tower reveals the flank; kite along its outside, then cut back.
function control(s){
 const {p,t,hazards}=s,i=Math.min(2,Math.floor(t/20)),u=t-20*i
 const go=(x,z)=>Math.hypot(x-p.x,z-p.z)<.12?{}:{x:x-p.x,z:z-p.z}
 const left=s.until-t
 const cone=hazards.find(o=>o.kind==='cone')
 const block=!!cone&&cone.f>.3&&cone.f<.8&&left<.22
 if(u<4.5){
  if(cone&&cone.f<.3)return go(0,4)
  return {...go(4,4),block}
 }
 if(u<5.36)return go(0,3)
 const jump=hazards.some(o=>o.kind==='wave'&&dist(p,o)-o.r>0&&dist(p,o)-o.r<(u>15?5.7:3.35))
 if(u<9.96){
  const orb=hazards.find(o=>o.kind==='orb'&&o.assigned)
  return {...(orb?go(orb.x,orb.z):{}),jump,block:s.tank&&orb?.left<.17}
 }
 const flank=s.tank?s.plan[i].side:s.plan[i].lane
 if(u<12.34)return go(flank*7.6,3.1)
 const theta=1.18-(u-12.34)*.74
 if(u<15.5)return {...go(flank*8.1*Math.sin(theta),8.1*Math.cos(theta)),block}
 if(!hazards.some(o=>o.kind==='donut'))return go(-flank*9.6,5.2)
 return {...go(0,4),jump}
}

// Sample controls at 30 Hz. Physics uses the same substeps as main.js.
function run(s,input,until=60){
 while(!s.done&&s.t<until){
  const keys=input(s)
  for(let j=0;j<4&&!s.done;j++){
   s.step(1/120,keys)
   keys.jump=false
  }
 }
 return s
}

const start=(tank=false,rng=rand(7))=>new Session(raid,tank,rng,null,true)

test('Raid pressure: repeat the entire plan, not just the landing side',()=>{
 const first=start(),other=start(false,rand(17))
 const layout=structuredClone(first.plan)
 assert.notDeepEqual(layout,other.plan)
 assert.ok(layout.every(v=>v.gap>=1.06&&v.gap<=1.28&&v.depth>=3.4&&v.depth<=5.7))
 run(first,control)
 const retry=new Session(raid,false,()=>assert.fail('Retry rolled a new attack'),first.plan,true)
 run(retry,control)
 assert.deepEqual(first.plan,layout)
 assert.deepEqual(first.log,retry.log)
 assert.equal(first.life,3)
})

test('Raid pressure: both roles can clear every added mechanic without damage',()=>{
 const seeds=[()=>0,()=>.9999,...Array.from({length:12},(_,i)=>rand((i+1)*20000001))]
 for(const rng of seeds){
  const plan=start(false,rng).plan
  for(const tank of [false,true]){
   const s=run(new Session(raid,tank,rng,plan,true),control)
   assert.equal(s.reason,'')
   assert.equal(s.life,3,JSON.stringify({plan,tank,errors:s.log.filter(e=>e.error)}))
   assert.ok(s.t>=60)
   assert.equal(s.log.filter(e=>e.label==='Daireyi geçtin').length,5)
   assert.equal(s.log.filter(e=>e.label==='Aradan geçtin').length,5)
   assert.equal([...s.checks].filter(k=>k.startsWith('wave')).length,8)
   assert.equal([...s.checks].filter(k=>k.startsWith('orb')).length,3)
  }
 }
})

test('Raid pressure: a timed guard alone cannot stop the personal mark',()=>{
 const guard=s=>({block:control(s).block})
 const warm=run(new Session(raid,false,rand(7)),guard,4.3)
 const hard=run(start(),guard,4.3)
 assert.equal(warm.life,3)
 assert.equal(hard.life,2)
 assert.deepEqual(hard.log.map(e=>e.label),['Blok','Mor dairede kaldın'])
 for(const tank of [false,true]){
  const idle=run(start(tank),()=>({block:true}))
  assert.equal(idle.life,0)
  assert.equal(idle.log.filter(e=>e.error).length,3)
  assert.ok(idle.t<10)
 }
})

test('Raid pressure: turning cross has two real orientations; the return ring needs a jump',()=>{
 const s=start()
 const band=()=>s.hazards.find(o=>o.kind==='band').a
 run(s,control,30.7)
 const first=band()
 run(s,control,31.7)
 assert.equal(Math.abs(band()-first),Math.PI/4)
 run(s,control,37.9)
 assert.equal(s.life,3)
 run(s,s=>({...control(s),jump:false}),39.9)
 assert.equal(s.life,2)
 assert.match(s.log.find(e=>e.error).label,/Halka/)
})
