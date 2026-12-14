// A compressed practice timeline. All coordinates, actors and movement persist across the casts.
export const raid={
 id:'baskin',name:'Baskın · Faz 1',phase:1,length:60,video:17,
 goal:'Üç canla 60 saniye dayan. Ejderhayı izle, küreni al ve patlamadan çık.',
 pressureGoal:'Üç can, 60 saniye. Pençeyi savuştur, mor daireden çık ve küreni al. Son iki turda dönüş halkasını da atla.',
 pressureGuide:'Pençe kilitlenince mor daire de sabitlenir. Pençeyi bloklasan bile daireden çık. Kuleye yetiş ve iki halkayı da atla. Tanksan kırmızı küreye değmeden hemen önce blokla. Hortum seni kovalarken mor şeritlerin arasına geç. İkinci ve üçüncü turda daire iki kez vurur ve şeritler bir kez yön değiştirir. Nefes kilitlenince yana kaç, ejderha havalanınca dışarı çık. Patlama bitince içeri dön. Son iki turda dönerken merkezden gelen halkayı da atla. R aynı düzeni başlatır. Bu, karar ve zamanlamayı çalıştıran bir prova; oyunun birebir saldırı dizisi değil.',
 guide:'Her 20 saniyede yeni bir saldırı dizisi başlar. Darbeden sonra ejderhanın indiği tarafa dön. Küre düşerken dalgaları atla, hortumlardan uzak dur. Bakış kilitlenince koniden çık. Ejderha havalandığında dışarı koş ve patlamadan sonra içeri dön. Üçüncü hatada tur biter. R ile aynı düzeni tekrar edebilirsin. Bu, ilk fazı çalıştıran hızlandırılmış bir provadır.'
}

export const raid2={
 id:'baskin-2',name:'Baskın · Faz 2',phase:2,length:68,video:224,
 goal:'Duvar arenasında Zikel, küre+halka, renk ayrımı, süpüren nefes, pasta dilimi ve renkli sığınağı 3 canla art arda geç.',
 pressureGoal:'Faz 2 tam akış · 3 can, 68 sn. Zikel → Küre+Halka → Renk Ayrımı → Süpüren Nefes → Pasta Dilimi → Hortum+Halka → Renkli Sığınak.',
 pressureGuide:'Gerçek Ludra Faz 2 akışının kesintisiz provasıdır. Önce 4 duvarlık Zikel çizgilerini (Güney-Batı-Doğu-Kuzey) geç. Ardından duvar ejderhası belirir: küreni alıp çift halkayı atla, rengine göre batı/doğu tarafına geçip halkaları atla, süpüren nefesten yeşil kenara kaçıp çift daireden çık, pasta diliminde iki kanat darbesini geç, hortumlardan kaçarken çift halka atla ve son saniyede renkli sığınağa gir.',
 guide:'Duvar arenasında Faz 2 mekaniklerinin art arda geldiği 68 saniyelik tam provadır. Üç canın vardır. Zikel çizgileri, küre ve çift halka, renk ayrımı, süpüren nefes, pasta dilimi, hortum ve renkli sığınak sırayla gelir.'
}

export const fullRaid={
 id:'tam-baskin',name:'Tam Baskın · %100→0',phase:1,length:108,video:17,
 goal:'4 canla Faz 1 (%100–%50) ve Faz 2 (%50–%0) geçişli tam Ludra provasını tamamla.',
 pressureGoal:'4 can, 108 sn. %100→%50 Faz 1 (2 dalga) ardından %50 duvar geçişi ile tam Faz 2 akışı.',
 pressureGuide:'Haftalık Ludra kesimi öncesi gerçek maç temposu: %100–%50 arasında 2 tam Faz 1 döngüsü (pençe, mor daire, küre+çift halka, hortum+dönen çapraz, göz nefesi, merkez patlaması+dönüş halkası), %50 can eşiğinde kare duvar arenasına geçiş ve kesintisiz Faz 2 (Zikel, küre+halka, renk ayrımı, süpüren nefes, pasta dilimi, hortum+halka, renkli sığınak).',
 guide:'Eternal Ludra savaşının iki fazını tek kesintisiz koşuda birleştirir. İlk 40 saniye Faz 1, ardından otomatik Faz 2 duvar arenasına geçiş yapılır.'
}

