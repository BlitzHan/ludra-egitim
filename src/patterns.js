// Angles start at south. The renderer consumes the same positions as the hit tests.
const pi=Math.PI
const unit=x=>Math.max(0,Math.min(1,x))
const zero={x:0,z:0}
const point=(x,z)=>({x,z})
const polar=(a,r)=>point(Math.sin(a)*r,Math.cos(a)*r)
const distance=(p,q=zero)=>Math.hypot(p.x-q.x,p.z-q.z)
const directions=['Güney','Batı','Doğu','Kuzey']

export function zikel(s,{put,cue}){
 // The shader and visible bolts read the same 0..4.1 phase as the collision tests.
 const cycle=s.pressure?3.25:4.1,rate=4.1/cycle
 const i=Math.min(3,Math.floor(s.t/cycle)),base=i*cycle,u=(s.t-base)*rate
 const {p}=s,a=[0,-pi/4,0,pi/4][i],edge=[0,pi/2,-pi/2,pi][i]
 const normal=p.z*Math.cos(a)-p.x*Math.sin(a)
 const inside=Math.abs(normal)<=1.65
 const clear=u>=1.93,blast=u>=3.46
 put('rift',zero,{a,clear,blast,u})
 const label=(i+1)+'/4 · '+directions[i]
 if(!clear){
  cue(label+' • şeridin dışında kal',base+1.93/rate)
  if(u>=1.62&&inside)s.finish('Erken girdin. Ortadaki beyaz yıldırım söndükten sonra şeride gir.')
 }else{
  cue(label+(blast?' • boşlukta kal':' • çizgilerin arasından gir'),base+(blast?4.1:3.46)/rate)
 }
 // A row of emitters on one wall fires across the arena. Each beam leaves a live trail.
 const front=12-24*unit((u-1.8)/1.68),width=s.pressure?.71:.58
 const along=p.z*Math.cos(edge)-p.x*Math.sin(edge)
 const across=p.x*Math.cos(edge)+p.z*Math.sin(edge)
 const offset=[0,.45,-.32,0][i]+(s.pressure?(s.plan.delay-.5)*.34*(i%2?-1:1):0)
 for(let j=-4;j<=4;j++){
  const k=j*2.8+offset
  put('ray',zero,{a:edge,k,w:width,front,u})
  if(u>=1.8&&u<3.94&&along>=front&&Math.abs(across-k)<=width){
   s.finish(directions[i]+' lazerine değdin. İki ince mor çizginin arasına hizalan, sonra boşalan şeride gir.')
  }
 }
 if(blast&&!inside)s.finish('Mavi patlama seni şeridin dışında yakaladı. İlk yıldırım söner sönmez içeri gir.')
 if(u>=3.96)s.resolve('rift'+i,'','Zikel '+(i+1)+' / 4')
}

export function shrink(s,{put,disk,cue,orb,tornado}){
 const {t,p,side,boss:b,pressure:hard}=s
 const land=hard?2.3:2.65,launch=hard?3.1:3.7,touch=hard?5.2:6.1
 const landing=unit(t/land),jump=unit((t-launch)/(touch-launch))
 b.z=-3*(1-landing)-2.9*jump;b.x=-side*2.1*jump
 s.lift=Math.sin(landing*pi)*6+Math.sin(jump*pi)*5.8
 const final=hard?7.05:7.75,closed=hard?2.55:3.1
 const r=12-(12-final)*unit((t-(hard?.68:.85))/(hard?1.87:2.25))
 put('boundary',zero,{r,final})
 if(distance(p)>r)s.finish('Mor çember seni yakaladı. Önce içteki kesikli sınırı geç.')
 const dest=point(-side*2.1,-2.9)
 if(t<land+.31||t>=launch&&t<touch+.3){
  const q=t<launch?zero:dest,at=t<launch?land:touch
  disk(q,2.64,'#ff734d',t<at?.25:.74)
  if(t>=at&&distance(p,q)<2.64&&!s.evade)s.finish('İniş alanında kaldın. Turuncu dairenin dışında bekle.')
 }
 if(t>=closed)s.resolve('shrink','','Çemberin içindesin')
 const burst=hard?3.86:4.42,fall=hard?7.08+s.plan.delay*.28:9.3
 if(t>=launch&&t<(hard?6.55:7.85))for(let i=0;i<8;i++){
  const a=i*pi/4
  if(t<burst)put('spoke',zero,{a})
  else tornado(polar(a,(t-burst)*(hard?3.6:2.78)))
 }
 if(t>=(hard?4.08:4.7)){
  if(t<fall)for(const q of [point(-side*4.35,4.35),point(4.35,-4.35),point(-4.35,-4.35)])orb(q,fall,false,false)
  orb(point(side*4.35,4.35),fall)
 }
 if(t<land)cue('Kesikli sınırı geç • merkeze basma',land)
 else if(t<burst)cue('İki hortumun arasını seç',burst)
 else if(t<(hard?5.91:6.95))cue('Hortumlar geçene kadar arada kal',hard?5.91:6.95)
 else if(!s.caught)cue('Boş küreye koş • Space ile yakala',fall)
 else cue('Küre sende',s.length)
}

