// The whole fight. Each entry is a drill, cut to the part that the fight uses, in the order of the
// clear videos. The player, the team and the dragon keep their places between the entries.
import {Session} from './sim.js'
import {lessons} from './lessons.js'
import {modes} from './modes.js'
import {Crew} from './crew.js'
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}

const extra=[
 {id:'koni',phase:1,name:'Ön nefes',length:2.9,goal:'Ejderhanın önünden çekil.',drill:'pence'},
 {id:'genis',phase:1,name:'Geniş darbe',length:2.7,goal:'Ejderhadan uzaklaş.',drill:'patlama'},
 {id:'isin',phase:2,name:'Işınlanma halkaları',length:5.8,goal:'Ejderha yer değiştirdi • iki halkayı atla',drill:'firtina'},
 {id:'mola',phase:1,name:'Ara',length:8,goal:'Ejderha sersemledi • toparlan'},
 {id:'mola-2',phase:2,name:'Ara',length:7,goal:'Ejderha sersemledi • toparlan'}
]
const find=id=>lessons.find(l=>l.id===id)||extra.find(l=>l.id===id)
export const drillOf=id=>lessons.find(l=>l.id===(find(id)?.drill||id))
const centre={x:0,z:0}
// [drill, from, to, options]. rim keeps the violet ring closed, wild adds loose tornadoes (not on
// Easy), leap moves the dragon to one of the sides, dry leaves the rings out.
const shrink=[['daralma'],['goz',0,5,{rim:1}],['darbe',0,5.2,{rim:1}],['daralma',3.12,9.8,{rim:1}],['goz',0,5,{rim:1}],['patlama']]
const towers=['kule-halka'],storm=['kule-halka',0,7,{wild:1}],jump=['isin',0,5.8,{leap:1}],tether=['renk',0,4.2,{dry:1}]
const second=[['hortum',0,9.4],['hac'],['halka',0,5,{boss:centre}],['sacilan',3.1,6.1],['kule',0,4.7]]
const short=[...shrink.filter((_,i)=>i!==3&&i!==4),['genis',0,2.5,{boss:centre}]]
const board=[['bingo'],['mola',0,8,{boss:centre}],['cokus']]
// Order, health at the start of a part and its length in seconds, read frame by frame from the clear
// videos. Normal kills the dragon faster, so it meets fewer casts than Hard.
const rows={
 normal:[
  ['faz1','Faz 1',100,39,[['pence',0,5],['koni'],['halka',0,5,{boss:centre}],['pence',5,7.4],['sacilan',0,3],['kule',0,4.7]]],
  ['ara1','Ara faz',81,38,shrink],
  ['faz1b','Faz 1, ikinci tur',70,42,second],
  ['ara2','İkinci ara faz',61,0,short],
  ['bingo1','Bingo I',46,0,board],
  ['faz2','Faz 2',38,45,[['yildirim',0,4.4],['zikel'],towers,jump]],
  ['bag','Renk bağları',31,34,[tether,['firtina'],['kanat'],['yildirim',5.2,9.6]]],
  ['bingo2','Bingo II',23,0,[['bingo-2'],['mola-2']]],
  ['faz4','Faz 2, ikinci tur',17,55,[tether,storm,jump,['zikel']]],
  ['koruma','Renkli sığınak',9,0,[['koruma']]],
  ['son','Son bölüm',8,50,[storm,jump,['firtina'],['nefes',0,5]]]
 ],
 hard:[
  ['faz1','Faz 1',100,53,[['pence',0,5],['koni'],['halka',0,5,{boss:centre}],['pence',5,7.4],['sacilan',0,3],['pence',0,2.4],['koni'],['sacilan',3.1,6.1],['kule',0,4.7]]],
  ['ara1','Ara faz',84,40,shrink],
  ['faz1b','Faz 1, ikinci tur',72,44,second],
  ['ara2','İkinci ara faz',66,0,short],
  ['bingo1','Bingo I',50,0,board],
  ['faz2','Faz 2',45,92,[['yildirim',0,4.4],['el'],['okuma',0,3],['zikel'],towers,jump,['firtina'],['kanat']]],
  ['bag','Renk bağları',31,51,[tether,storm,jump,['firtina']]],
  ['bingo2','Bingo II',24,0,[['bingo-2'],['mola-2']]],
  ['faz4','Faz 2, ikinci tur',19,98,[tether,storm,jump,['zikel'],['firtina'],storm,jump]],
  ['koruma','Renkli sığınak',8,0,[['koruma']]],
  ['son','Son bölüm',7,50,[['nefes',0,5],['kanat'],storm,jump]]
 ]
}
const rest=id=>id==='zikel'?2.1:id.startsWith('bingo')?2.4:id==='kanat'?1.9:1.35
const span=([id,from=0,to=find(id).length])=>to-from+rest(id)
// The pauses between the casts are stretched until a part lasts as long as in the video.
const courses=Object.fromEntries(Object.entries(rows).map(([mode,list])=>[mode,list.map(([id,name,hp,time,steps])=>{
 const need=steps.reduce((n,v)=>n+span(v),0),slack=Math.max(0,time-need)/steps.length
 return {id,name,hp,steps,slack,length:need+slack*steps.length}
})]))
export const course=mode=>courses[mode]||courses.normal
export const starts=mode=>course(mode).filter(s=>['faz1','ara1','bingo1','faz2','bingo2','koruma'].includes(s.id))
export const fightLength=mode=>course(mode).reduce((n,s)=>n+s.length,0)
export const raid={
 id:'baskin',name:'Tam Dövüş',phase:1,length:fightLength('normal'),video:0,
 goal:'Ludra’yı baştan sona yen. Saldırılar kesim videolarındaki sırayla gelir.',
 guide:'Ejderhanın canı düştükçe dövüş ilerler. Önce arena iki kez daralır, sonra ilk Bingo ve zemin çöküşü gelir. İkinci fazda Zikel, renk bağları, ikinci Bingo ve renkli sığınak vardır. Hard’da ejderhanın canı daha çoktur, bu yüzden aynı saldırıları daha fazla görürsün. Ağır vuruşlar canından götürür ve can zamanla dolar. Ölümcül saldırılar yere düşürür. Diriltme hakkın bitince dövüş biter. Aşağıdan istediğin bölümden başlayabilirsin.'
}
function noise(seed){
 let v=seed>>>0
 return ()=>{v=v+0x6D2B79F5|0;let t=Math.imul(v^v>>>15,1|v);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
}
const sides=[Math.PI/2,-Math.PI/2,0,Math.PI]

export class Fight{
 constructor(tank=false,rng=Math.random,plan=null,mode='normal'){
  this.lesson=raid;this.raid=true;this.mode=mode;this.rules=modes[mode];this.asTank=tank
  this.plan={seed:plan?.seed??Math.floor(rng()*1e9),from:plan?.from||'faz1'}
  this.rng=noise(this.plan.seed)
  this.stages=course(mode)
  this.stage=Math.max(0,this.stages.findIndex(s=>s.id===this.plan.from));this.index=-1
  this.clock=0;this.spent=0;this.hp=100;this.revives=this.rules.revives;this.deaths=0
  this.hits=[];this.log=[];this.misses=[];this.jumpMs=[];this.streak=this.best=0
  this.lastHit=-10;this.shield=-1;this.wakes=-1;this.wild=[];this.reason='';this.done=false
  this.p={x:0,z:6}
  this.banner={text:this.stages[this.stage].name,until:2.4}
  this.crew=new Crew(this.p)
  this.advance()
  this.paint()
 }
 // The real fight never tells you what to do, so the display can fall back to the name of the cast.
 get castName(){return this.seg.id==='ara'||this.seg.id.startsWith('mola')?this.seg.msg:this.seg.lesson.name}
 get down(){return this.clock<this.wakes}
 get bossHp(){
  if(this.fallen!==undefined)return 0
  const s=this.stages[this.stage],end=this.stages[this.stage+1]?.hp??0
  return mix(s.hp,end,this.spent/s.length)
 }
 // The next cast is prepared during the pause, so the dragon already walks to where it needs to be.
 advance(){
  const {stages}=this
  let s=stages[this.stage]
  if(++this.index>=s.steps.length){
   if(++this.stage>=stages.length){this.stage--;this.fall();return}
   s=stages[this.stage];this.index=0;this.spent=0
   this.banner={text:s.name+' · %'+s.hp,until:this.clock+2.4}
  }
  const [id,from=0,to,opts={}]=s.steps[this.index],lesson=find(id)
  const n=new Session(lesson,this.asTank,this.rng,this.mode)
  if(opts.boss)n.boss={...opts.boss}
  if(opts.dry)n.dry=true
  if(opts.leap){
   // The dragon appears on one of the four sides.
   const a=sides[Math.floor(this.rng()*4)]
   n.boss={x:Math.sin(a)*10,z:Math.cos(a)*10};n.spin=a-Math.PI
   n.trackers=n.trackers.map(q=>n.spun(q.x,q.z))
  }
  this.home=n.spin?n.spun(0,6):{...n.p}
  if(id==='daralma'&&from)this.home={x:n.side*2,z:5}
  if(id==='cokus')this.home={x:4*n.side,z:4}
  if(id==='nefes')this.home={x:0,z:4}
  if(id==='kule-halka'&&this.asTank)this.home={x:0,z:-6}
  if(from){
   n.immune=1e9;n.t=from;n.events(0)
   n.immune=-1;n.log=[]
  }
  if(n.board)n.boss=n.id==='bingo'?{x:-14.6*n.side,z:0}:{x:0,z:-14.2}
  if(n.board||opts.leap)n.turn=Math.atan2(-n.boss.x,-n.boss.z)
  this.next={seg:n,to:to??lesson.length,opts,name:lesson.name}
  const wait=rest(id)+s.slack
  const pause=new Session({id:'ara',phase:lesson.phase,length:99,goal:'Sıradaki: '+lesson.name},false,()=>.6,this.mode)
  this.swap(pause);pause.until=wait
  this.pause={until:wait,from:{...(this.last||n.boss)},opts:this.opts}
 }
 // Hands the player's body, keys and cooldowns over to another session.
 swap(n){
  const o=this.seg
  n.p=this.p;n.owner=this
  if(o){
   const shift=n.t-o.t
   for(const k of ['jump','dash','nextDash','queuedJump','queuedDash','blockStart','blockReady'])n[k]=o[k]+shift
   for(const k of ['facing','level','block','vec'])n[k]=o[k]
   this.last={...o.boss}
  }
  n.immune=n.t+Math.max(0,this.shield-this.clock)
  this.seg=n;this.read=n.log.length;this.prevMsg=null
 }
 hurt(reason,lethal=false){
  if(this.done||this.clock<this.shield||this.fallen!==undefined)return
  const from=this.seg.id==='ara'?this.lastId||'halka':this.seg.id
  this.hits.push({id:from,name:find(from).name,reason,lethal,at:this.clock})
  this.streak=0;this.lastHit=this.clock
  this.log.push({t:this.clock,label:reason.split('. ')[0].replace(/\.$/,''),error:true})
  this.hp=lethal?0:Math.max(0,this.hp-this.rules.damage)
  let calm=1.2
  if(!this.hp){
   this.hits.at(-1).lethal=true;this.deaths++
   if(!this.revives){this.done=true;this.reason=reason;return}
   this.revives--;this.wakes=this.clock+2.2;calm=4.2
  }
  this.shield=this.clock+calm;this.seg.immune=this.seg.t+calm
 }
 fall(){
  const end=new Session({id:'ara',phase:2,length:99,goal:'Ludra düştü'},false,()=>.6,this.mode)
  this.next=null;this.swap(end);end.boss={...this.last};this.fallen=0;this.wild=[];this.opts={};this.rim=false
  this.banner={text:'Ludra düştü',until:this.clock+4}
 }
 step(dt,input={}){
  if(this.done)return
  this.clock+=dt
  const {seg}=this,was=this.down
  seg.step(dt,was?{}:input)
  if(this.done)return
  if(was&&this.clock+dt>=this.wakes)this.hp=100
  else if(!was&&this.clock-this.lastHit>2)this.hp=Math.min(100,this.hp+dt*this.rules.heal)
  if(this.fallen!==undefined){
   this.fallen+=dt;seg.until=3
   if(this.fallen>3.4){this.done=true;return}
  }else{
   this.spent+=dt
   if(seg.id==='ara')this.travel(seg)
   this.layers(dt)
   for(const e of seg.log.slice(this.read)){this.log.push({...e,t:this.clock});this.best=Math.max(this.best,++this.streak)}
   this.read=seg.log.length
   if(seg===this.seg&&!this.done){
    if(seg.id==='ara'){if(seg.t>=this.pause.until)this.begin()}
    else if(seg.t>=this.ends||seg.done){this.lastId=seg.id;this.advance()}
   }
  }
  this.crew.step(dt,this)
  this.paint()
 }
 travel(seg){
  const {from,until}=this.pause,to=this.next.seg.boss,k=smooth(seg.t/(until*.92)),d=gap(from,to)
  seg.boss.x=mix(from.x,to.x,k);seg.boss.z=mix(from.z,to.z,k)
  seg.lift=d>1.5?Math.sin(k*Math.PI)*Math.min(5,1+d*.45):0
  seg.turn=this.next.seg.turn||0;seg.until=until
 }
 begin(){
  const {seg,to,opts}=this.next
  this.opts=opts;this.ends=to
  this.swap(seg)
 }
 // Ring and loose tornadoes outlive a single cast.
 layers(dt){
  const {p,seg}=this,opts=seg.id==='ara'?this.pause.opts||{}:this.opts||{}
  const ahead=seg.id==='ara'&&this.next.opts.rim
  this.rim=opts.rim&&(seg.id!=='ara'||ahead)||ahead
  if(this.rim&&Math.hypot(p.x,p.z)>7.75)this.hurt('Mor çemberin dışına çıktın. Merkez patlamasına kadar içeride kal.')
  this.wild=[]
  if(this.mode!=='easy'&&seg.id!=='ara'&&opts.wild){
   const many=this.mode==='hard'?3:2
   for(let i=0;i<many;i++){
    const a=seg.t*.5*seg.side+i*Math.PI*2/many+.5,scale=Math.min(1,seg.t/1.2)
    const o={kind:'storm',x:Math.sin(a)*3.3,z:Math.cos(a)*3.3,scale}
    this.wild.push(o)
    if(scale===1&&!seg.evade&&gap(p,o)<1.14)this.hurt('Hortuma yakalandın. Küreler inerken hortumlar dönmeye devam eder.')
   }
  }
 }
 paint(){
  const list=this.seg.hazards.filter(o=>o.kind!=='ally')
  if(this.rim&&this.seg.id!=='daralma')list.unshift({kind:'boundary',x:0,z:0,r:7.75,final:7.75})
  this.hazards=[...list,...this.wild,...this.crew.marks()]
 }
}
// Drawing and the head-up display read the running cast through the fight.
for(const k of ['id','t','boss','level','evade','moving','facing','block','blockStart','blockReady','jump','dash','nextDash','aura','nova','windup','wing','turn','eye','lift','fenced','board','until','msg','side'])
 Object.defineProperty(Fight.prototype,k,{get(){return this.seg[k]}})
export const create=(lesson,tank,rng,plan,mode)=>lesson===raid?new Fight(tank,rng,plan,mode):new Session(lesson,tank,rng,mode)
