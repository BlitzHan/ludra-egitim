import {shrink,zikel,pizza,breath} from './patterns.js'
import {claw,scatter,crosses,collapse,hands,lightning,tells,ure,fire,frontal,slam} from './moves.js'
import {modes,variant} from './modes.js'
export const orbHeight=left=>Math.max(.2,Math.min(5.6,.2+left*1.68))
export const dist = (a,b={x:0,z:0})=>Math.hypot(a.x-b.x,a.z-b.z)
export const clamp = (v,a,b)=>Math.max(a,Math.min(b,v))
export const point = (x,z)=>({x,z})
const polar=(a,r)=>point(Math.sin(a)*r,Math.cos(a)*r)
const offset=(p,o)=>point(p.x+o.x,p.z+o.z)
const angle=(p,o)=>Math.atan2(p.x-o.x,p.z-o.z)
const inCone=(p,o,a,w)=>Math.cos(angle(p,o)-a)>=Math.cos(w/2)
const tile=p=>point(clamp(Math.floor(p.x/4),-3,2)*4+2,clamp(Math.floor(p.z/4),-3,2)*4+2)
const blue='#49caff',red='#ff5366',mint='#63ffe5',danger='#ff627a',purple='#e087ff'
const TAU=Math.PI*2

export const pulse={time:.9,reach:6}
export class Session {
 constructor(lesson,tank=false,rng=Math.random,mode='normal'){
  this.lesson=lesson
  this.id=lesson.id
  this.mode=mode;this.rules=modes[mode];this.easy=mode==='easy';this.hard=mode==='hard'
  this.tank=tank&&['kule','kule-halka'].includes(this.id)
  this.checks=new Set()
  this.log=[]
  this.life=1
  this.streak=this.best=0
  this.lastHit=-10
  this.immune=-1;this.misses=[];this.failKey=null;this.jumpMs=[]
  this.queuedJump=this.queuedDash=-10
  this.blockStart=-10;this.blockReady=0
  this.board=this.id.startsWith('bingo')
  this.fenced=lesson.phase===2||this.board
  this.side=rng()>.5?1:-1
  this.color=this.side===1?red:blue
  this.boss=point(0,this.fenced?-10:-3)
  this.p=point(0,6)
  if(this.id==='daralma')this.p=point(0,10)
  if(this.id==='pence')this.p=point(0,4.5)
  if(this.id==='cokus')this.p=point(8.2*this.side,8.2)
  if(this.id==='okuma')this.p=point(0,2)
  if(this.id==='hortum')this.p=point(0,8)
  if(this.id==='patlama')this.p=point(0,2)
  if(this.id==='zikel')this.p=point(0,3)
  if(this.id==='kanat')this.p=point(0,-2)
  if(this.id==='nefes')this.p=point(-5*this.side,4)
  if(this.board)this.p=point(-2,2)
  this.t=0
  this.jump=this.dash=this.nextDash=-10
  this.facing=Math.PI
  this.level=0
  this.caught=false
  this.done=false
  this.trackers=this.easy?[]:[point(-6,6),point(-9,7)].slice(0,this.hard?2:1)
  this.tiles=[]
  this.lock=[]
  this.safeIndex=Math.floor(rng()*6)
  this.seed=Math.floor(rng()*9973)+1
  this.entered=null
  this.hazards=[]
  this.events(0)
 }
 resolve(key,error,success){
  if(this.done||this.checks.has(key))return
  this.checks.add(key)
  if(error&&this.t<this.immune)return
  if(error&&this.owner)return this.owner.hurt(error)
  if(error){
   this.failKey=key
   this.life--;this.lastHit=this.t;this.streak=0
  }else{
   this.best=Math.max(this.best,++this.streak)
  }
  this.log.push({t:this.t,label:error||success,error:!!error})
  if(!this.life)this.finish(error)
 }
 get canResume(){return this.done&&!!this.reason&&this.lesson.length-this.t>1.4}
 // Continue after a mistake with a short grace period, so later parts of a drill stay reachable.
 resume(){
  if(!this.canResume)return false
  this.misses.push(this.reason)
  this.log.push({t:this.t,label:'Vuruldun',error:true})
  this.lastHit=this.t;this.immune=this.t+1.25
  this.done=false;this.reason='';this.failKey=null;this.failTile=null;this.escape=null;this.life=1;this.streak=0
  return true
 }
 // In the full fight a mistake costs health instead of ending the run.
 finish(reason='',heavy=false){
  if(this.done||reason&&this.t<this.immune)return
  if(reason&&this.owner)return this.owner.hurt(reason,!heavy)
  this.reason=reason
  this.done=true
 }
 step(dt,input={}){
  if(this.done)return
  this.t+=dt
  const t=this.t,p=this.p
  let {x=0,z=0,jump,dash,block}=input
  const mag=Math.hypot(x,z)||1
  x/=mag; z/=mag
  if(jump)this.queuedJump=t
  if(dash)this.queuedDash=t
  if(block&&!this.block&&t>=this.blockReady&&t-this.dash>.32)this.blockStart=t
  if(this.block&&(!block||t-this.blockStart>=1.5))this.blockReady=t+.68
  this.block=!!block&&t>=this.blockReady&&t-this.dash>.32&&t-this.blockStart<1.5
  if(t-this.queuedJump<.125&&!this.block&&t-this.jump>.83){
   this.jump=t;this.queuedJump=-10
  }
  let u=clamp((t-this.jump)/.79,0,1)
  this.level=6.4*u*(1-u)
  if(x||z)this.facing=Math.atan2(x,z)
  if(t-this.queuedDash<.115&&!this.block&&t>=this.nextDash){
   this.queuedDash=-10
   this.dash=t;this.nextDash=t+2.5
   this.vec=polar(this.facing,17)
  }
  this.evade=t-this.dash<.28
  this.moving=!!(x||z||this.evade)
  let speed=this.block?2.9:6.3
  let vel=this.evade?this.vec:point(x*speed,z*speed)
  p.x+=dt*vel.x;p.z+=dt*vel.z
  // The platform is square. The violet barrier of phase two keeps everyone a little further in.
  const r=this.fenced&&!this.board?10.8:11.8
  p.x=clamp(p.x,-r,r);p.z=clamp(p.z,-r,r)
  this.events(dt)
  if(t>=this.lesson.length)this.finish()
 }
 // Turns a spot of the storm drill along with the side that the dragon appears on.
 spun(x,z){return this.spin?polar(Math.atan2(x,z)+this.spin,Math.hypot(x,z)):point(x,z)}
 events(dt){
  const {t,p,id,side,boss:b}=this
  const h=this.hazards=[]
  const put=(kind,o,opts)=>h.push({kind,...o,...opts})
  const disk=(o,r,c,f=.22)=>put('disk',o,{r,c,f})
  const cone=(a,w,f,c=danger,r=0)=>put('cone',b,{a,w,f,c,r})
  const band=(a,w,c,inv=false,k=0)=>put('band',point(0,0),{a,w,c,inv,k})
  const friend=(o,c=mint)=>put('ally',o,{c})
  const hit=(why,blockable=false)=>{
   if(this.evade||blockable&&this.block)this.resolve('guard'+(this.evade?this.dash:this.blockStart),'',this.evade?'Kaçış':'Blok')
   else this.finish(why,true)
  }
  const cue=(msg,until)=>{this.msg=msg;this.until=until}
  const waves=(times,speed=8.5,origin=b)=>{
   for(const start of times){
    // The floor lights up under the dragon first. Next to its feet the ring itself comes too fast to see.
    const charge=1-(start-t)/pulse.time
    if(charge>0&&charge<1&&id!=='el')put('pulse',origin,{r:pulse.reach*charge,u:charge})
    const r=(t-start)*speed
    if(r<0||r>27)continue
    put('wave',origin,{r})
    const gap=dist(p,origin)-r,key='wave'+start
    if(this.checks.has(key))continue
    if(Math.abs(gap)<.42&&this.level<this.rules.clear){
     const age=t-this.jump
     this.resolve(key,age<.3?'Geç zıpladın. Halkaya biraz daha erken gir.':age<1.24?'Erken zıpladın. Halka geçmeden yere indin.':'Halka sana yerdeyken ulaştı. Biraz yaklaşınca zıpla.')
    }else if(gap<=-.42){
     const ms=Math.round(1000*(t-this.jump-.395-.42/speed))
     ;(this.owner||this).jumpMs.push(ms)
     this.resolve(key,'',(Math.abs(ms)<=95?'Kusursuz atlayış':'Halka geçildi')+' ('+(ms>0?'+':'')+ms+' ms)')
    }
   }
  }
  const orb=(o,when,isRed=false,assigned=true)=>{
   const key='orb'+when,left=when-t
   if(assigned&&this.checks.has(key))return
   const inside=dist(p,o)<=1.62
   const airborne=assigned&&left>0&&inside&&this.level>.42&&orbHeight(left)<=this.level+.4&&(!isRed||this.block)
   if(left>0&&!airborne){
    put('orb',o,{c:isRed?red:blue,left,assigned})
    if(!assigned)friend(o)
   }else if(assigned){
    const miss=!inside?'Küre yere düştü. Boş kulenin içinde bekle.':isRed&&!this.block?'Kırmızı küre indiğinde blok açık değildi.':''
    this.caught=!miss
    this.resolve(key,miss,airborne?'Havada yakaladın':isRed?'Blok • kırmızı küre':'Küre yakalandı')
   }
  }
  const tornado=o=>{
   put('storm',o,{scale:id==='daralma'?.34+.52*clamp((t-4.42)/1.48,0,1):1})
   if(dist(p,o)<1.14)hit(id==='daralma'?'Hortuma yakalandın. İki okun arasında bekle, hortumlar kuleyi geçince küreye koş.':'Hortuma yakalandın. Dışarı doğru geniş bir yay çiz.')
  }
  const chase=()=>this.trackers.forEach((q,i)=>{
   Object.assign(q,offset(q,polar(angle(p,q),dt*(this.rules.chase-.1*i))))
   // The second one on Hard slides around the team.
   if(i&&dist(q)<3.4)Object.assign(q,polar(angle(q,point(0,0)),3.4))
   tornado(q)
  })
  cue(variant(id,this.mode)?.goal||this.lesson.goal,this.lesson.length)
  switch(id){
   case 'halka':
    waves([1.25,2.72])
    const contact=dist(p,b)/8.5
    const first=contact+1.25,second=contact+2.72
    if(t<first)cue('İlk halkayı atla',first)
    else if(t<second)cue('İkinci halkayı atla',second)
    else cue('İki halkayı da geçtin',6.2)
    break
   case 'kule':
   case 'kule-halka':{
    const combo=id==='kule-halka',swap=!combo&&t>=4.75,at=combo?3.8:swap?8.6:4.4
    if(swap&&!this.swapped){this.caught=false;this.swapped=true}
    if(swap)this.turn=side*Math.PI/2
    const free=this.tank?0:side===1?4:3
    const positions=combo?[point(0,-6),point(-6,0),point(6,0),point(-7,7),point(7,7)]:
     [point(0,1),point(-6,-5),point(6,-5),point(-6,5),point(6,5)]
    if(swap){
     positions[0]=point(4*side,-3)
     positions[free]=point(-side*5,3)
     positions[7-free]=point(side*5,3)
    }
    positions.forEach((o,i)=>orb(o,at,i===0,i===free))
    if(this.hard)orb(combo?point(0,3):point(0,-8.4),at,true,false)
    cue(this.caught?(combo?'İkinci halkayı atla':'Küre yakalandı'):(this.tank?'Kırmızı küre • Q ile blokla':combo?'Kuleye gir • halkayı atla':at-t<1.25?'Space • havada yakala':positions[free].x>0?'Sağdaki boş kuleye git':'Soldaki boş kuleye git'),this.caught?this.lesson.length:at)
    if(combo)waves([3.8-dist(positions[this.tank?0:3],b)/8.5,5.25-dist(positions[this.tank?0:3],b)/8.5])
    break
   }
   case 'daralma':return shrink(this,{put,disk,cue,orb,tornado})
   case 'goz':{
    const team=[point(-1,3),point(1,3),point(0,4)]
    team.forEach(o=>friend(o))
    if(t<2.7)this.eye=angle(p,b)
    cone(this.eye,1.1,t<2.7?.22:.5)
    if(t<2.7)put('eye',p,{})
    cue(t<2.7?'Gözü gruptan uzaklaştır':'Kilitlendi • koniden çık',t<2.7?2.7:4.5)
    if(t>=4.5){
     if(team.some(o=>inCone(o,b,this.eye,1.1)))this.finish('Nefesi grubun üzerine bıraktın. Kilitten önce yana açıl.')
     else if(inCone(p,b,this.eye,1.1))hit('Kilitlenen koniden çıkamadın.')
    }
    break
   }
   case 'darbe':{
    if(t<2)this.mark={...p}
    const m=this.mark
    for(const s of [-1,1]){
     const o=point(s*4,2)
     friend(o);disk(o,2.25,purple)
     if(t>2&&dist(o,m)<4.5)this.finish('Alanlar çakıştı. Kilitten önce gruptan uzaklaş.')
    }
    const strike=t>=3.25&&t<3.5||t>=4.75&&t<5
    if(t<5)disk(m,3.4,purple,strike?.95:t<2?.18:.42)
    cue(t<2?'Dağıl • alan seni takip ediyor':t<3.5?'Kilitlendi • dışarı çık':'İkinci darbeyi bekle',t<2?2:t<3.5?3.25:4.75)
    if(strike&&dist(p,m)<3.4)hit('İki darbe de aynı yere gelir. İkincisi bitene kadar dışarıda kal.',true)
    break
   }
   case 'patlama':
    if(t<3.2){
     if(t<2.8)disk(point(0,0),9.3*t/2.8,danger,.31)
     disk(point(0,0),9.3,purple,t>2.8?.85:.32)
     cue('Dairenin dışına çık',2.8)
     if(t>=2.8&&dist(p)<9.3)this.finish('Patlamaya yakalandın. Dış sınıra '+(9.3-dist(p)).toFixed(1)+' birim kaldı.')
    }else{
     put('donut',point(0,0),{r:6.5,c:purple})
     this.resolve('blast','','Patlamadan çıktın')
     cue('Merkeze dön',5.7)
     if(t>=5.7&&dist(p)>6.5)this.finish('Kenarlar kapandı. Patlamadan sonra merkeze dön.')
    }
    break
   case 'hortum':
    chase()
    for(const s of [-1,1])friend(point(s,0))
    if(this.trackers.some(q=>dist(q)<2.6))this.finish('Hortumu gruba getirdin. Dışarıdan dolaş.')
    // The others circle the team, so the way through the middle stays closed.
    const loose=this.easy?0:this.hard?3:2
    for(let i=0;i<loose;i++)tornado(polar(t*.42+side*.4+i*TAU/loose,4.6))
    for(let i=0;i<2;i++){
     band(i*Math.PI/2,1.5,purple)
     if(t%3.1>2.8&&Math.abs(i?p.x:p.z)<1.5)hit('Artının üzerinde kaldın. Çapraz boşluğa geç.')
    }
    cue(this.easy?'Çapraz boşluğa geç':'Hortumu dışarı çek • çapraza geç',Math.min(10,t-t%3.1+2.8))
    break
   case 'firtina':
    chase()
    if(!this.easy)tornado(this.spun(7-t*2,1))
    if(this.hard)tornado(this.spun(t*2-7,-3.4))
    waves([1.4,3.1])
    break
   case 'isin':{
    waves([1.4,3.1])
    const hits=[1.4,3.1].map(v=>v+dist(p,b)/8.5),next=hits.findIndex(v=>v>t)
    cue(next<0?'İki halkayı da geçtin':(next?'İkinci':'İlk')+' halkayı atla',next<0?this.lesson.length:hits[next])
    break
   }
   case 'zikel':return zikel(this,{put,cue})
   case 'renk':
    this.aura=this.color
    for(const s of [-1,1])for(const z of [0,4,8]){
     const o=point(s*4,z)
     friend(o,s===1?red:blue)
     if(t>2.5&&s!==side&&dist(o,p)<3)this.finish('Karşı renge fazla yaklaştın.')
    }
    if(t>2.5&&p.x*side<1.2)this.finish('Ayrım çizgisini geçtin. Mavi batıda, kırmızı doğuda.')
    cue((side===1?'Kırmızı • doğuya':'Mavi • batıya')+(t<=2.5?'':this.dry?' • tarafında kal':' • halkaları atla'),t<2.5?2.5:this.dry?4.2:8)
    if(!this.dry)waves([2.25,3.85])
    break
   case 'nefes':return breath(this,{put,disk,cue,hit})
   case 'koni':return frontal(this,{cone,cue,hit})
   case 'genis':return slam(this,{disk,cue,hit})
   case 'pence':return claw(this,{put,cue,hit})
   case 'sacilan':return scatter(this,{put,disk,cue,hit})
   case 'hac':return crosses(this,{put,cue,hit})
   case 'cokus':return collapse(this,{put,disk,cue,waves,hit})
   case 'el':return hands(this,{put,disk,cue,waves,hit})
   case 'yildirim':return lightning(this,{put,cue,hit,friend})
   case 'okuma':return tells(this,{put,cue,hit})
   case 'koruma':return ure(this,{put,disk,cue,friend,hit})
   case 'kanat':return pizza(this,{put,cue})
   case 'bingo':
   case 'bingo-2':{
    const second=id==='bingo-2',at=second?5:9
    const cells=[point(-6,-6),point(6,-6),point(6,6),point(-6,6),point(2,-6),point(6,2)]
    const lockTimes=second?[1.9,6.6]:[1.9,4.6]
    for(const [i,start] of lockTimes.entries()){
     if(t<start-1.91)continue
     if(t>=start&&!this.lock[i])this.lock[i]=tile(p)
     const q=this.lock[i]||tile(p)
     if(t<start+.95)disk(q,1.96,purple,this.lock[i]?.58:.22)
     else if(!this.tiles[i]){
      this.failTile=i
      if(dist(p,q)<1.98)this.finish('İşaret sabitlendiğinde kareden çıkmalısın.')
      else if(i&&dist(this.tiles[0],q)<1)this.finish('Aynı kareye iki kez vurdun. Yeni kare seç.')
      this.tiles[i]=q
      this.resolve('tile'+i,'','Kare açıldı')
     }
    }
    if(!second&&t>5.6&&t<7.3){
     band(0,1.85,danger)
     if(t>7&&Math.abs(p.z)<1.85)hit('Orta şeritte kaldın.')
    }
    if(second)waves([6.9,8.7],6,point(0,-10))
    const found=this.tiles.length>=2
    const safe=cells.filter(c=>!this.tiles.some(v=>dist(c,v)<1))
    const dest=safe[this.safeIndex%safe.length]
    put('grid',point(0,0),{dest:found?dest:null,tiles:this.tiles})
    const target=point(-6,2)
    if(t>=(second?1.9:5.6))orb(target,at)
    if(t>=lockTimes[0]&&t<lockTimes[0]+.95&&!second)cue('İşaret sabit • kareden çık',lockTimes[0]+.95)
    else if(t<lockTimes[0])cue('İlk kareye işaret bırak',lockTimes[0])
    else if(second&&!this.caught)cue('Hemen mavi küreye koş',at)
    else if(t<lockTimes[1])cue('Yeni kareye geç',lockTimes[1])
    else if(!found)cue('İşaret sabit • kareden çık',lockTimes[1]+.95)
    else if(!this.caught)cue('Mavi küreyi al',at)
    else cue('Parlayan kareye sığın'+(second?' • halkaları atla':''),15)
    if(this.hard){
     fire(this,dt,{put,friend,cue,dest:found?dest:null,visits:second?[8.6,10.3]:[9.3,11],busy:!found||!this.caught})
     if(t>=15&&!(this.cover>=.5))this.finish('Süre bitti, korumayı almadın. Arkadaşların çıkınca parlayan karede yarım saniye bekle.')
    }else if(t>=15&&(!found||Math.max(Math.abs(dest.x-p.x),Math.abs(dest.z-p.z))>2))this.finish('Süre bittiğinde güvenli karede değildin.')
    break
   }
  }
 }
}
