// A compressed practice timeline. All coordinates, actors and movement persist across the casts.
export const raid={
 id:'baskin',name:'Baskın provası',phase:1,length:60,video:17,
 goal:'Üç canla 60 saniye dayan. Ejderhayı izle, küreni al ve patlamadan çık.',
 guide:'Her 20 saniyede yeni bir saldırı dizisi başlar. Darbeden sonra ejderhanın indiği tarafa dön. Küre düşerken dalgaları atla, hortumlardan uzak dur. Bakış kilitlenince koniden çık. Ejderha havalandığında dışarı koş ve patlamadan sonra içeri dön. Üçüncü hatada tur biter. R ile aynı düzeni tekrar edebilirsin. Bu, ilk fazı çalıştıran hızlandırılmış bir provadır.'
}
const at=(x,z)=>({x,z})
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(t,1))
const delta=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const heading=(p,b)=>Math.atan2(p.x-b.x,p.z-b.z)
const origin=at(0,0)

export function makePlan(random){
 const start=random()>.5?1:-1
 return Array.from({length:3},(_,i)=>({
  side:start*(i===1?-1:1),
  lane:random()>.5?1:-1,
  gap:1.27+random()*.43,
  delay:.18+random()*.57,
  reverse:random()>.5?1:-1
 }))
}

