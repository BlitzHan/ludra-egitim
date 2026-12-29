// Dodge drills added after comparing the fight with other trainers. One unit is roughly two metres.
const pi=Math.PI
const unit=x=>Math.max(0,Math.min(1,x))
const zero={x:0,z:0}
const point=(x,z)=>({x,z})
const distance=(p,q=zero)=>Math.hypot(p.x-q.x,p.z-q.z)
const bearing=(p,o)=>Math.atan2(p.x-o.x,p.z-o.z)
// Repeatable noise keeps a layout identical when the session is copied or replayed.
const roll=(seed,n)=>{const v=Math.sin(seed*12.9898+n*78.233)*43758.5453;return v-Math.floor(v)}

// The claws sweep the floor in front of the front feet and the tail the floor behind the back feet.
// The feet themselves and the belly stay free, so what you see around the big dragon is what hits.
export const stance={front:3.4,back:3.8}
export function claw(s,{put,cue,hit}){
 const {t,p,boss:b,side}=s
 b.x=b.z=0
 const every=2.5,strike=1.95,reach=8.7
 const i=Math.min(3,Math.floor(t/every)),u=t-i*every,base=i*every
 const tail=i%2===1,a=i<2?0:side*pi/2,aim=tail?a+pi:a,w=tail?2.1:2.75
 s.turn=a
 const out=tail?stance.back:stance.front,from=point(b.x+Math.sin(aim)*out,b.z+Math.cos(aim)*out),far=reach-out
 s.windup=tail?0:unit(u/strike)*unit((strike+.2-u)*6)
 if(u<strike+.24)put('cone',from,{a:aim,w,f:u<strike?.2:.85,c:tail?'#e087ff':'#ff8a4d',r:far})
 cue(tail?'Kuyruk arkayı süpürüyor • yanında kal':'Pençe önü tarıyor • yanına geç',base+(u<strike?strike:every))
 if(u>=strike&&u<strike+.2&&distance(p,from)<=far&&Math.cos(bearing(p,from)-aim)>=Math.cos(w/2)){
  hit(tail?'Kuyruk arka ayakların gerisini süpürdü. Pençeden sonra arkasına geçme, yanında kal.':'Pençe ayaklarının önünü taradı. Ön ayağın hizasına ya da arkasına geç.',true)
 }
}

const puddle=2.3
export function spots(p,seed,wave){
 const list=[{...p}]
 for(let j=0;j<140&&list.length<17;j++){
  const q=point(roll(seed,wave*400+j*2)*22-11,roll(seed,wave*400+j*2+1)*22-11)
  if(list.every(o=>distance(o,q)>4.9))list.push(q)
 }
 return list
}
export function scatter(s,{put,disk,cue,hit}){
 const {t,p}=s,every=3.1,mark=.6,strike=2.55
 const i=Math.min(2,Math.floor(t/every)),u=t-i*every,base=i*every
 s.lift=Math.sin(unit(u/1.1)*pi)*3.4
 if(u<mark){cue('Ejderha zıplıyor • daireleri bekle',base+mark);return}
 if(s.field?.i!==i)s.field={i,r:puddle,list:spots(p,s.seed,i)}
 const hot=u>=strike
 if(u<strike+.26)for(const q of s.field.list){
  disk(q,puddle,'#ff8a4d',hot?.8:.2+.25*unit((u-mark)/(strike-mark)))
  if(hot)put('bolt',q,{age:u-strike})
 }
 cue((i+1)+'/3 • boşluğa geç',base+(hot?every:strike))
 if(hot&&u<strike+.22&&s.field.list.some(q=>distance(p,q)<puddle))hit('Dairelerin hepsi aynı anda iner. İki daire arasındaki boşluğa geç.',true)
}

