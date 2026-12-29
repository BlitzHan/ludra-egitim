// Angles start at south. The renderer consumes the same positions as the hit tests.
const pi=Math.PI
const unit=x=>Math.max(0,Math.min(1,x))
const zero={x:0,z:0}
const point=(x,z)=>({x,z})
const polar=(a,r)=>point(Math.sin(a)*r,Math.cos(a)*r)
const distance=(p,q=zero)=>Math.hypot(p.x-q.x,p.z-q.z)
const directions=['Güney','Batı','Doğu','Kuzey']
const step={r:1.45}

export function zikel(s,{put,cue}){
 const i=Math.min(3,Math.floor(s.t/4.1)),base=i*4.1,u=s.t-base
 const {p}=s,a=[0,-pi/4,0,pi/4][i],edge=[0,pi/2,-pi/2,pi][i]
 const normal=p.z*Math.cos(a)-p.x*Math.sin(a)
 const inside=Math.abs(normal)<=1.65
 // On Hard the blast is short, because a circle under each player goes off right after it.
 const clear=u>=1.93,blast=u>=3.46,calm=s.hard&&u>=3.58
 put('rift',zero,{a,clear,blast,calm,u})
 const label=(i+1)+'/4 · '+directions[i]
 if(!clear){
  cue(label+' • şeridin dışında kal',base+1.93)
  if(u>=1.62&&inside)s.finish('Erken girdin. Ortadaki beyaz yıldırım söndükten sonra şeride gir.')
 }else{
  cue(label+(calm?' • daireden çık':blast?' • boşlukta kal':' • çizgilerin arasından gir'),base+(calm?4.02:blast?s.hard?3.58:4.1:3.46))
 }
 // A row of beams crosses the arena from one wall. Only the beam itself burns, nothing stays behind it.
 const front=12-24*unit((u-1.8)/1.68),width=.58,moving=u>=1.8&&u<3.48
 const along=p.z*Math.cos(edge)-p.x*Math.sin(edge)
 const across=p.x*Math.cos(edge)+p.z*Math.sin(edge)
 const offset=[0,.45,-.32,0][i]
 for(let j=-4;j<=4;j++){
  const k=j*2.8+offset
  put('ray',zero,{a:edge,k,w:width,front,u,moving})
  if(moving&&Math.abs(along-front)<=.7&&Math.abs(across-k)<=width){
   s.finish(directions[i]+' lazerine değdin. İki mor çizginin arasına hizalan, lazer geçince şeride gir.')
  }
 }
 if(blast&&!calm&&!inside)s.finish('Mavi patlama seni şeridin dışında yakaladı. İlk yıldırım söner sönmez içeri gir.')
 if(s.hard&&u>=3.1){
  if(s.foot?.i!==i)s.foot={i,x:p.x,z:p.z}
  const snap=u>=4.02
  put('disk',s.foot,{r:step.r,c:'#e087ff',f:snap?.9:.25+.4*unit((u-3.1)/.92)})
  if(snap&&distance(p,s.foot)<step.r)s.finish('Ayağının altındaki daire patladı. Mavi patlama biter bitmez dairenden çık.')
 }
 if(u>=3.96)s.resolve('rift'+i,'','Zikel '+(i+1)+' / 4')
}

export function shrink(s,{put,disk,cue,orb,tornado}){
 const {t,p,side,boss:b}=s
 const landing=unit(t/2.65),jump=unit((t-3.7)/2.4)
 b.z=-3*(1-landing)-2.9*jump;b.x=-side*2.1*jump
 s.lift=Math.sin(landing*pi)*6+Math.sin(jump*pi)*5.8
 const r=17-9.25*unit((t-.85)/2.25)
 put('boundary',zero,{r,final:7.75})
 if(distance(p)>r)s.finish('Mor çember seni yakaladı. Önce içteki kesikli sınırı geç.')
 const dest=point(-side*2.1,-2.9)
 if(t<2.96||t>=3.7&&t<6.4){
  const q=t<3?zero:dest,at=t<3?2.65:6.1
  disk(q,2.64,'#ff734d',t<at?.25:.74)
  if(t>=at&&distance(p,q)<2.64&&!s.evade)s.finish('İniş alanında kaldın. Turuncu dairenin dışında bekle.')
 }
 if(t>=3.1)s.resolve('shrink','','Çemberin içindesin')
 const burst=4.42,fall=9.3
 if(t>=3.7&&t<7.85)for(let i=0;i<8;i++){
  const a=i*pi/4
  if(t<burst)put('spoke',zero,{a})
  else tornado(polar(a,(t-burst)*2.78))
 }
 if(t>=4.7){
  if(t<fall)for(const q of [point(-side*4.35,4.35),point(4.35,-4.35),point(-4.35,-4.35)])orb(q,fall,false,false)
  orb(point(side*4.35,4.35),fall)
  orb(point(0,5.95),fall,true,false)
  if(s.hard)orb(point(0,-5.95),fall,true,false)
 }
 if(t<2.65)cue('Kesikli sınırı geç • merkeze basma',2.65)
 else if(t<burst)cue('İki hortumun arasını seç',burst)
 else if(t<6.95)cue('Hortumlar geçene kadar arada kal',6.95)
 else if(!s.caught)cue('Boş küreye koş • Space ile yakala',fall)
 else cue('Küre sende',9.8)
}