export function runRaid(s,dt,{put,disk,cone,cue,tornado,waves,orb,band}){
 const i=Math.min(2,Math.floor(s.t/20)),base=i*20,u=s.t-base,p=s.p,b=s.boss
 const {side,lane,gap,delay,reverse}=s.plan[i]
 const step=(message,when)=>cue(message,base+when)
 const resolve=(key,hit,why,success,defend=false)=>{
  const blocked=hit&&defend&&(s.block||s.evade)
  s.resolve(base+key,hit&&!blocked?why:'',blocked?s.block?'Blok':'Kaçış':success)
 }
 const x=side*4.9,z=-3.8
 const travel=Math.max(0,Math.min(1,(u-3.45)/1.85))
 b.x=mix(i?-x:0,x,travel)
 b.z=mix(i?z:-3,z,travel)
 s.lift=Math.sin(travel*Math.PI)*4
 s.turn=Math.atan2(-b.x,-b.z)
 s.nova=false
 s.windup=0
 if(u<3.45){
  const lock=1.12+delay,strike=lock+.82
  if(u<lock||s.aimLocked===undefined){
   s.aimLocked=heading(p,b)
  }
  s.turn=s.aimLocked
  s.windup=Math.min(1,u/strike)
  const width=i===1?2.3:1.62
  if(u<strike+.21)cone(s.turn,width,u<lock?.19:u<strike?.45:.88)
  if(u>=strike)resolve('cleave',Math.cos(heading(p,b)-s.turn)>Math.cos(width/2),'Ön tarama','Tarama geçildi',true)
  if(u<lock)step('Pençe seni izliyor',lock)
  else if(u<strike)step('Yana kaç veya blokla',strike)
  else step('İniş yerini bul',5.3)
 }
 if(u>=3.12&&u<5.32){
  disk(at(x,z),2.05,'#ff6c53',.28)
  if(u>=3.45)step('İniş alanından çık',5.3)
  if(u>=5.3)resolve('land',delta(p,b)<2.05,'İniş darbesi','İnişten kaçtın',true)
 }
 const target=s.tank?at(x*.55,z+3.3):at(4.7*lane,4.4)
 const fall=8.25+delay, speed=8.1+i*.64
 const launch=fall-delta(target,at(x,z))/speed
 if(u>=4.7&&u<fall){
  const others=[at(-lane*4.7,4.4),at(-side*6.5,-3.6),s.tank?at(4.7*lane,4.4):at(x*.55,z+3.3)]
  others.forEach((q,j)=>{
   put('orb',q,{c:!s.tank&&j===2?'#ff5366':'#49caff',assigned:false,left:fall-u})
   put('ally',q,{c:'#63ffe5'})
  })
 }
 if(u>=4.7&&u<fall+.15){
  const key=base+'tower'
  if(u<fall)orb(target,base+fall,s.tank)
  else if(!s.checks.has(key)){
   const miss=delta(p,target)>1.62
   s.resolve(key,miss?'Küre kaçtı':s.tank&&!s.block?'Küre bloklanmadı':'','Küre yakalandı')
  }
 }
 if(u>=5.32&&u<12.5){
  waves([base+launch,base+launch+gap],speed)
  if(u<fall)step(s.tank?'Zıpla ve kırmızıyı blokla':'Mavi küreye git • halkayı atla',fall)
  else if(u<fall+gap+.32)step('İkinci halkayı atla',fall+gap)
  else step('Hortumdan uzaklaş',12.5)
  s.windup=Math.max(0,1-Math.min(Math.abs(u-launch),Math.abs(u-launch-gap))/.7)
 }
 if(u>=9.45&&u<15.1){
  if(!s.chaser||s.chaser.cycle!==i)s.chaser={...at(-lane*8,1),cycle:i}
  const a=heading(p,s.chaser),v=dt*(3.1+i*.42)
  s.chaser.x+=Math.sin(a)*v;s.chaser.z+=Math.cos(a)*v
  tornado(s.chaser,base+'storm')
  if(i>0)tornado(at(reverse*(10-(u-9.45)*3.8),-1.3),base+'storm2')
 }
 if(u>=10.7&&u<12.5){
  const a=i===0?0:Math.PI/4*reverse
  band(a,1.35,'#e087ff');band(a+Math.PI/2,1.35,'#e087ff')
  step('Hortumu çek • araya geç',12.28)
  if(u>=12.28){
   const dx=p.x*Math.cos(a)+p.z*Math.sin(a),dz=p.z*Math.cos(a)-p.x*Math.sin(a)
   resolve('cross',Math.min(Math.abs(dx),Math.abs(dz))<1.35,'Çapraz darbe','Aradan geçtin',true)
  }
 }
 if(u>=12.5&&u<15.45){
  const lock=13.4+delay,strike=lock+.94
  if(u<lock){s.eye=heading(p,b);put('eye',p,{})}
  s.turn=s.eye
  if(u<strike+.22)cone(s.eye,1.12,u<lock?.2:u<strike?.49:.9)
  if(u<lock)step('Göz sende • kilidi bekle',lock)
  else if(u<strike)step('Koniden çık',strike)
  else {
   resolve('breath',Math.cos(heading(p,b)-s.eye)>Math.cos(.56),'Nefes','Nefesten kaçtın',true)
   step('Havalanmasını bekle',15.45)
  }
 }
 if(u>=12.5&&u<15.45){
  put('donut',origin,{r:8.6,c:'#e087ff'})
  if(u>13.3&&delta(p,origin)>8.6)resolve('rim',true,'Dış kuşağa erken çıktın')
 }
 if(u>=15.45){
  const blast=17.7-i*.11,clear=blast+.68
  s.lift=Math.min(1,(u-15.45)*1.7,Math.max(0,(clear+.64-u)*1.8))*7
  s.nova=u>=blast&&u<clear
  const r=delta(p,origin)
  if(u<clear){
   disk(origin,9.35,s.nova?'#e087ff':'#ff627a',s.nova?.75:.27)
   if(!s.nova)disk(origin,9.35*(u-15.45)/(blast-15.45),'#fc5039',.42)
   step(s.nova?'Dışarıda kal':'Dışarı koş',s.nova?clear:blast)
   if(s.nova&&r<9.35)resolve('blast',true,'Merkez patlaması')
  }else{
   resolve('blast',false,'','Patlamadan çıktın')
   put('donut',origin,{r:6.65,c:'#e087ff'})
   step('İçeri dön',19.88)
   if(u>=19.88)resolve('return',r>6.65,'Geç dönüş','Merkeze döndün')
  }
 }
}