// Row positions and the crosses inside each row. The second pass is shifted and runs front to back.
const passes=[{base:.9,rows:[-6,0,6],across:[-12,-6,0,6,12]},{base:4.6,rows:[-7,-1,5],across:[-9,-3,3,9]}]
export const arm={long:2.95,half:.95}
export const onCross=(p,q,pad=0)=>{
 const x=Math.abs(p.x-q.x),z=Math.abs(p.z-q.z)
 return x<arm.half+pad&&z<arm.long+pad||z<arm.half+pad&&x<arm.long+pad
}
export function crossRow(pass,i,side){
 const {rows,across}=passes[pass]
 return across.map(k=>pass?point(k,rows[i]):point(rows[i]*side,k))
}
export function crosses(s,{put,cue,hit}){
 const {t,p,side}=s,warn=.8,gap=.75
 const pass=t<4.3?0:1,{base}=passes[pass]
 let next=null
 for(let i=0;i<3;i++){
  const strike=base+warn+i*gap,u=t-strike
  if(u<-warn||u>=.24)continue
  next??=strike
  const row=crossRow(pass,i,side)
  for(const q of row)put('cross',q,{...arm,f:u<0?.2+.35*unit(1+u/warn):.9})
  if(u>=0&&u<.2&&row.some(q=>onCross(p,q)))hit('Haçın kolunda kaldın. Kolların arasındaki köşeye gir, patlayan sıraya geri dönebilirsin.')
 }
 const wave=pass?'Önden arkaya':side>0?'Soldan sağa':'Sağdan sola'
 cue(next?wave+' • kolların arasına gir':'Haçlar '+(pass||t<.9?'geliyor':'yön değiştiriyor'),next&&next>t?next:t<.9?.9:t<4.6?4.6:7.6)
}

export const refuge=6.4
export function collapse(s,{put,disk,cue,waves,hit}){
 const {t,p,boss:b}=s,land=2.35
 b.x=b.z=0
 s.lift=9*(1-unit(t/land))
 put('shelter',zero,{half:refuge,live:t>=land,power:unit(t/land)})
 if(t<land+.25)disk(zero,2.7,'#ff734d',t<land?.26:.75)
 if(t>=land&&Math.max(Math.abs(p.x),Math.abs(p.z))>refuge)s.finish('Karenin dışındaki zemin çöktü. İşaret dolmadan kareye gir ve bir daha çıkma.')
 if(t>=land&&t<land+.2&&distance(p)<2.7)hit('Ejderha merkeze indi. Karenin içinde ama ortadan uzakta bekle.',true)
 waves([land+.45],6.5,zero)
 if(t<land)cue('Kareye gir • merkeze basma',land)
 else {
  const ring=land+.45+distance(p)/6.5
  cue(t<ring?'Kareden çıkmadan halkayı atla':'Yeni arena bu kare',t<ring?ring:5.4)
 }
}

export const palms=[point(-4.6,-9.5),point(4.6,-9.5)]
export function hands(s,{put,disk,cue,waves,hit}){
 const {t,p}=s,starts=[1.1,6.9],delay=.9
 const next=[]
 for(const start of starts){
  waves([start],8.5,palms[0]);waves([start+delay],8.5,palms[1])
  next.push(start+distance(p,palms[0])/8.5,start+delay+distance(p,palms[1])/8.5)
 }
 starts.forEach((start,i)=>{
  for(const [j,at] of [start,start+delay].entries())if(t<at&&t>at-1)disk(palms[j],1.5*unit(1-at+t)+.1,'#e087ff',.4)
 })
 s.windup=Math.max(0,...starts.map(k=>t<k+delay?unit(t-k+1):0))
 const drop=4.1,strike=6.1
 if(t>=drop&&t<strike+.25){
  s.mark??={...p}
  const hot=t>=strike
  for(const q of [s.mark,point(-7,1),point(-3,-5),point(2,8),point(-6,8)])disk(q,2.5,'#ff8a4d',hot?.8:.2+.3*unit((t-drop)/2))
  if(hot&&t<strike+.2&&distance(p,s.mark)<2.5)hit('Yerdeki daire seni takip etmez. Belirdiği anda içinden yürüyüp çık.',true)
  cue('Ayağının altındaki daireden çık',strike)
  return
 }
 const coming=next.filter(v=>v>t).sort((a,b)=>a-b)
 const soon=coming[0]
 if(t<starts[0])cue('Sağ tarafa geç • halkalar orada birlikte gelir',starts[0])
 else if(soon===undefined||soon-t>3)cue('Yeni vuruşa hazırlan • sağda kal',t<drop?drop:t<starts[1]?starts[1]:10.4)
 else cue(coming[1]-soon<.45?'Tek zıplayışla ikisini de geç':'Halkayı atla',soon)
}

