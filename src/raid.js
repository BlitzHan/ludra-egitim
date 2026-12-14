// A compressed practice timeline. All coordinates, actors and movement persist across the casts.
export const raid={
 id:'baskin',name:'Baskın Simülasyonu',phase:1,length:60,video:17,
 goal:'Üç canla 60 saniye dayan. Ejderhayı izle, küreni al ve patlamadan çık.',
 pressureGoal:'Üç can, 60 saniye. Pençeyi savuştur, mor daireden çık ve küreni al. Son iki turda dönüş halkasını da atla.',
 pressureGuide:'Pençe kilitlenince mor daire de sabitlenir. Pençeyi bloklasan bile daireden çık. Kuleye yetiş ve iki halkayı da atla. Tanksan kırmızı küreye değmeden hemen önce blokla. Hortum seni kovalarken mor şeritlerin arasına geç. İkinci ve üçüncü turda daire iki kez vurur ve şeritler bir kez yön değiştirir. Nefes kilitlenince yana kaç, ejderha havalanınca dışarı çık. Patlama bitince içeri dön. Son iki turda dönerken merkezden gelen halkayı da atla. R aynı düzeni başlatır. Bu, karar ve zamanlamayı çalıştıran bir prova; oyunun birebir saldırı dizisi değil.',
 guide:'Her 20 saniyede yeni bir saldırı dizisi başlar. Darbeden sonra ejderhanın indiği tarafa dön. Küre düşerken dalgaları atla, hortumlardan uzak dur. Bakış kilitlenince koniden çık. Ejderha havalandığında dışarı koş ve patlamadan sonra içeri dön. Üçüncü hatada tur biter. R ile aynı düzeni tekrar edebilirsin. Bu, ilk fazı çalıştıran hızlandırılmış bir provadır.'
}
const at=(x,z)=>({x,z})
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(t,1))
const delta=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const heading=(p,b)=>Math.atan2(p.x-b.x,p.z-b.z)
const origin=at(0,0)

export function makePlan(random,pressure=false){
 const start=random()>.5?1:-1
 return Array.from({length:3},(_,i)=>({
  side:start*(i===1?-1:1),
  lane:random()>.5?1:-1,
  gap:pressure?1.06+random()*.22:1.27+random()*.43,
  delay:.18+random()*.57,
  reverse:random()>.5?1:-1,
  ...(pressure?{depth:3.4+random()*2.3}:{})
 }))
}

