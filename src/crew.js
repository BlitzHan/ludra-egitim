// Nine teammates for the full fight. They take the places that a drill reserves for them and
// otherwise keep to the nearest spot that no marking covers.
import {onCross} from './moves.js'
const dist=(a,b={x:0,z:0})=>Math.hypot(a.x-b.x,a.z-b.z)
const turn=(p,o,a)=>{const v=Math.atan2(p.x-o.x,p.z-o.z)-a;return Math.atan2(Math.sin(v),Math.cos(v))}
export function unsafe(o,q,id){
 const {a=0,w=0,r=0,k=0}=o,pad=.4
 const along=q.x*Math.sin(a)+q.z*Math.cos(a),across=q.x*Math.cos(a)+q.z*Math.sin(a),normal=q.z*Math.cos(a)-q.x*Math.sin(a)
 switch(o.kind){
  case 'disk':return !(id==='koruma'&&r<2)&&dist(q,o)<r+pad
  case 'cone':return dist(q,o)<(r||34)+pad&&Math.abs(turn(q,o,a))<w/2+.1
  case 'band':return Math.abs(normal-k)<w+pad
  case 'cross':return onCross(q,o,pad)
  case 'lane':{
   const x=q.x-o.x,z=q.z-o.z
   return x*Math.sin(a)+z*Math.cos(a)>0&&Math.abs(x*Math.cos(a)-z*Math.sin(a))<w+pad
  }
  case 'zone':return q.x>o.x0-pad&&q.x<o.x1+pad
  case 'rift':return o.clear?!o.calm&&Math.abs(normal)>1.3:Math.abs(normal)<2.1
  case 'ray':return Math.abs(across-k)<w+.2&&q.z*Math.cos(a)-q.x*Math.sin(a)<o.front+1&&o.u<3.48
  case 'sweep':return q.x*o.side<o.stop+pad
  case 'pizza':{const v=turn(q,o,0);return o.danger.some(([l,h])=>v>l-.03&&v<h+.03)}
  case 'boundary':return dist(q)>o.final-.5
  case 'donut':return dist(q)>r-.5
  case 'shelter':return Math.max(Math.abs(q.x),Math.abs(q.z))>o.half-.5
  case 'storm':return dist(q,o)<2
  case 'grid':return o.dest?Math.max(Math.abs(q.x-o.dest.x),Math.abs(q.z-o.dest.z))>1.7:o.tiles.some(c=>Math.abs(q.x-c.x)<2.3&&Math.abs(q.z-c.z)<2.3)
 }
 return false
}
const cells=[]
for(let x=-11.2;x<=11.2;x+=.8)for(let z=-11.2;z<=11.2;z+=.8)cells.push({x,z})
export class Crew{
 constructor(p){
  this.list=Array.from({length:9},(_,i)=>({x:p.x+(i-4)*1.3,z:p.z+1.6+i%2,y:0,a:Math.PI,jump:-9,next:i*.02,c:'#63ffe5'}))
 }
 // Around the dragon in phase one, in a wide arc before it in phase two.
 station(i,s){
  const b=s.boss
  if(s.board)return {x:[-10,-10,10,10,-2,6,10,-10,2][i],z:[-10,10,-10,10,-10,10,2,-2,10][i]}
  const front=s.fenced?Math.atan2(-b.x,-b.z):Math.PI/2,a=front+(i-4)*(s.fenced?.27:.42),r=s.fenced?5.6+i%3*2:3.5+i%2
  return {x:b.x+Math.sin(a)*r,z:b.z+Math.cos(a)*r}
 }
 step(dt,s){
  const {hazards,id}=s.seg,time=s.clock
  const spots=hazards.filter(o=>o.kind==='ally'),free=new Set(this.list)
  // Closest teammate first, so nobody crosses the arena for a place next to someone else.
  for(const o of spots){
   let best=null
   for(const q of free)if(!best||dist(q,o)-(q.spot===o.id?3:0)<dist(best,o))best=q
   if(!best)break
   free.delete(best);best.to=o;best.c=o.c;best.fast=o.exact
  }
  const threats=hazards.filter(o=>!['wave','orb','ally','eye','flame','spoke','bolt','safe'].includes(o.kind)).concat(s.wild)
  // On Hard the shelter belongs to one burning player at a time, so everybody else leaves it.
  const {hard,board}=s.seg,burning=hard&&id==='bingo-2',closed=burning||hard&&id==='bingo'&&s.seg.t>7.9
  const bad=q=>threats.some(o=>closed&&o.kind==='grid'?[...o.tiles,...o.dest?[o.dest]:[]].some(c=>Math.abs(q.x-c.x)<3.4&&Math.abs(q.z-c.z)<3.4):unsafe(o,q,id))
  const space=burning?3:1.25
  this.burning=burning
  this.list.forEach((q,i)=>{
   if(free.has(q)){
    q.fast=false
    q.c=s.aura?(q.x>0?'#ff5366':'#49caff'):'#63ffe5'
    if(time>=q.next||!q.to||q.to.kind){
     q.next=time+.22
     const home=this.station(i,s.seg),room=o=>this.list.every(m=>m===q||!m.to||dist(m.to,o)>space)&&dist(s.p,o)>(board&&hard?3.1:1.5)
     if(!q.to||q.to.kind||bad(q.to)||dist(q.to,home)>5&&!bad(home)||!room(q.to)){
      let best=null,cost=1e9
      for(const c of [home,...cells]){
       const v=dist(c,home)+dist(c,q)*.8+(room(c)?0:4)
       if(v<cost&&!bad(c)){best=c;cost=v}
      }
      q.to=best||{x:q.x,z:q.z}
     }
    }
   }
   const d=dist(q.to,q),go=Math.min(d,dt*(q.fast?14:6.3))
   q.moving=d>.12
   if(d>.01){q.x+=(q.to.x-q.x)/d*go;q.z+=(q.to.z-q.z)/d*go}
   q.x=Math.max(-11.6,Math.min(11.6,q.x));q.z=Math.max(-11.6,Math.min(11.6,q.z))
   const face=q.moving?Math.atan2(q.to.x-q.x,q.to.z-q.z):Math.atan2(s.boss.x-q.x,s.boss.z-q.z),v=face-q.a
   q.a+=Math.atan2(Math.sin(v),Math.cos(v))*(1-Math.exp(-9*dt))
   if(time-q.jump>.9&&hazards.some(o=>o.kind==='wave'&&dist(q,o)-o.r<2.2&&dist(q,o)>o.r))q.jump=time
   const u=Math.max(0,Math.min(1,(time-q.jump)/.79))
   q.y=6.4*u*(1-u)
  })
 }
 marks(){
  const list=this.list.map(({x,z,y,a,c,moving})=>({kind:'ally',x,z,y,a,c,moving}))
  return this.burning?[...this.list.filter(q=>!q.fast).map(({x,z})=>({kind:'flame',x,z,r:1.45})),...list]:list
 }
}
