// The correct solution for every drill. It drives the demo, the direction arrow and the tests.
import {crossRow,onCross,area} from './moves.js'
import {unsafe} from './crew.js'
const dist=(a,b={x:0,z:0})=>Math.hypot(a.x-b.x,a.z-b.z)
function nearestGap(p,list,clear){
 let best=null,near=99
 for(let x=-11;x<=11;x+=.5)for(let z=-11;z<=11;z+=.5){
  const q={x,z},d=dist(p,q)
  if(d<near&&list.every(o=>typeof clear==='number'?dist(o,q)>clear:clear(o,q))){best=q;near=d}
 }
 return best||p
}
export function solve(s){
 if(s.raid)return fightPath(s)
 const {p,t,side,boss}=s
 const walk=(x,z)=>Math.hypot(p.x-x,p.z-z)<.06?{to:{x,z}}:{x:x-p.x,z:z-p.z,to:{x,z}}
 const evadeWave=(d=2.4)=>s.hazards.some(o=>o.kind==='wave'&&dist(p,o)-o.r<d&&dist(p,o)>o.r)
 switch(s.id){
  case 'halka':
  case 'isin':return {jump:evadeWave()}
  case 'pence':return t<4.75?walk(4*side,.1):walk(0,4*(p.z<-1?-1:1))
  case 'sacilan':{
   const f=s.field
   if(!f||s.t%3.1<.6||s.t%3.1>2.8)return {}
   f.to??=nearestGap(p,f.list,f.r+.3)
   return walk(f.to.x,f.to.z)
  }
  case 'hac':{
   const pass=t<4.3?0:1
   if(s.gap?.pass!==pass){
    const all=[0,1,2].flatMap(i=>crossRow(pass,i,side))
    let best=null
    for(let x=-9;x<=9;x+=.5)for(let z=-9;z<=9;z+=.5){
     const q={x,z}
     if(Math.hypot(x,z)<10.5&&!all.some(o=>onCross(q,o,.4))&&(!best||dist(p,q)<dist(p,best)))best=q
    }
    s.gap={pass,to:best}
   }
   return t<.9||pass&&t<4.6?{}:walk(s.gap.to.x,s.gap.to.z)
  }
  case 'cokus':return {...walk(4*side,4),jump:evadeWave(2)}
  case 'el':{
   if(t>4.1&&t<6.3)return walk(7.4,-.6)
   return {...walk(t<4.1?7.2:7.4,t<4.1?-4:-.6),jump:evadeWave()}
  }
  case 'okuma':{
   const u=t%3
   if(u<.35)return {}
   return s.tell?walk(-s.tell*4,2):walk(p.x<0?-4:4,2)
  }
  case 'yildirim':{
   const u=t%5.2,key=Math.floor(t/5.2)*2+(u>=3.14)
   if(u<.95||u>4.4||u>=2.9&&u<3.14)return {}
   if(s.spot?.key!==key)s.spot={key,to:nearestGap(p,s.hazards.filter(o=>o.kind==='lane'),(o,q)=>!unsafe(o,q))}
   return walk(s.spot.to.x,s.spot.to.z)
  }
  case 'kule':{
   const tower=s.hazards.find(o=>o.kind==='orb'&&o.assigned)
   return tower?{...walk(tower.x,tower.z),block:s.tank&&tower.left<.64}:{}
  }
  case 'daralma':return t<7.2?walk(side*2,5):walk(4.35*side,4.35)
  case 'koni':{
   const a=Math.atan2(p.x-boss.x,p.z-boss.z)-s.turn,v=Math.atan2(Math.sin(a),Math.cos(a)),d=Math.max(2.5,Math.min(8,dist(p,boss)))
   if(Math.abs(v)>.85)return {}
   const w=s.turn+(v<0?-.95:.95)
   return walk(boss.x+Math.sin(w)*d,boss.z+Math.cos(w)*d)
  }
  case 'genis':{
   const d=dist(p,boss)
   return d>6.8?{}:walk(boss.x+(d>.1?(p.x-boss.x)/d:0)*7,boss.z+(d>.1?(p.z-boss.z)/d:1)*7)
  }
  case 'goz':return t<2.71?walk(side*7,-2):walk(0,6)
  case 'darbe':return t<2.01?{}:walk(0,2)
  case 'patlama':return t<3.21?walk(0,11):walk(0,2)
  case 'hortum':return walk(9*Math.sin(t*.50+.68),9*Math.cos(t*.50+.68))
  case 'zikel':{
   const i=Math.min(3,Math.floor(t/4.1))
   const wait=[[1.4,3],[1.85,1.85],[0,3],[1.4,-1.4]]
   const enter=[[1.4,0],[-1.85,1.85],[0,1.08],[1.4,1.4]]
   const leave=[[1.4,2.6],[1.2,1.85],[2.4,1.2],[1.4,-1]]
   if(s.hard&&t%4.1>3.6)return walk(...leave[i])
   return walk(...(t%4.1<1.96?wait:enter)[i])
  }
  case 'kule-halka':return {...(s.tank?walk(0,-6):walk(side*7,7)),block:s.tank&&t>=3.72&&t<4.1,jump:evadeWave()}
  case 'renk':return {...walk(side*5,6),jump:evadeWave()}
  case 'firtina':{
   const a=t*.51+(s.spin||0)
   return {...walk(9*Math.sin(a),9*Math.cos(a)),jump:evadeWave()}
  }
  case 'nefes':return walk(side*5,t<6.55?4:-3)
  case 'kanat':{
   // Right gap then far right. From the far left the mirrored route is shorter.
   const left=s.route??=p.x<-3?-1:1
   if(t<2.95)return left>0?walk(1.05,-5.2):walk(-6.6,-6.4)
   return left>0?walk(6.6,-6.4):walk(-1.05,-5.2)
  }
  case 'koruma':{
   const target=s.lot,open=area.hit+area.last-area.guard
   if(!target)return {}
   const ring=s.hazards.filter(o=>o.kind==='disk')
   if(t<area.drop+.3)return s.hazards.some(o=>o.kind==='disk'&&dist(o,p)<o.r+.3)?{...walk(...Object.values(s.spare??=nearestGap(p,ring,2.45)))}:{}
   if(t>=open+.35)return walk(target.x,target.z)
   const d=dist(p,target)
   return Math.abs(d-2.5)<.1?{to:target}:walk(target.x+(p.x-target.x)/d*2.5,target.z+(p.z-target.z)/d*2.5)
  }
  case 'bingo':
  case 'bingo-2':{
   const first=s.id==='bingo'
   if(t<1.91)return {}
   if(first&&t<4.61)return walk(2,2)
   if(first&&t<5.61)return walk(2,6)
   if(t<(first?9.05:6.65))return walk(-6,2)
   if(!first&&t<7.66)return walk(-2,2)
   const target=s.hazards.find(o=>o.kind==='grid')?.dest
   if(!target)return {}
   const passing=s.hazards.some(o=>o.kind==='wave'&&Math.abs(dist(p,o)-o.r)<3)
   if(s.hard){
    // Wait beside the shelter until both teammates have left it.
    const d=dist(p,target)
    if(s.taken){
     const q=d<3.5?{x:target.x+(d>.1?(p.x-target.x)/d:-Math.sign(target.x))*4.1,z:target.z+(d>.1?(p.z-target.z)/d:0)*4.1}:p
     return {...(d<3.5?walk(q.x,q.z):{to:{x:p.x,z:p.z}}),jump:evadeWave()}
    }
   }
   return {...(passing?{}:walk(target.x,target.z)),jump:evadeWave()}
  }
 }
 return {}
}
// Walks to the next starting place during the pauses and keeps clear of loose tornadoes.
export function fightPath(s){
 const {seg,p}=s
 if(s.down||s.fallen!==undefined)return {}
 let move
 if(seg.id==='ara'||seg.id.startsWith('mola')){
  const h=s.home,d=Math.hypot(p.x-h.x,p.z-h.z)
  move=d<.1?{to:h}:{x:h.x-p.x,z:h.z-p.z,to:h}
 }else move=solve(seg)
 let near=null
 for(const o of s.wild)if(dist(p,o)<2.4&&(!near||dist(p,o)<dist(p,near)))near=o
 if(near){
  const d=dist(p,near),out=Math.hypot(near.x,near.z)
  // Prefer the outside of their circle, where the towers are.
  return {...move,x:(p.x-near.x)/d+near.x/out*.6,z:(p.z-near.z)/d+near.z/out*.6}
 }
 return move
}