export function pizza(s,{put,cue}){
 const {p,boss:b,t,side,pressure:hard}=s
 const first=hard?1.97+s.plan.delay*.28:2.83,flip=hard?first+.28:3.17
 const second=t>=flip,sign=second?-side:side,at=second?(hard?first+1.83:5.18):first
 const a=sign*(hard?.74+s.plan.gap*.16:.82),w=hard?.55:.74,hot=t>=at
 const angle=Math.atan2(p.x-b.x,p.z-b.z)
 const safe=Math.abs(angle-a)<w/2
 const power=unit((t-(second?flip:0))/(at-(second?flip:0)))
 s.windup=hot?0:power
 s.wing=sign*(hot?-1:power)
 put('pizza',b,{a,w,power,hot})
 const direction=sign>0?'sağ':'sol'
 cue(hot?'Kanat darbesi • bekle':(second?'2/2 • hemen ':'1/2 • ')+direction+' dilime gir',hot?(second?s.length:flip):at)
 if(hot){
  const key=second?'wing2':'wing1'
  s.resolve(key,safe||s.block?'':second?'İkinci darbe ters tarafa geldi. İlk vuruştan sonra ejderhanın önünden karşı dilime geç.':'İlk darbede mor alandaydın. Boş dilime gir veya darbe anında Q ile blokla.',safe?'Dilimde kaldın':'Kanat bloklandı')
  for(let i=-4;i<=4;i++){
   if(Math.abs(i*.34-a)<w/2)continue
   const d=polar(i*.34,6+(i%2)*1.4)
   put('bolt',point(d.x,b.z+d.z),{age:t-at})
  }
 }
}

export function breath(s,{put,disk,cue,hit}){
 const {p,t,side}=s,dir=side===1?'sağ':'sol'
 const hard=s.pressure,start=hard?1.15+s.plan.delay*.22:1.8,end=hard?start+2.02:4.55
 const stop=hard?8.25:7.15,fade=hard?end+.32:5,lock=hard?4.66+s.plan.gap*.26:6.45
 const first=hard?lock+.78:7.42,second=hard?lock+1.9:8.62
 const k=-12+(12+stop)*unit((t-start)/(end-start))
 s.turn=Math.atan2(side*k,10)
 s.windup=unit(t/start)*unit((fade-t)/(fade-end))
 if(t<fade){
  put('sweep',zero,{side,k,stop,live:t>=start})
  cue(t<start?'Nefes '+(side>0?'soldan':'sağdan')+' geliyor':p.x*side>stop?'Yeşilde kal • nefesi bekle':(side>0?'Sağ':'Sol')+' kenara koş',t<start?start:fade)
  if(t>=start&&p.x*side<=k)s.finish('Nefes sana yetişti. Okların gösterdiği '+dir+' kenardaki yeşil alana koş.')
  return
 }
 s.resolve('sweep','','Nefes bitti')
 if(t<lock||!s.mark)s.mark={...p}
 const strike=t>=first&&t<first+.26||t>=second&&t<second+.32
 if(t<second+.32)disk(s.mark,3.32,'#de79ff',strike?.92:t<lock?.22:.48)
 cue(t<lock?'Daire seni izliyor':t<first+.26?'Kilitlendi • daireden çık':'İkinci darbeye kadar uzak dur',t<lock?lock:t<first+.26?first:second)
 if(strike&&distance(p,s.mark)<3.32)hit('Nefes geçti ama daireye yakalandın. Yerinde sabitlenince çık ve iki vuruşu da bekle.',true)
}