const lane=1.05
const onLane=(p,b,a)=>{
 const x=p.x-b.x,z=p.z-b.z
 return x*Math.sin(a)+z*Math.cos(a)>0&&Math.abs(x*Math.cos(a)-z*Math.sin(a))<lane
}
export function lightning(s,{put,cue,hit,friend}){
 const {t,p,boss:b}=s,every=5.2
 const i=Math.min(1,Math.floor(t/every)),u=t-i*every,base=i*every
 const crew=[point(-6.5,-2),point(6.5,0),point(-4,7)]
 crew.forEach(q=>friend(q))
 // The second bolt is aimed again when the first one lands.
 const second=u>=3.12,lock=second?3.12:.9,strike=second?4.1:2.9,key=i*2+(second?1:0)
 s.turn=-.42*unit(u/.5)*unit((4.7-u)*3)
 if(u>=4.4){cue(i?'İki yıldırım da geçti':'Yeni çift geliyor',base+every);return}
 if(s.bolt?.key!==key||u<lock)s.bolt={key,a:bearing(p,b)}
 const hot=u>=strike
 if(u<strike+.22)for(const a of [s.bolt.a,...crew.map(q=>bearing(q,b))])put('lane',b,{a,w:lane,f:u<lock?.12:hot?.85:.38,hot})
 cue(u<lock?'Çizgi seni izliyor':second?'2/2 • bir daha yana çık':'1/2 • yana çık',base+(u<lock?lock:hot?second?every:3.12:strike))
 if(hot&&u<strike+.2&&[s.bolt.a,...crew.map(q=>bearing(q,b))].some(a=>onLane(p,b,a))){
  hit(second?'İkinci yıldırım 1,2 saniye sonra yeni yerine gelir. Çıktıktan sonra durma, bir kez daha yana kaç.':'Yıldırım çizgisinde kaldın. Çizgi sabitlenince yana çık.',true)
 }
}

export function tells(s,{put,cue,hit}){
 const {t,p,side,seed}=s,every=3,strike=1.9
 const i=Math.min(3,Math.floor(t/every)),u=t-i*every,base=i*every
 const order=[side,0,-side,roll(seed,7)>.5?0:side]
 const k=s.tell=order[i]
 const [x0,x1]=k?k>0?[-1,12]:[-12,1]:[-2.2,2.2]
 const live=u>=strike&&u<strike+.5
 s.turn=k*.72*unit(u/.45)*unit((every-u)*4)
 s.windup=unit(u/strike)*unit((2.6-u)*4)
 // The jaw and head come first. The floor only lights up shortly before the beam.
 if(u>=1.15&&u<strike+.5)put('zone',zero,{x0,x1,live,f:.12+.3*unit((u-1.15)/.75),beam:k?k*5:0})
 cue(u<strike?(u<1.15?(i+1)+'/4 • başını izle':k?(k>0?'Sağa':'Sola')+' dönüyor • karşı tarafa geç':'Düz bakıyor • ortadan çık'):'Başını izle',base+(u<strike?strike:every))
 if(live&&p.x>x0&&p.x<x1)hit(k?'Nefes baktığı tarafı süpürdü. Başını çevirdiği anda karşı tarafa geç.':'Düz baktığında nefes ortadan gelir. İki yandan birine çık.')
}

const lots=[[5,5],[8,-1],[3,-3],[7,-7],[2,9]]
export const area={drop:2.3,hit:8.3,last:4,guard:6}
export function ure(s,{put,disk,cue,friend,hit}){
 const {t,p,side,safeIndex}=s,{drop,last,guard}=area,at=area.hit
 s.aura=s.color
 const [col,row]=lots[safeIndex%lots.length],target=s.lot=point(col*side,row)
 const name=side>0?'Kırmızı':'Mavi'
 if(t<drop+.25){
  const hot=t>=drop
  for(const k of [-1,1])for(const [x,z] of lots){
   disk(point(x*k,z),2.1,'#ff8a4d',hot?.8:.2+.3*unit(t/drop))
   if(hot&&t<drop+.2&&distance(p,point(x*k,z))<2.1)hit('Turuncu daireler önce patlar. Renkli daireler çıkana kadar dışarıda bekle.',true)
  }
  cue(name+' sensin • turuncu dairelerin dışında bekle',drop)
  return
 }
 for(const k of [-1,1])for(const [x,z] of lots){
  const q=point(x*k,z),c=k>0?'#ff5366':'#49caff'
  if(t<at+last)disk(q,1.55,c)
  if(distance(q,target)>.1)friend(q,c)
 }
 const open=at+last-guard
 if(s.entered===null&&distance(p,target)<=1.55)s.entered=t
 s.nova=t>=at&&t<at+last
 if(t<open)cue(name+' daireye yakın bekle • erken girme',open)
 else if(t<at)cue(s.entered===null?name+' daireye şimdi gir':'Koruma açık',at)
 else cue('Koruma altındasın',at+last)
 if(s.nova&&s.entered===null)s.finish('Rengindeki boş dairenin içinde değildin. Sayaç 2 saniyenin altına inince gir.')
 if(s.nova&&t>s.entered+guard)s.finish('Erken girdin. Koruma 6 saniye, saldırı 4 saniye sürüyor. Son 2 saniyede gir.')
}

