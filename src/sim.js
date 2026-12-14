import {kickFight} from './kick.js'
import {runRaid,makePlan} from './raid.js'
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
 constructor(lesson,tank=false,rng=Math.random,plan=null){
  this.lesson=lesson
  this.id=lesson.id
  this.raid=this.id==='baskin'
  this.tank=tank&&['kule','kule-halka','baskin'].includes(this.id)
  this.checks=new Set()
  this.log=[]
  this.life=this.raid?3:1
  this.streak=this.best=0
  this.lastHit=-10
  this.queuedJump=this.queuedDash=-10
  this.blockStart=-10;this.blockReady=0
  if(this.raid)this.plan=plan||makePlan(rng)
  this.board=this.id.startsWith('bingo')
  this.square=lesson.phase===2||this.board
  this.side=rng()>.5?1:-1
  this.color=this.side===1?red:blue
  this.boss=point(0,this.square?-10:-3)
  this.p=point(0,6)
  if(this.id==='daralma')this.p=point(0,10)
  if(this.id==='acilis')this.boss=point(0,0)
  if(this.id==='hortum')this.p=point(0,8)
  if(this.id==='patlama')this.p=point(0,2)
  if(this.id==='zikel')this.p=point(0,3)
  if(this.board)this.p=point(-2,2)
  this.t=0
  this.jump=this.dash=this.nextDash=-10
  this.facing=Math.PI
  this.level=0
  this.caught=lesson.offset>=17.8
  if(lesson.kick){
   this.plan=plan||{side:this.side}
   this.side=this.plan.side
   this.p=point(0,lesson.offset>17?3:4.8)
   this.boss=point(0,-3.15)
  }
  this.done=false
  this.tracker=point(-6,6)
  this.tiles=[]
  this.lock=[]
  this.safeIndex=Math.floor(rng()*6)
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
  if(this.square){
   let r=this.board?11.8:10.8
   p.x=clamp(p.x,-r,r);p.z=clamp(p.z,-r,r)
  }else if(dist(p)>11.8){
   let f=11.8/dist(p)
   p.x*=f;p.z*=f
  }
  if(!this.board && !(this.lift>3) && dist(p,this.boss)<1.55)Object.assign(p,offset(this.boss,polar(angle(p,this.boss),1.55)))
  this.events(dt)
  if(t>=this.lesson.length)this.finish()
 }
 events(dt){
  const {t,p,id,side,boss:b}=this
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
    put('wave',origin,{r})
    const gap=dist(p,origin)-r,key='wave'+start
    if(this.checks.has(key))continue
    if(Math.abs(gap)<.42&&this.level<.42){
     const age=t-this.jump
     this.resolve(key,age<.08?'Geç zıpladın. Halkaya biraz daha erken gir.':age<1.24?'Erken zıpladın. Halka geçmeden yere indin.':'Halka sana yerdeyken ulaştı. Biraz yaklaşınca zıpla.')
    }else if(gap<=-.42){
     const ms=Math.round(1000*(t-this.jump-.395-.42/speed))
     this.resolve(key,'',Math.abs(ms)<=95?'Kusursuz atlayış':'Halka geçildi')
    }
   }
  }
  const orb=(o,when,isRed=false,assigned=true)=>{
   if(t<when){
    put('orb',o,{c:isRed?red:blue,left:when-t,assigned})
    if(!assigned)friend(o)
   }else if(assigned&&!this.caught){
    if(dist(p,o)>1.62)this.finish('Küre yere düştü. Boş kulenin içinde bekle.')
    else if(isRed&&!this.block)this.finish('Kırmızı küre indiğinde blok açık değildi.')
    else {
     this.caught=true
     this.resolve('orb'+when,'',isRed?'Blok • kırmızı küre':'Küre yakalandı')
    }
   }
  }
  const tornado=(o,key)=>{
   put('storm',o,{})
   if(dist(p,o)<1.14&&this.raid){if(!this.evade)this.resolve(key,'Hortuma yakalandın')}
   else if(dist(p,o)<1.14)hit('Hortuma yakalandın. Dışarı doğru geniş bir yay çiz.')
  }
  const chase=()=>{
   const q=this.tracker
   Object.assign(q,offset(q,polar(angle(p,q),dt*3.4)))
   tornado(q)
  }
  cue(this.lesson.goal,this.lesson.length)
  if(this.lesson.kick)return kickFight(this,{put,disk,cue,cone,orb})
  if(this.raid)return runRaid(this,dt,{put,disk,cone,cue,tornado,waves,orb,band})
  switch(id){
   case 'ekip':{
    const origin=point(0,0),pull=4,lock=6.4,strike=7.85,lift=9.4,blast=11.45,clear=12.35
    const team=[]
    const blend=(a,b,u)=>point(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u)
    const tower=point(5.35*side,2.12)
    const towerSites=[point(0,.8),point(-5.3,-3.8),point(5.3,-3.8),point(-side*5.35,2.12)]
    for(let i=0;i<9;i++){
     const pos=point((i%3-1)*1.35,1.75+Math.floor(i/3)*1.18)
     const out=polar((i-4)*.26,10.82)
     const rally=blend(towerSites[i]||pos,pos,clamp((t-pull)/1.65,0,1))
     const run=clamp((t-lift-.05*(i%4))/1.62,0,1)-clamp((t-clear)/1.78,0,1)
     const q=blend(rally,out,run)
     team.push(q);put('ally',q,{c:mint,number:i+1})
    }
    if(t<lift){
     put('donut',origin,{r:8.25,c:purple})
     if(dist(p)>8.25)this.finish('Dış kuşak henüz açılmadı. Ejderhanın havalanmasını bekle.')
    }
    if(t<pull)for(let i=0;i<4;i++)put('orb',towerSites[i],{c:i?blue:red,left:pull-t,assigned:false})
    orb(tower,pull)
    if(t<pull)cue('1 / 3 · Boş mavi küre',pull)
    else if(t<lift){
     if(t<lock)this.eye=angle(p,b)
     if(t<strike+.24){
      cone(this.eye,.91,t<lock?.23:.52)
      if(t<lock)put('eye',p,{})
      if(t>=strike){
       if(team.some(q=>inCone(q,b,this.eye,.91)))this.finish('Nefes ekibe döndü. Küreyi aldıktan sonra yana açıl.')
       else if(inCone(p,b,this.eye,.91))hit('Nefes sabitlendikten sonra koniden çık.')
      }
     }
     if(t<lock)cue('2 / 3 · Nefesi ekibe çevirme',lock)
     else if(t<strike)cue('Kilitlendi • koniden çık',strike)
     else cue('Havalanmasını bekle',lift)
    }else if(t<clear){
     disk(origin,9.55,t<blast?danger:purple,t<blast?.3:.76)
     if(t<blast)disk(origin,9.55*(t-lift)/(blast-lift),danger,.34)
     cue(t<blast?'3 / 3 · Dışarı koş':'Dışarıda kal',t<blast?blast:clear)
     if(t>=blast&&dist(p)<9.55)this.finish('Merkez patladı. Dış sınıra '+(9.55-dist(p)).toFixed(1).replace('.',',')+' birim daha gitmeliydin. Ejderha yükselince hemen çık.')
    }else{
     put('donut',origin,{r:7.4,c:purple})
     cue('Şimdi ekibe dön',15)
     if(t>=14.95&&dist(p)>7.4)this.finish('Patlama geçti. Mor ışık söner sönmez içeri dön.')
    }
    break
   }
   case 'halka':
    waves([1.25,2.72])
    const contact=dist(p,b)/8.5
    const first=contact+1.25,second=contact+2.72
    if(t<first)cue('İlk halkayı atla',first)
    else if(t<second)cue('İkinci halkayı atla',second)
    else cue('İki halkayı da geçtin',6.2)
    break
   case 'acilis':{
    const i=t<2.3?0:t<4.7?1:2,end=[2.3,4.7,7][i]
    const a=i?Math.PI:0,w=[2.3,3.5,1.9][i]
    cone(a,w,end-t<.3?.76:.3)
    cue(['Kuyruk • yana çık','Pençe • arkaya geç','Nefes • arkada kal'][i],end-.2)
    if(t>=end-.2&&inCone(p,b,a,w))hit('Tarama alanında kaldın. Yan taraftan dolaş.',true)
    break
   }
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
    cue(this.caught?(combo?'İkinci halkayı atla':'Küre yakalandı'):(this.tank?'Kırmızı küre • Q ile blokla':'Boş mavi kuleye gir'),this.caught?this.lesson.length:at)
    if(combo)waves([3.8-dist(positions[this.tank?0:3],b)/8.5,5.25-dist(positions[this.tank?0:3],b)/8.5])
    break
   }
   case 'daralma':
    put('donut',point(0,0),{r:7.7,c:purple})
    if(t>=1.9&&dist(p)>7.7)this.finish('Çemberin dışında kaldın. Ortaya doğru koş.')
    if(t>1.9)for(let i=0;i<6;i++)tornado(polar(i*TAU/6+.51,(t-1.9)*2.5))
    orb(point(5*side,3),6.5)
    cue(t<1.9?'İçeri gir':'Hortumlardan sıyrıl ve küreyi al',t<1.9?1.9:6.5)
    break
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
     cue('Dış kuşağa çık',2.8)
     if(t>=2.8&&dist(p)<9.3)this.finish('Patlamaya yakalandın. Dış sınıra '+(9.3-dist(p)).toFixed(1)+' birim kaldı.')
    }else{
     put('donut',point(0,0),{r:6.5,c:purple})
     this.resolve('blast','','Patlamadan çıktın')
     cue('Merkeze dön',5.7)
     if(t>=5.7&&dist(p)>6.5)this.finish('Dış kuşak kapandı. Patlamadan sonra merkeze dön.')
    }
    break
   case 'hortum':
    chase()
    for(const s of [-1,1])friend(point(s,0))
    if(dist(this.tracker)<2.6)this.finish('Hortumu gruba getirdin. Dışarıdan dolaş.')
    for(let i=0;i<2;i++){
     band(i*Math.PI/2,1.5,purple)
     if(t%3.1>2.8&&Math.abs(i?p.x:p.z)<1.5)hit('Artının üzerinde kaldın. Çapraz boşluğa geç.')
    }
    cue('Hortumu dışarı çek • çapraza geç',Math.min(10,t-t%3.1+2.8))
    break
   case 'firtina':
    chase();tornado(point(7-t*2,1))
    waves([1.4,3.1])
    break
   case 'zikel':{
    const i=Math.min(3,Math.floor(t/4.25)),u=t-i*4.25
    const a=[0,-Math.PI/4,0,Math.PI/4][i]
    const inside=Math.abs(p.z*Math.cos(a)-p.x*Math.sin(a))<=1.65
    const late=u>=2.15
    band(a,1.65,late?mint:purple,late)
    const laser=[p.z,-p.x,p.x,-p.z][i]
    const edge=[0,Math.PI/2,-Math.PI/2,Math.PI][i]
    band(edge,4.4,'#ff8151',false,6.5)
    cue(['Güney','Batı','Doğu','Kuzey'][i]+' • '+(late?'şeride gir':'şeritten çık'),i*4.25+(late?3.99:2))
    if(u>=2&&!late&&inside)hit('İlk ışın hâlâ aktifti. Şeridin boşalmasını bekle.')
    if(u>=3.99&&inside&&laser<2.1)this.resolve('lane'+i,'','Şerit '+(i+1)+' / 4')
    if(u>=3.99&&(!inside||laser>=2.1))this.finish(laser>=2.1?'Turuncu lazer tarafında kaldın. Şeridin diğer ucuna ilerle.':'İlk vuruştan sonra boşalan şeride girmelisin.')
    break
   }
   case 'renk':
    this.aura=this.color
    for(const s of [-1,1])for(const z of [0,4,8]){
     const o=point(s*4,z)
     friend(o,s===1?red:blue)
     if(t>2.5&&s!==side&&dist(o,p)<3)this.finish('Karşı renge fazla yaklaştın.')
    }
    if(t>2.5&&p.x*side<1.2)this.finish('Ayrım çizgisini geçtin. Mavi batıda, kırmızı doğuda.')
    cue((side===1?'Kırmızı • doğuya':'Mavi • batıya')+(t>2.5?' • halkaları atla':''),t<2.5?2.5:8)
    waves([2.25,3.85])
    break
   case 'nefes':{
    const k=clamp((t-2)/2.7,0,1)*17-10.8
    put('sweep',b,{side,k,c:purple})
    this.turn=side*(k/12)
    if(t<4.7)cue(side===1?'Batıdan geliyor • doğuya koş':'Doğudan geliyor • batıya koş',4.7)
    else {
     this.resolve('sweep','','Nefes geçildi')
     if(t<5.35||!this.mark)this.mark={...p}
     const strike=t>=6.34&&t<=6.55||t>=7.42&&t<=7.64
     disk(this.mark,3.35,purple,strike?.92:t<5.35?.23:.43)
     cue(t<5.35?'Dağıl • işareti bırak':t<6.55?'Sabitlendi • kaç':'İkinci vuruşu bekle',t<5.35?5.35:t<6.55?6.34:7.42)
     if(strike&&dist(p,this.mark)<3.35)hit('Nefesten sonra gelen darbeye yakalandın.',true)
    }
    if(t>=2&&p.x*side<=k)this.finish('Süpürme sana yetişti. Karşı kenara kadar koş.')
    break
   }
   case 'kanat':{
    const s=t<3?side:-side, a=s*.62
    cone(a+Math.PI,TAU-1.12,.37)
    cue(s>0?'Sağ dilime geç':'Sol dilime geç',t<3?2.8:5.8)
    if(t%3>=2.8){
     if(!inCone(p,b,a,1.12))hit('Güvenli dilimi kaçırdın. İlk darbeden sonra taraf değiştir.',true)
     else this.resolve(t<3?'wing1':'wing2','','Doğru dilim')
    }
    break
   }
   case 'koruma':{
    this.aura=this.color
    const spaces=[[5,5],[8,-1],[3,-3],[7,-7],[2,9]]
    const [col,row]=spaces[this.safeIndex%spaces.length]
    const target=point(col*side,row)
    for(const s of [-1,1])for(const [x,z] of spaces){
     const q=point(x*s,z),c=s>0?red:blue
     disk(q,1.55,c)
     if(dist(q,target)>.1)friend(q,c)
    }
    if(dist(p,target)<=1.55&&this.entered===null)this.entered=t
    cue((side>0?'Kırmızı':'Mavi')+' • '+(t<6.5?'yakında bekle':'şimdi gir'),8)
    if(this.entered!==null&&t-this.entered>1.5)this.finish('Erken girdin. Koruma 1,5 saniye sürüyor.')
    if(t>=8&&dist(p,target)>1.55)this.finish('Rengindeki boş alanın içinde değildin.')
    break
   }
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
    if(t>=15&&(!found||Math.max(Math.abs(dest.x-p.x),Math.abs(dest.z-p.z))>2))this.finish('Süre bittiğinde güvenli karede değildin.')
    break
   }
  }
 }
}