// Angles from the boss: right is positive when you face it. The second pair mirrors the first.
export const fan={gap:[.06,.38],wide:.95}
export const fanSafe=(a,second)=>{
 const v=second?-a:a
 return v>=fan.gap[0]&&v<=fan.gap[1]||v<=-fan.wide
}
export function pizza(s,{put,cue}){
 const {p,boss:b,t}=s
 const second=t>=3.17,sign=second?-1:1,at=second?5.18:2.83,from=second?3.17:0
 const hot=t>=at,power=unit((t-from)/(at-from))
 const angle=Math.atan2(p.x-b.x,p.z-b.z)
 const safe=fanSafe(angle,second)
 const danger=[[-fan.wide,fan.gap[0]],[fan.gap[1],1.75]].map(([l,h])=>sign>0?[l,h]:[-h,-l])
 s.windup=hot?0:power
 s.wing=sign*(hot?-1:power)
 put('pizza',b,{danger,power,hot})
 const left=angle<-.3
 cue(hot?'Kanat darbesi • bekle':second?(left?'2/2 • ortanın solundaki aralığa':'2/2 • hemen en sağa'):(left?'1/2 • en solda kal':'1/2 • ortanın hemen sağındaki aralık'),hot?(second?5.6:3.17):at)
 if(hot){
  s.resolve(second?'wing2':'wing1',safe||s.block?'':second?'İkinci darbe aralığı kapattı. İlk vuruştan sonra en sağa, soldaysan ortanın solundaki aralığa geç.':'İlk darbede mor alandaydın. Ortanın hemen sağındaki ince aralığa gir veya darbe anında Q ile blokla.',safe?'Aralıkta kaldın':'Kanat bloklandı')
  for(let i=-4;i<=4;i++){
   if(fanSafe(i*.34,second))continue
   const d=polar(i*.34,6+(i%2)*1.4)
   put('bolt',point(d.x,b.z+d.z),{age:t-at})
  }
 }
}

export function breath(s,{put,disk,cue,hit}){
 const {p,t,side}=s,dir=side===1?'sağ':'sol'
 const start=1.8,end=4.55,stop=2.4,lock=6.45
 const k=-12+(12+stop)*unit((t-start)/(end-start))
 s.turn=Math.atan2(side*k,10)
 s.windup=unit(t/start)*unit((5-t)/.45)
 if(t<5){
  put('sweep',zero,{side,k,stop,live:t>=start})
  cue(t<start?'Nefes '+(side>0?'soldan':'sağdan')+' geliyor':p.x*side>stop?'Yeşilde kal • nefesi bekle':(side>0?'Sağ':'Sol')+' yarıya geç',t<start?start:5)
  if(t>=start&&p.x*side<=k)s.finish('Nefes sana yetişti. Ortayı geçip '+dir+' yarıdaki yeşil alana koş.')
  return
 }
 s.resolve('sweep','','Nefes bitti')
 if(t<lock||!s.mark)s.mark={...p}
 const strike=t>=7.42&&t<7.68||t>=8.62&&t<8.94
 if(t<8.94)disk(s.mark,3.32,'#de79ff',strike?.92:t<lock?.22:.48)
 cue(t<lock?'Daire seni izliyor':t<7.68?'Kilitlendi • daireden çık':'İkinci darbeye kadar uzak dur',t<lock?lock:t<7.68?7.42:8.62)
 if(strike&&distance(p,s.mark)<3.32)hit('Nefes geçti ama daireye yakalandın. Yerinde sabitlenince çık ve iki vuruşu da bekle.',true)
}
