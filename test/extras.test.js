import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRotation} from '../src/rotation.js'
import {fightScore,cleanName,boardOf} from '../src/board.js'
import {callFor} from '../src/voice.js'
import {CURRENT_VERSION,PATCH_NOTES} from '../src/changelog.js'
import {create} from '../src/raid.js'
import {solve} from '../src/bot.js'
import {lessons} from '../src/lessons.js'
import {modes} from '../src/modes.js'

test('Rotation trainer enforces the shared cooldown and tracks uptime',()=>{
 const rot=createRotation()
 assert.equal(rot.recommended(0),3)
 assert.equal(rot.cast(3,0).best,true)
 assert.equal(rot.cast(2,.5),null)
 assert.equal(rot.cast(2,1).best,true)
 const snap=rot.snapshot(1.5)
 assert.equal(snap.casts,2);assert.ok(snap.uptime>0&&snap.uptime<=100);assert.ok(snap.skills[3].cdLeft>7)
})
test('Score rewards progress, kill, spare revives and clean play, and never leaves 0 to 10000',()=>{
 const run=v=>fightScore({bossHp:0,cleared:true,revives:2,hits:0,bestStreak:60,avgJumpMs:40,rotationUptime:90,...v})
 assert.equal(run({avgJumpMs:0,rotationUptime:100}),10000)
 for(const worse of [{hits:3},{revives:1},{bestStreak:10},{avgJumpMs:150},{rotationUptime:null}])assert.ok(run(worse)<run({}),JSON.stringify(worse))
 assert.ok(run({cleared:false,bossHp:40,revives:0,hits:6})<run({hits:9,revives:0}))
 assert.equal(run({cleared:false,bossHp:100,revives:0,bestStreak:0}),0)
 assert.ok(Number.isInteger(run({revives:Infinity})))
 assert.equal(cleanName('  Blitz   Han  '),'Blitz Han')
 assert.equal(new Set(Object.keys(modes).map(boardOf)).size,3)
})
test('The voice has a call in every drill and jumps are measured in milliseconds',()=>{
 for(const mode in modes)for(const l of lessons){
  const s=create(l,false,Math.random,null,mode),calls=new Set()
  while(!s.done){s.step(1/60,solve(s));calls.add(callFor(s.msg))}
  calls.delete('')
  if(l.id!=='firtina')assert.ok(calls.size,mode+' '+l.id)
  if(l.id==='halka')assert.equal(s.jumpMs.length,2)
 }
 assert.equal(callFor('1/4 · Güney • şeridin dışında kal'),'Zikel güney!')
 assert.equal(callFor('Sıradaki: Bingo I'),'Bingo I geliyor!')
})
test('The newest patch note belongs to the current version',()=>assert.equal(PATCH_NOTES[0].version,CURRENT_VERSION))
test('The dragon does not push the player away: you can run in under it and out behind it',()=>{
 const s=create(lessons.find(l=>l.id==='halka'),false,Math.random,null,'normal'),b=s.boss
 s.p.x=b.x;s.p.z=b.z+3
 let closest=9
 for(let i=0;i<120;i++){s.step(1/120,{x:0,z:-1});closest=Math.min(closest,Math.hypot(s.p.x-b.x,s.p.z-b.z))}
 assert.ok(closest<.1);assert.ok(s.p.z<b.z-2)
})
test('The feet of the dragon are safe from claws and tail, the floor in front and behind is not',()=>{
 const feet=[[3.4,2.6],[4.5,2.6],[1.9,2.4],[2.7,-2.4],[3.9,-2.4],[0,0]],hurt=(x,z)=>{
  const s=create(lessons.find(l=>l.id==='pence'),false,Math.random,null,'normal')
  while(!s.done){
   const a=s.turn||0
   s.p.x=x*Math.cos(a)+z*Math.sin(a);s.p.z=z*Math.cos(a)-x*Math.sin(a);s.step(1/120)
  }
  return s.reason
 }
 for(const [x,z] of feet)for(const m of [1,-1])assert.equal(hurt(x*m,z),'',x*m+' '+z)
 assert.match(hurt(0,6),/Pençe/);assert.match(hurt(3.4,6),/Pençe/);assert.match(hurt(0,-6),/Kuyruk/)
})
test('The floor lights up under the dragon before every ring',()=>{
 for(const id of ['halka','firtina','renk','kule-halka','cokus']){
  const s=create(lessons.find(l=>l.id===id),false,Math.random,null,'normal');let lit=0,rings=0,last=99
  while(!s.done){
   s.step(1/120,solve(s))
   const ring=Math.min(99,...s.hazards.filter(o=>o.kind==='wave').map(o=>o.r))
   if(s.hazards.some(o=>o.kind==='pulse'))lit++
   if(ring<last-1){rings++;assert.ok(lit>90,id+' '+rings+' '+lit);lit=0}
   last=ring
  }
  assert.equal(s.reason,'',id);assert.ok(rings>0,id)
 }
})
