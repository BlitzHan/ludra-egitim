import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Session} from '../src/sim.js'
import {raid2,fullRaid} from '../src/raid.js'
import {lessons} from '../src/lessons.js'
import {createRotation} from '../src/rotation.js'

function rand(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
}

test('Raid Phase 2: idle player loses 3 lives and retry preserves plan',()=>{
 const s=new Session(raid2,false,rand(42),null,true)
 assert.equal(s.square,true)
 assert.equal(s.life,3)
 while(!s.done)s.step(1/60,{})
 assert.equal(s.life,0)
 assert.ok(s.t<raid2.length)
 const retry=new Session(raid2,false,()=>{throw Error('Retry rolled new plan')},s.plan,true)
 assert.deepEqual(retry.plan,s.plan)
 assert.equal(retry.life,3)
})

test('Full Raid: starts in Phase 1 circular arena and transitions to Phase 2 square arena at 40s',()=>{
 const s=new Session(fullRaid,false,rand(99),null,false)
 assert.equal(s.square,false)
 assert.equal(s.life,4)
 assert.equal(s.bossHp,100)
 s.life=99 // invulnerable probe for phase transition
 while(s.t<41&&!s.done)s.step(1/60,{})
 assert.equal(s.square,true)
 assert.equal(s.phase2Started,true)
 assert.ok(s.bossHp<=50&&s.bossHp>=45)
 assert.ok(s.checks.has('phase2'))
})

test('Rotation trainer enforces GCD, cooldowns, and tracks uptime',()=>{
 const rot=createRotation()
 assert.equal(rot.recommended(0),3)
 const r1=rot.cast(3,0)
 assert.equal(r1.best,true)
 // GCD blocks immediate second cast
 assert.equal(rot.cast(2,0.5),null)
 // After GCD (0.95s), skill 2 is ready and recommended
 assert.equal(rot.recommended(1.0),2)
 const r2=rot.cast(2,1.0)
 assert.equal(r2.best,true)
 const snap=rot.snapshot(1.5)
 assert.equal(snap.casts,2)
 assert.ok(snap.uptime>0&&snap.uptime<=100)
 assert.ok(snap.skills[3].cdLeft>7)
})

test('Wave jump records millisecond timing offset in Session.jumpMs',()=>{
 const s=new Session(lessons.find(l=>l.id==='halka'),false,rand(1),null,false)
 while(!s.done){
  const needJump=s.hazards.some(o=>o.kind==='wave'&&Math.hypot(s.p.x-o.x,s.p.z-o.z)-o.r<2.3&&Math.hypot(s.p.x-o.x,s.p.z-o.z)>o.r)
  s.step(1/120,{jump:needJump})
 }
 assert.equal(s.reason,'')
 assert.equal(s.jumpMs.length,2)
})


import {computeScore,cleanName} from '../src/board.js'

test('Scoreboard formula rewards clears, remaining lives, streak, jump precision and pressure tempo',()=>{
 const base=computeScore({survivedSec:60,cleared:false,livesLeft:0,bestStreak:5,avgJumpMs:null,rotationUptime:null,tempo:'learning'})
 const cleared=computeScore({survivedSec:108,cleared:true,livesLeft:4,bestStreak:15,avgJumpMs:25,rotationUptime:90,tempo:'pressure'})
 assert.ok(cleared>base)
 assert.ok(cleared<=10000)
 assert.equal(cleanName('  Blitz   Han  '),'Blitz Han')
})
