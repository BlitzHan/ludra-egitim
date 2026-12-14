import {shrink,zikel,pizza,breath} from './patterns.js'
export const orbHeight=left=>Math.max(.2,Math.min(5.6,.2+left*1.68))
import {runRaid,makePlan,runRaid2,makePlan2,runFullRaid,makeFullPlan} from './raid.js'
import {learning,pressure as pressureRules,drills,drillPlan} from './tempo.js'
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

export class Session {
 constructor(lesson,tank=false,rng=Math.random,plan=null,pressure=false){
  this.lesson=lesson
  this.id=lesson.id
  this.raid=this.id==='baskin'||this.id==='baskin-2'||this.id==='tam-baskin'
  this.raidKind=this.id==='baskin-2'?2:this.id==='tam-baskin'?3:this.id==='baskin'?1:0
  this.pressure=pressure
  this.rules=pressure?pressureRules:learning
  this.length=pressure&&!this.raid?drills[this.id][0]:lesson.length
  this.tank=tank&&['kule','kule-halka','baskin','baskin-2','tam-baskin'].includes(this.id)
  this.checks=new Set()
  this.log=[]
  this.maxLife=this.raidKind===3?4:this.raid?3:1
  this.life=this.maxLife
  this.bossHp=this.raid?100:null
  this.jumpMs=[]
  this.streak=this.best=0
  this.lastHit=-10
  this.queuedJump=this.queuedDash=-10
  this.blockStart=-10;this.blockReady=0
  this.plan=plan||(this.raidKind===1?makePlan(rng,pressure):this.raidKind===2?makePlan2(rng,pressure):this.raidKind===3?makeFullPlan(rng,pressure):drillPlan(rng,pressure))
  this.board=this.id.startsWith('bingo')
  this.square=lesson.phase===2||this.board
  this.side=this.raid?1:this.plan.side
  this.color=this.side===1?red:blue
  this.boss=point(0,this.square?-10:-3)
  this.p=point(0,6)
  if(this.id==='daralma')this.p=point(0,10)
  if(this.id==='hortum')this.p=point(0,8)
  if(this.id==='patlama')this.p=point(0,2)
  if(this.id==='zikel'||this.id==='baskin-2')this.p=point(0,3)
  if(this.id==='kanat')this.p=point(0,-2)
  if(this.id==='nefes')this.p=point(-5*this.side,4)
  if(this.board)this.p=point(-2,2)
  this.t=0
  this.jump=this.dash=this.nextDash=-10
  this.facing=Math.PI
  this.level=0
  this.caught=false
  this.done=false
  this.tracker=point(pressure&&['firtina','hortum'].includes(this.id)?-6*this.side:-6,6)
  this.tiles=[]
  this.lock=[]
  this.safeIndex=this.raid?0:this.plan.safeIndex
  this.entered=null
  this.hazards=[]
  this.events(0)
 }
 resolve(key,error,success){
  if(this.done||this.checks.has(key))return
  this.checks.add(key)
  if(error){
   this.life--;this.lastHit=this.t;this.streak=0
  }else{
   this.best=Math.max(this.best,++this.streak)
  }
  this.log.push({t:this.t,label:error||success,error:!!error})
  if(!this.life)this.finish(error)
 }
 finish(reason=''){
  if(this.done)return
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
  const rules=this.rules
  // A held key cannot auto-renew a guard or queue it through recovery in raid practice.
  if(block&&!this.block&&(!this.pressure||!this.heldGuard)&&t>=this.blockReady&&t-this.dash>.32)this.blockStart=t
  this.heldGuard=!!block
  if(this.block&&(!block||t-this.blockStart>=rules.block))this.blockReady=t+rules.rest
  this.block=!!block&&t>=this.blockReady&&t-this.dash>.32&&t-this.blockStart<rules.block
  if(t-this.queuedJump<.125&&!this.block&&t-this.jump>.83){
   this.jump=t;this.queuedJump=-10
  }
  let u=clamp((t-this.jump)/.79,0,1)
  this.level=6.4*u*(1-u)
  if(x||z)this.facing=Math.atan2(x,z)
  if(t-this.queuedDash<.115&&!this.block&&t>=this.nextDash){
   this.queuedDash=-10
   this.dash=t;this.nextDash=t+rules.dash
   this.vec=polar(this.facing,17)
  }
  this.evade=t-this.dash<rules.evade
  this.dashing=t-this.dash<.28
  this.moving=!!(x||z||this.dashing)
  let speed=this.block?2.9:6.3
  let vel=this.dashing?this.vec:point(x*speed,z*speed)
  p.x+=dt*vel.x;p.z+=dt*vel.z
  if(this.square){
   let r=this.board?11.8:10.8
   p.x=clamp(p.x,-r,r);p.z=clamp(p.z,-r,r)
  }else if(dist(p)>11.8){
   let f=11.8/dist(p)
   p.x*=f;p.z*=f
  }
  if(!this.board && this.id!=='zikel' && !this.hideBoss && !(this.lift>3) && dist(p,this.boss)<1.55)Object.assign(p,offset(this.boss,polar(angle(p,this.boss),1.55)))
  this.events(dt)
  if(t>=this.length)this.finish()
 }
 events(dt){
  const {t,p,id,side,boss:b,pressure:hard,rules}=this
  const h=this.hazards=[]
  const put=(kind,o,opts)=>h.push({kind,...o,...opts})
  const disk=(o,r,c,f=.22)=>put('disk',o,{r,c,f})
  const cone=(a,w,f,c=danger)=>put('cone',b,{a,w,f,c})
  const band=(a,w,c,inv=false,k=0)=>put('band',point(0,0),{a,w,c,inv,k})
  const friend=(o,c=mint)=>put('ally',o,{c})
  const hit=(why,blockable=false)=>{
   if(this.evade||blockable&&this.block)this.resolve('guard'+(this.evade?this.dash:this.blockStart),'',this.evade?'Kaçış':'Blok')
   else this.finish(why)
  }
  const cue=(msg,until)=>{this.msg=msg;this.until=until}
  const waves=(times,speed=8.5,origin=b)=>{
   for(const start of times){
    const r=(t-start)*speed
    if(r<0||r>27)continue
    put('wave',origin,{r,w:rules.wave})
    const gap=dist(p,origin)-r,key='wave'+start
    if(this.checks.has(key))continue
    if(Math.abs(gap)<rules.wave&&this.level<rules.clearance){
     const age=t-this.jump
     this.resolve(key,age<(hard?.13:.08)?'Geç zıpladın. Halkaya biraz daha erken gir.':age<1.24?'Erken zıpladın. Halka geçmeden yere indin.':'Halka sana yerdeyken ulaştı. Biraz yaklaşınca zıpla.')
    }else if(gap<=-rules.wave){
     const ms=Math.round(1000*(t-this.jump-.395-rules.wave/speed))
     this.jumpMs.push(ms)
     const tag=(ms>=0?'+':'')+ms+' ms'
     this.resolve(key,'',Math.abs(ms)<=95?'Kusursuz atlayış ('+tag+')':'Halka geçildi ('+tag+')')
    }
   }
  }
  const orb=(o,when,isRed=false,assigned=true)=>{
   const key='orb'+when,left=when-t
   if(assigned&&this.checks.has(key))return
   const inside=dist(p,o)<=rules.orb
   const airborne=assigned&&left>0&&inside&&this.level>.42&&orbHeight(left)<=this.level+.4&&(!isRed||this.block)
   if(left>0&&!airborne){
    put('orb',o,{c:isRed?red:blue,left,assigned,r:rules.orb})
    if(!assigned)friend(o)
   }else if(assigned){
    const miss=!inside?'Küre yere düştü. Boş kulenin içinde bekle.':isRed&&!this.block?'Kırmızı küre indiğinde blok açık değildi.':''
    this.caught=!miss
    this.resolve(key,miss,airborne?'Havada yakaladın':isRed?'Blok • kırmızı küre':'Küre yakalandı')
   }
  }
  const tornado=(o,key,radius=1.14)=>{
   put('storm',o,{r:radius,scale:id==='daralma'?.34+.52*clamp((t-(hard?3.86:4.42))/1.48,0,1):1})
   if(dist(p,o)<radius&&this.raid){if(!this.evade)this.resolve(key,'Hortuma yakalandın')}
   else if(dist(p,o)<radius)hit(id==='daralma'?'Hortuma yakalandın. İki okun arasında bekle, hortumlar kuleyi geçince küreye koş.':'Hortuma yakalandın. Dışarı doğru geniş bir yay çiz.')
  }
  const chase=()=>{
   const q=this.tracker
   Object.assign(q,offset(q,polar(angle(p,q),dt*(hard?4.28:3.4))))
   tornado(q)
  }
  cue(this.lesson.goal,this.length)
  if(this.raid){
   const api={put,disk,cone,cue,tornado,waves,orb,band}
   if(this.raidKind===2){
    this.bossHp=Math.max(0,50-(this.t/this.length)*50)
    return runRaid2(this,dt,api)
   }
   if(this.raidKind===3)return runFullRaid(this,dt,api)
   this.bossHp=Math.max(50,100-(this.t/this.length)*50)
   return runRaid(this,dt,api)
  }
  const {delay,gap}=this.plan
  const waveSpeed=hard?10.25:8.5
  const spacing=hard?1.08+gap*.24:1.47
  switch(id){
   case 'halka':{
    const start=hard?.96+delay*.38:1.25
    waves([start,start+spacing],waveSpeed)
    const first=dist(p,b)/waveSpeed+start,second=first+spacing
    if(t<first)cue('İlk halkayı atla',first)
    else if(t<second)cue('İkinci halkayı atla',second)
    else cue('İki halkayı da geçtin',this.length)
    break
   }
   case 'kule':
   case 'kule-halka':{
    const combo=id==='kule-halka',first=hard?2.77+.29*delay:4.4
    const swap=!combo&&t>=first+(hard?.24:.35)
    const at=combo?(hard?3.2+delay*.25:3.8):swap?(hard?first+2.82+gap*.26:8.6):first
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
    cue(this.caught?(combo?'İkinci halkayı atla':'Küre yakalandı'):(this.tank?'Kırmızı küre • Q ile blokla':combo?'Kuleye gir • halkayı atla':at-t<1.25?'Space • havada yakala':positions[free].x>0?'Sağdaki boş kuleye git':'Soldaki boş kuleye git'),this.caught?this.length:at)
    if(combo){
     const launch=at-dist(positions[free],b)/waveSpeed
     waves([launch,launch+(hard?spacing:1.45)],waveSpeed)
    }
    break
   }
   case 'daralma':return shrink(this,{put,disk,cue,orb,tornado})
   case 'goz':{
    const team=[point(-1,3),point(1,3),point(0,4)]
    const lock=hard?1.72+delay*.28:2.7,at=hard?lock+.94+gap*.1:4.5,width=hard?1.31:1.1
    team.forEach(o=>friend(o))
    if(t<lock)this.eye=angle(p,b)
    cone(this.eye,width,t<lock?.22:.5)
    if(t<lock)put('eye',p,{})
    cue(t<lock?'Gözü gruptan uzaklaştır':'Kilitlendi • koniden çık',t<lock?lock:at)
    if(t>=at){
     if(team.some(o=>inCone(o,b,this.eye,width)))this.finish('Nefesi grubun üzerine bıraktın. Kilitten önce yana açıl.')
     else if(inCone(p,b,this.eye,width))hit('Kilitlenen koniden çıkamadın.')
    }
    break
   }
   case 'darbe':{
    const lock=hard?1.48+delay*.34:2,first=hard?lock+.79:3.25,second=hard?first+1.1+gap*.18:4.75
    const r=hard?3.78:3.4
    if(t<lock)this.mark={...p}
    const m=this.mark
    for(const s of [-1,1]){
     const o=point(s*4,2)
     friend(o);disk(o,2.25,purple)
     if(t>=lock&&dist(o,m)<(hard?r+2.25:4.5))this.finish('Alanlar çakıştı. Kilitten önce gruptan uzaklaş.')
    }
    const strike=t>=first&&t<first+.25||t>=second&&t<second+.25
    if(t<second+.25)disk(m,r,purple,strike?.95:t<lock?.18:.42)
    cue(t<lock?'Dağıl • alan seni takip ediyor':t<first+.25?'Kilitlendi • dışarı çık':'İkinci darbeyi bekle',t<lock?lock:t<first+.25?first:second)
    if(strike&&dist(p,m)<r)hit('İki darbe de aynı yere gelir. İkincisi bitene kadar dışarıda kal.',true)
    break
   }
   case 'patlama':{
    const blast=hard?1.85+delay*.25:2.8,end=hard?blast+.52:3.2
    const retreat=hard?end+1.18:5.7,outer=hard?10.25:9.3,inner=hard?5.6:6.5
    this.nova=t>=blast&&t<end
    this.blastEnd=end
    if(t<end){
     if(t<blast)disk(point(0,0),outer*t/blast,danger,.31)
     disk(point(0,0),outer,purple,this.nova?.85:.32)
     cue(this.nova?'Dışarıda kal':'Dış kuşağa çık',this.nova?end:blast)
     if(this.nova&&dist(p)<outer)this.finish('Patlamaya yakalandın. Dış sınıra '+(outer-dist(p)).toFixed(1)+' birim kaldı.')
    }else{
     put('donut',point(0,0),{r:inner,c:purple})
     this.resolve('blast','','Patlamadan çıktın')
     cue('Merkeze dön',retreat)
     if(t>=retreat&&dist(p)>inner)this.finish('Dış kuşak kapandı. Patlamadan sonra merkeze dön.')
    }
    break
   }
   case 'hortum':{
    chase()
    for(const s of [-1,1])friend(point(s,0))
    if(dist(this.tracker)<2.6)this.finish('Hortumu gruba getirdin. Dışarıdan dolaş.')
    const cycle=hard?2.65:3.1,phase=t%cycle,hitAt=cycle-.3
    const angle=hard?(Math.floor(t/cycle)%2)*Math.PI/4:0,w=hard?1.8:1.5
    for(let i=0;i<2;i++){
     const a=angle+i*Math.PI/2
     band(a,w,purple)
     if(phase>hitAt&&Math.abs(p.z*Math.cos(a)-p.x*Math.sin(a))<w)hit('Artının üzerinde kaldın. İki kolun arasına geç.')
    }
    cue('Hortumu dışarı çek • boşluğa geç',Math.min(this.length,t-phase+hitAt))
    break
   }
   case 'firtina':{
    const start=hard?1.14+.29*delay:1.4
    chase();tornado(point(hard?side*(8-t*2.9):7-t*2,hard?2.5:1))
    waves([start,start+(hard?spacing:1.7)],waveSpeed)
    break
   }
   case 'zikel':return zikel(this,{put,cue})
   case 'renk':{
    this.aura=this.color
    const lock=hard?1.56+delay*.27:2.5,start=hard?lock-.25:2.25
    for(const s of [-1,1])for(const z of [0,4,8]){
     const o=point(s*4,z)
     friend(o,s===1?red:blue)
     if(t>lock&&s!==side&&dist(o,p)<3)this.finish('Karşı renge fazla yaklaştın.')
    }
    if(t>lock&&p.x*side<(hard?2.5:1.2))this.finish('Ayrım çizgisini geçtin. Mavi batıda, kırmızı doğuda.')
    if(hard)band(Math.PI/2,2.5,danger)
    cue((side===1?'Kırmızı • doğuya':'Mavi • batıya')+(t>lock?' • halkaları atla':''),t<lock?lock:this.length)
    waves([start,start+(hard?spacing:1.6)],waveSpeed)
    break
   }
   case 'nefes':return breath(this,{put,disk,cue,hit})
   case 'kanat':return pizza(this,{put,cue})
   case 'koruma':{
    this.aura=this.color
    const spaces=[[5,5],[8,-1],[3,-3],[7,-7],[2,9]]
    const [col,row]=spaces[this.safeIndex%spaces.length],radius=hard?1.22:1.55,life=hard?.95:1.5
    const target=point(col*side,row)
    for(const s of [-1,1])for(const [x,z] of spaces){
     const q=point(x*s,z),c=s>0?red:blue
     disk(q,radius,c)
     if(dist(q,target)>.1)friend(q,c)
    }
    if(dist(p,target)<=radius&&this.entered===null)this.entered=t
    cue((side>0?'Kırmızı':'Mavi')+' • '+(t<this.length-life?'yakında bekle':'şimdi gir'),this.length)
    if(this.entered!==null&&Math.min(t,this.length)-this.entered>life)this.finish('Erken girdin. Koruma '+(hard?'0,95':'1,5')+' saniye sürüyor.')
    if(t>=this.length&&dist(p,target)>radius)this.finish('Rengindeki boş alanın içinde değildin.')
    break
   }
   case 'bingo':
   case 'bingo-2':{
    const second=id==='bingo-2',at=hard?(second?3.94:6.52)+.18*gap:second?5:9
    const escape=hard?.69:.95,wall=hard?4.6:5.6
    const cells=[point(-6,-6),point(6,-6),point(6,6),point(-6,6),point(2,-6),point(6,2)]
    const lockTimes=hard?[1.36+.24*delay,second?5.24+.21*gap:3.59]:second?[1.9,6.6]:[1.9,4.6]
    for(const [i,start] of lockTimes.entries()){
     if(t<start-1.91)continue
     if(t>=start&&!this.lock[i])this.lock[i]=tile(p)
     const q=this.lock[i]||tile(p)
     if(t<start+escape){
      if(hard)put('tile',q,{w:2,c:purple,f:this.lock[i]?.58:.22})
      else disk(q,1.96,purple,this.lock[i]?.58:.22)
     }
     else if(!this.tiles[i]){
      if(hard?dist(tile(p),q)<1:dist(p,q)<1.98)this.finish('İşaret sabitlendiğinde kareden çıkmalısın.')
      else if(i&&dist(this.tiles[0],q)<1)this.finish('Aynı kareye iki kez vurdun. Yeni kare seç.')
      this.tiles[i]=q
      this.resolve('tile'+i,'','Kare açıldı')
     }
    }
    if(!second&&t>wall&&t<wall+(hard?1.36:1.7)){
     band(0,1.85,danger)
     if(t>wall+(hard?1.06:1.4)&&Math.abs(p.z)<1.85)hit('Orta şeritte kaldın.')
    }
    if(second)waves(hard?[5.67,5.67+spacing]:[6.9,8.7],hard?8.3:6,point(0,-10))
    const found=this.tiles.length>=2&&(!hard||t>=this.length-3.25)
    const safe=cells.filter(c=>!this.tiles.some(v=>dist(c,v)<1))
    const dest=safe[this.safeIndex%safe.length]
    put('grid',point(0,0),{dest:found?dest:null,tiles:this.tiles})
    const target=point(hard?6*side:-6,2)
    if(t>=(second?lockTimes[0]:wall))orb(target,at)
    if(t>=lockTimes[0]&&t<lockTimes[0]+escape&&!second)cue('İşaret sabit • kareden çık',lockTimes[0]+escape)
    else if(t<lockTimes[0])cue('İlk kareye işaret bırak',lockTimes[0])
    else if(second&&!this.caught)cue('Hemen mavi küreye koş',at)
    else if(t<lockTimes[1])cue('Yeni kareye geç',lockTimes[1])
    else if(this.tiles.length<2)cue('İşaret sabit • kareden çık',lockTimes[1]+escape)
    else if(!this.caught)cue('Mavi küreyi al',at)
    else if(!found)cue(second?'Halkaları atla • kareyi bekle':'Ekibin bulacağı kareyi bekle',this.length-3.25)
    else cue('Parlayan kareye sığın'+(second?' • halkaları atla':''),this.length)
    if(t>=this.length&&(!found||Math.max(Math.abs(dest.x-p.x),Math.abs(dest.z-p.z))>2))this.finish('Süre bittiğinde güvenli karede değildin.')
    break
   }
  }
 }
}