// Hard only. Every ring is on fire, so the shelter is visited one player at a time.
export const blaze=1.45
export function fire(s,dt,{put,friend,cue,dest,visits,busy}){
 const {t,p}=s,homes=[point(10.3,-10.3),point(-10.3,-10.3),point(10.3,10.3)]
 s.fires??=homes.map(q=>({...q}))
 put('flame',p,{r:blaze})
 if(dest&&!s.queue){
  // The two visitors line up on the sides of the shelter that are farthest from your orb.
  s.queue=[[4.3,0],[-4.3,0],[0,4.3],[0,-4.3]].map(([x,z])=>point(dest.x+x,dest.z+z))
   .filter(q=>Math.abs(q.x)<11&&Math.abs(q.z)<11).sort((a,b)=>distance(b,point(-6,2))-distance(a,point(-6,2)))
 }
 let taken=false
 s.fires.forEach((q,i)=>{
  const v=visits[i],inside=dest&&v&&t>=v-.7&&t<v+1
  if(dest&&v&&t<v+1.55)taken=true
  const aim=inside?dest:s.queue&&v?s.queue[i]:homes[i],d=distance(aim,q),go=Math.min(d,dt*6.3)
  if(d>.01){q.x+=(aim.x-q.x)/d*go;q.z+=(aim.z-q.z)/d*go}
  const near=distance(p,q)
  // Teammates step aside, unless you are in the shelter during their turn.
  const crowd=inside&&distance(p,dest)<2*blaze
  if(!crowd&&near<3.1&&near>.01){q.x=p.x+(q.x-p.x)/near*3.1;q.z=p.z+(q.z-p.z)/near*3.1}
  q.x=Math.max(-11.4,Math.min(11.4,q.x));q.z=Math.max(-11.4,Math.min(11.4,q.z))
  put('flame',q,{r:blaze});put('ally',q,{c:'#ffb27a',exact:true})
  if(crowd&&near<2*blaze)s.resolve('fire'+i+Math.floor(t),'Alev halkaları birbirine değdi. Karedeki arkadaşının çıkmasını bekle.')
 })
 if(dest&&Math.max(Math.abs(dest.x-p.x),Math.abs(dest.z-p.z))<=2)s.cover=(s.cover||0)+dt
 s.taken=taken
 if(!dest||busy)return
 if(s.cover>=.5)cue('Koruma sende',15)
 else if(taken)cue('Kare dolu • sıranı bekle',visits.at(-1)+1.55)
 else cue('Sıra sende • parlayan kareye gir',15)
}

// Two short casts that only appear in the full fight.
export function frontal(s,{cone,cue,hit}){
 const {t,p,boss:b,side}=s,strike=1.6,end=2.7
 b.x=b.z=0
 const a=s.turn=side*1.15
 s.windup=unit(t/strike)*unit((end-t)*4)
 if(t<end)cone(a,1.15,t<strike?.2+.2*unit(t/strike):.8)
 cue(t<strike?'Nefes tanka dönük • önünden çekil':'Nefes sürüyor • önüne girme',t<strike?strike:end)
 if(t>=strike&&t<end&&Math.cos(bearing(p,b)-a)>=Math.cos(.575))hit('Nefes tanka dönüktü. Ejderhanın önünden çekil, bitene kadar girme.')
}
export const quake=6.1
export function slam(s,{disk,cue,hit}){
 const {t,p,boss:b}=s,strike=2
 s.windup=unit(t/strike)*unit((strike+.3-t)*5)
 if(t<strike+.24)disk(b,quake,'#ff8a4d',t<strike?.18+.25*unit(t/strike):.8)
 cue(t<strike?'Geniş darbe • ejderhadan uzaklaş':'Darbe geçti',t<strike?strike:2.7)
 if(t>=strike&&t<strike+.2&&distance(p,b)<quake)hit('Geniş darbe ejderhanın çevresini vurdu. Daire dolmadan dışına çık.',true)
}