export function runRaid(s,dt,{put,disk,cone,cue,tornado,waves,orb,band}){
 const i=Math.min(2,Math.floor(s.t/20)),base=i*20,u=s.t-base,p=s.p,b=s.boss
 const {side,lane,gap,delay,reverse,depth=4.4}=s.plan[i],pressure=s.pressure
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
 const lock=1.12+delay,strike=lock+(pressure ? .70-i*.05 : .82)
 if(u<3.45){
  if(u<lock||s.aimLocked===undefined){
   s.aimLocked=heading(p,b)
  }
  s.turn=s.aimLocked
  s.windup=Math.min(1,u/strike)
  const width=i===1?2.3:1.62
  if(u<strike+.21)cone(s.turn,width,u<lock?.19:u<strike?.45:.88)
  if(u>=strike)resolve('cleave',Math.cos(heading(p,b)-s.turn)>Math.cos(width/2),'Ön tarama','Tarama geçildi',true)
  if(u<lock)step(pressure?'Pençe ve daire seni izliyor':'Pençe seni izliyor',lock)
  else if(u<strike)step(pressure?'Pençeyi savuştur • daireden çık':'Yana kaç veya blokla',strike)
  else step('İniş yerini bul',5.3)
 }
 if(u>=3.12&&u<5.32){
  disk(at(x,z),2.05,'#ff6c53',.28)
  if(u>=3.45)step('İniş alanından çık',5.3)
  if(u>=5.3)resolve('land',delta(p,b)<2.05,'İniş darbesi','İnişten kaçtın',true)
 }
 // The mark locks with the claw. Guarding the claw buys no immunity to the floor.
 if(pressure&&u<5.3){
  if(u<lock||!s.raidMark)s.raidMark={...p}
  const radius=2.75+i*.15,first=strike+.66,last=first+(i ? .93 : 0)
  if(u<last+.18){
   const second=u>=first+.18,impact=second?last:first
   disk(s.raidMark,radius,'#de79ff',u>=impact?.91:u<lock?.18:.42)
   if(u>=impact)resolve(second?'echo':'mark',delta(p,s.raidMark)<radius,
    second?'İkinci darbeden önce döndün':'Mor dairede kaldın','Daireyi geçtin')
   if(u>=strike&&u<last)step(u>=first?'Daireye henüz dönme':'Mor daireden çık',u>=first?last:first)
  }
 }
 const flank=s.tank?side:lane
 const towerX=pressure?6.9-.42*depth:4.7
 const target=s.tank?at(x*.55,z+3.3):at(towerX*lane,depth)
 const fall=(pressure?7.85-i*.15:8.25)+delay,speed=pressure?9.25+i*.63:8.1+i*.64
 const reveal=pressure?5.15:4.7
 const launch=fall-delta(target,at(x,z))/speed
 if(u>=reveal&&u<fall){
  const others=[at(-lane*towerX,depth),at(-side*6.5,-3.6),s.tank?at(towerX*lane,depth):at(x*.55,z+3.3)]
  others.forEach((q,j)=>{
   put('orb',q,{c:!s.tank&&j===2?'#ff5366':'#49caff',assigned:false,left:fall-u})
   put('ally',q,{c:'#63ffe5'})
  })
 }
 if(u>=reveal&&u<fall+.15)orb(target,base+fall,s.tank)
 if(u>=5.32&&u<12.5){
  waves([base+launch,base+launch+gap],speed)
  if(u<fall&&!s.checks.has('orb'+(base+fall)))step(s.tank?'Zıpla ve kırmızıyı blokla':'Mavi küreye git • halkayı atla',fall)
  else if(pressure&&u<fall&&!s.checks.has('wave'+(base+launch)))step('Küre sende • ilk halkayı atla',fall)
  else if(u<fall+gap+.32)step('İkinci halkayı atla',fall+gap)
  else step('Hortumdan uzaklaş',12.5)
  s.windup=Math.max(0,1-Math.min(Math.abs(u-launch),Math.abs(u-launch-gap))/.7)
 }
 const chaseStart=pressure?8.85:9.45
 if(u>=chaseStart&&u<15.1){
  if(!s.chaser||s.chaser.cycle!==i){
   const spawn=pressure?at(-flank*10.6,0):at(-lane*8,1)
   if(pressure&&delta(p,spawn)<3.6)spawn.x*=-1
   s.chaser={...spawn,cycle:i}
  }
  const a=heading(p,s.chaser),v=dt*(pressure?3.55+i*.37:3.1+i*.42)
  s.chaser.x+=Math.sin(a)*v;s.chaser.z+=Math.cos(a)*v
  tornado(s.chaser,base+'storm')
  if(i>0)tornado(pressure?at(reverse*(12.5-(u-chaseStart)*4.2),-2.65):at(reverse*(10-(u-9.45)*3.8),-1.3),base+'storm2')
 }
 // Opposite 45° rotations form the SAME cross. Alternate cardinal and diagonal gaps instead.
 const twice=pressure&&i>0,shifted=twice&&u>=11.38
 if(u>=(twice?10.02:10.7)&&u<12.5){
  const diagonal=(reverse>0)!==shifted
  const a=pressure?(diagonal?Math.PI/4:0):i===0?0:Math.PI/4*reverse
  const width=pressure?1.68:1.35,impact=twice&&!shifted?11.24:12.28
  band(a,width,'#e087ff');band(a+Math.PI/2,width,'#e087ff')
  step(shifted?'Çapraz döndü • araya geç':'Hortumu çek • araya geç',impact)
  if(u>=impact){
   const dx=p.x*Math.cos(a)+p.z*Math.sin(a),dz=p.z*Math.cos(a)-p.x*Math.sin(a)
   resolve(shifted?'cross2':'cross',Math.min(Math.abs(dx),Math.abs(dz))<width,
    shifted?'Dönen çaprazda kaldın':'Çapraz darbe','Aradan geçtin',true)
  }
 }
 if(u>=12.5&&u<15.45){
  const lock=13.4+delay,strike=lock+(pressure ? .72 : .94)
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
  const blast=pressure?17.38-i*.12:17.7-i*.11,clear=blast+(pressure ? .85 : .68)
  const danger=pressure?9.72:9.35,back=pressure?5.85:6.65
  s.lift=Math.min(1,(u-15.45)*1.7,Math.max(0,(clear+.64-u)*1.8))*7
  s.nova=u>=blast&&u<clear
  const r=delta(p,origin)
  if(u<clear){
   disk(origin,danger,s.nova?'#e087ff':'#ff627a',s.nova?.75:.27)
   if(!s.nova)disk(origin,danger*(u-15.45)/(blast-15.45),'#fc5039',.42)
   const hold=pressure&&i>0?'Dışarıda kal • halka gelecek':'Dışarıda kal'
   step(s.nova?hold:'Dışarı koş',s.nova?clear:blast)
   if(s.nova&&r<danger)resolve('blast',true,'Merkez patlaması')
  }else{
   resolve('blast',false,'','Patlamadan çıktın')
   put('donut',origin,{r:back,c:'#e087ff'})
   const returnAt=pressure?19.58:19.88,returnWave=base+clear
   if(pressure&&i>0)waves([returnWave],10.6,origin)
   const incoming=pressure&&i>0&&!s.checks.has('wave'+returnWave)
   if(incoming)step('İçeri koş • halkayı atla',clear+r/10.6)
   else step('İçeri dön',returnAt)
   if(u>=returnAt)resolve('return',r>back,'Geç dönüş','Merkeze döndün')
  }
 }
}