export const raidModes=[raid,raid2,fullRaid]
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


const p2Dirs=['Güney','Batı','Doğu','Kuzey']
const p2Spaces=[[5,5],[8,-1],[3,-3],[7,-7],[2,9]]

export function makePlan2(random,pressure=false){
 return {
  lane:random()>.5?1:-1,
  colorSide:random()>.5?1:-1,
  breathSide:random()>.5?1:-1,
  pizzaSide:random()>.5?1:-1,
  stormSide:random()>.5?1:-1,
  shelterSide:random()>.5?1:-1,
  shelterIdx:Math.floor(random()*p2Spaces.length),
  delay:pressure?random()*.45:.15,
  gap:pressure?1.08+random()*.22:1.42
 }
}

export function makeFullPlan(random,pressure=false){
 return {p1:makePlan(random,pressure),p2:makePlan2(random,pressure)}
}

export function runRaid2(s,dt,{put,disk,cue,tornado,waves,orb,band},offset=0){
 const u=s.t-offset,p=s.p,b=s.boss,hard=s.pressure
 const plan=s.plan.p2||s.plan
 const step=(msg,when)=>cue(msg,offset+when)
 const blue='#49caff',red='#ff5366',purple='#e087ff',danger='#ff627a'
 s.hideBoss=false;s.aura=null;s.nova=false;s.lift=0;s.windup=0;s.wing=0;s.turn=0
 b.x=0;b.z=-10
 const waveSpeed=hard?10.1:8.5

 // 0..15s: Zikel 4-wall sequence
 const zCycle=hard?3.55:3.75,zEnd=zCycle*4
 if(u<zEnd){
  s.hideBoss=true
  const i=Math.min(3,Math.floor(u/zCycle)),base=i*zCycle,rate=4.1/zCycle,z=(u-base)*rate
  const a=[0,-Math.PI/4,0,Math.PI/4][i],edge=[0,Math.PI/2,-Math.PI/2,Math.PI][i]
  const normal=p.z*Math.cos(a)-p.x*Math.sin(a),inside=Math.abs(normal)<=1.65
  const clear=z>=1.93,blast=z>=3.46
  put('rift',origin,{a,clear,blast,u:z})
  const label='Zikel '+(i+1)+'/4 · '+p2Dirs[i]
  if(!clear){
   step(label+' • şeridin dışında bekle',base+1.93/rate)
   if(z>=1.62&&inside)s.resolve(offset+'zikel'+i,'Zikel: şeride erken girdin','')
  }else{
   step(label+(blast?' • şeritte kal':' • çizgilerin arasından gir'),base+(blast?4.1:3.46)/rate)
  }
  const front=12-24*Math.max(0,Math.min(1,(z-1.8)/1.68)),width=hard?.68:.56
  const along=p.z*Math.cos(edge)-p.x*Math.sin(edge),across=p.x*Math.cos(edge)+p.z*Math.sin(edge)
  const shift=[0,.45,-.32,0][i]
  for(let j=-4;j<=4;j++){
   const k=j*2.8+shift
   put('ray',origin,{a:edge,k,w:width,front,u:z})
   if(z>=1.8&&z<3.94&&along>=front&&Math.abs(across-k)<=width){
    s.resolve(offset+'zikel'+i,p2Dirs[i]+' Zikel lazerine değdin','')
   }
  }
  if(blast&&!inside)s.resolve(offset+'zikel'+i,'Zikel mavi patlamasında dışarıda kaldın','')
  if(z>=3.96)s.resolve(offset+'zikel'+i,'','Zikel '+(i+1)+' / 4')
  return
 }

 // 15..23.5s: Küre + Çift Halka
 if(u<23.5){
  const atTime=zEnd+(hard?4.2:4.6)
  const positions=[at(0,-6),at(-6,0),at(6,0),at(-7,7),at(7,7)]
  const free=s.tank?0:plan.lane===1?4:3
  positions.forEach((o,idx)=>orb(o,offset+atTime,idx===0,idx===free))
  const launch=atTime-delta(positions[free],b)/waveSpeed
  waves([offset+launch,offset+launch+plan.gap],waveSpeed)
  const caught=s.checks.has('orb'+(offset+atTime))
  if(!caught)step(s.tank?'Kırmızı küre • Q ile blokla • çift halka':'Mavi küreye koş • çift halkayı atla',atTime)
  else step('İkinci halkayı atla',atTime+plan.gap+.4)
  s.windup=Math.max(0,1-Math.min(Math.abs(u-launch),Math.abs(u-launch-plan.gap))/.7)
  return
 }

 // 23.5..32.5s: Renk Ayrımı + Çift Halka
 if(u<32.5){
  const cSide=plan.colorSide,cColor=cSide===1?red:blue
  s.aura=cColor
  const lock=23.5+(hard?2.1:2.6),wStart=lock-.2
  for(const side of [-1,1])for(const zPos of [0,4,8]){
   const o=at(side*4,zPos)
   put('ally',o,{c:side===1?red:blue})
   if(u>lock&&side!==cSide&&delta(o,p)<3)s.resolve(offset+'renk-ally','Karşı renge yaklaştın','')
  }
  if(hard)band(Math.PI/2,2.4,danger)
  if(u>lock&&p.x*cSide<(hard?2.4:1.2))s.resolve(offset+'renk-side','Renk sınırını geçtin (Mavi Batı / Kırmızı Doğu)','')
  else if(u>32.1)s.resolve(offset+'renk-side','','Renk ayrımı tamam')
  waves([offset+wStart,offset+wStart+plan.gap],waveSpeed)
  step((cSide===1?'Kırmızı • doğuya geç':'Mavi • batıya geç')+(u>lock?' • halkaları atla':''),u<lock?lock:32.5)
  return
 }

 // 32.5..42.5s: Süpüren Nefes -> Çift Daire
 if(u<42.5){
  const local=u-32.5,side=plan.breathSide,dir=side===1?'sağ':'sol'
  const start=hard?1.25:1.65,end=start+(hard?2.25:2.6),stop=hard?8.2:7.2,fade=end+.35
  const lock=fade+1.35,first=lock+.82,second=lock+1.95
  const k=-12+(12+stop)*Math.max(0,Math.min(1,(local-start)/(end-start)))
  s.turn=Math.atan2(side*k,10)
  s.windup=Math.max(0,Math.min(1,local/start))*Math.max(0,Math.min(1,(fade-local)/(fade-end)))
  if(local<fade){
   put('sweep',origin,{side,k,stop,live:local>=start})
   step(local<start?'Süpüren nefes • '+dir+' kenara koş':p.x*side>stop?'Yeşil alanda bekle':(side>0?'Sağ':'Sol')+' yeşil kenara koş',local<start?start+32.5:fade+32.5)
   if(local>=start&&p.x*side<=k)s.resolve(offset+'r2sweep','Süpüren nefese yakalandın','')
   return
  }
  s.resolve(offset+'r2sweep','','Süpüren nefes geçildi')
  if(local<lock||!s.r2Mark)s.r2Mark={...p}
  const strike1=local>=first&&local<first+.25,strike2=local>=second&&local<second+.28
  if(local<second+.3)disk(s.r2Mark,3.25,purple,strike1||strike2?.92:local<lock?.22:.48)
  step(local<lock?'Mor daire seni izliyor':local<first+.25?'Kilitlendi • daireden çık':'İkinci vuruşa kadar uzak dur',32.5+(local<lock?lock:local<first+.25?first:second))
  if(strike1&&delta(p,s.r2Mark)<3.25&&!s.block&&!s.evade)s.resolve(offset+'r2mark1','Nefes sonrası ilk daireye yakalandın','')
  else if(local>=first+.26)s.resolve(offset+'r2mark1','','İlk daire geçildi')
  if(strike2&&delta(p,s.r2Mark)<3.25&&!s.block&&!s.evade)s.resolve(offset+'r2mark2','Nefes sonrası ikinci daireye yakalandın','')
  else if(local>=second+.28)s.resolve(offset+'r2mark2','','Çift daire geçildi')
  return
 }

 // 42.5..50.5s: Pasta Dilimi (2 kanat darbesi)
 if(u<50.5){
  const local=u-42.5,side=plan.pizzaSide
  const first=hard?2.35:2.85,flip=first+.35,second=local>=flip
  const sign=second?-side:side,hitAt=second?(hard?first+2.15:5.35):first
  const a=sign*(hard?.78:.82),w=hard?.58:.74,hot=local>=hitAt
  const ang=Math.atan2(p.x-b.x,p.z-b.z),safe=Math.abs(ang-a)<w/2
  const power=Math.max(0,Math.min(1,(local-(second?flip:0))/(hitAt-(second?flip:0))))
  s.windup=hot?0:power;s.wing=sign*(hot?-1:power)
  put('pizza',b,{a,w,power,hot})
  const dir=sign>0?'sağ':'sol'
  step(hot?'Kanat vurdu • hazırlan':(second?'Pasta 2/2 • ':'Pasta 1/2 • ')+dir+' dilime geç',42.5+(hot?(second?8:flip):hitAt))
  if(hot){
   const key=offset+(second?'r2wing2':'r2wing1')
   const ok=safe||s.block||s.evade
   s.resolve(key,ok?'':second?'İkinci pasta dilimine yetişemedin':'İlk pasta diliminde mor alandaydın',safe?'Dilimde kaldın':s.block?'Kanat bloklandı':'Kaçış')
   for(let j=-4;j<=4;j++){
    if(Math.abs(j*.34-a)<w/2)continue
    const d={x:Math.sin(j*.34)*(6+(j%2)*1.4),z:Math.cos(j*.34)*(6+(j%2)*1.4)}
    put('bolt',at(d.x,b.z+d.z),{age:local-hitAt})
   }
  }
  return
 }

 // 50.5..59.5s: Hortum + Çift Halka
 if(u<59.5){
  const local=u-50.5,side=plan.stormSide
  if(!s.r2Storm)s.r2Storm=at(-side*8.5,6)
  const ang=heading(p,s.r2Storm),v=dt*(hard?3.9:3.2)
  s.r2Storm.x+=Math.sin(ang)*v;s.r2Storm.z+=Math.cos(ang)*v
  tornado(s.r2Storm,offset+'r2storm1')
  tornado(at(side*(10-local*2.7),2.2),offset+'r2storm2')
  const wStart=50.5+(hard?1.4:1.7)
  waves([offset+wStart,offset+wStart+plan.gap],waveSpeed)
  step('Hortumlardan kaç • çift halkayı atla',59.5)
  return
 }

 // 59.5..68s: Renkli Sığınak
 const cSide=plan.shelterSide,cColor=cSide===1?red:blue
 s.aura=cColor
 const [col,row]=p2Spaces[plan.shelterIdx%p2Spaces.length]
 const radius=hard?1.25:1.55,life=hard?.95:1.45,target=at(col*cSide,row)
 for(const side of [-1,1])for(const [sx,sz] of p2Spaces){
  const q=at(sx*side,sz),c=side>0?red:blue
  disk(q,radius,c)
  if(delta(q,target)>.1)put('ally',q,{c})
 }
 if(delta(p,target)<=radius&&s.r2Entered===undefined)s.r2Entered=u
 step((cSide>0?'Kırmızı':'Mavi')+' sığınak • '+(u<68-life?'yakında bekle':'şimdi içeri gir!'),68)
 if(s.r2Entered!==undefined&&Math.min(u,68)-s.r2Entered>life){
  s.resolve(offset+'r2shelter','Sığınağa erken girdin, koruma bitti','')
 }
 if(u>=67.9){
  const inside=delta(p,target)<=radius
  s.resolve(offset+'r2shelter',inside?'':'Rengindeki boş sığınakta değildin','Renkli sığınak kurtardı')
 }
}

export function runFullRaid(s,dt,api){
 if(s.t<40){
  s.square=false
  s.bossHp=Math.max(50,100-(s.t/40)*50)
  const origPlan=s.plan
  s.plan=origPlan.p1
  runRaid(s,dt,api)
  s.plan=origPlan
  return
 }
 if(!s.phase2Started){
  s.phase2Started=true
  s.square=true
  s.boss.x=0;s.boss.z=-10
  s.p.x=0;s.p.z=3
  s.resolve('phase2','','FAZ 2 · Duvar Arenası!')
 }
 s.bossHp=Math.max(0,50-((s.t-40)/68)*50)
 runRaid2(s,dt,api,40)
}
