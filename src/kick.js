import {rehearsal} from './lessons.js'

// Seconds relative to the sequence around 03:39:36. Practice windows, not server data.
export const drills=[
 {id:'kick',label:'Tam akış',offset:0,end:29,stamp:'03:39:36',goal:'Yıldırımlardan sıyrıl, küreni al ve ejderha yükselince arkadan çık.'},
 {id:'kick-kacis',label:'Perfect dodge',offset:2.7,end:8.3,stamp:'03:39:39',goal:'Mor sınıra kadar kaçış payı bırak. Dairen sabitlenince boşluğa doğru Shift ile kaç.'},
 {id:'kick-kure',label:'Küre ve göz',offset:8,end:19,stamp:'03:39:44',goal:'İnişten kaç, boş mavi küreyi al ve nefesi ekibin dışına yönlendir.'},
 {id:'kick-cikis',label:'Arkadan çıkış',offset:17.8,end:29,stamp:'03:39:54',goal:'Mor sınır kalkınca kırmızının dışına çık. Işık söndüğünde ekibe dön.'}
].map(d=>({...d,kick:true,phase:1,name:'Kick provası',source:rehearsal.source,length:d.end-d.offset,
 guide:'Yayındaki 03:34 ve 03:39 denemelerinden uyarlama. Turuncu alanlar takip ederken dağıl. Altındaki halka sarıdan mora dönünce dışarı doğru atıl. Ekip arkadaşlarının alanları da vurur. Küreyi alıp bakışı yana çevir, kilitlenince koniden çık. Son olarak ejderha havalanıp mor sınır açılınca arka kenara koş. Merkezdeki ışık tamamen sönmeden dönme. Alt bölümleri ayrı çalışabilirsin. R aynı tarafı tekrarlar. Süreler ve hasar alanları yaklaşık.'}))

const q=(x,z)=>({x,z})
const origin=q(0,0)
const dist=(a,b=origin)=>Math.hypot(a.x-b.x,a.z-b.z)
const unit=v=>Math.max(0,Math.min(1,v))
const lerp=(p,a,k)=>q(p.x+(a.x-p.x)*unit(k),p.z+(a.z-p.z)*unit(k))
const angle=(p,b)=>Math.atan2(p.x-b.x,p.z-b.z)
const spots=[[-6,-2.6],[-4.5,1],[-5.6,4.2],[-2,2],[0,.5],[2.3,2.6],[5.8,3.8],[4,0],[5.6,-3]]
export function kickFight(s,{put,disk,cue,cone,orb}){
 const {side,p,boss:b}=s
 const t=s.t+s.lesson.offset
 const call=(label,end)=>cue(label,end-s.lesson.offset)
 const lock=5.69,strike=6.57,open=20.95,blast=23.34,clear=26.64
 const tower=q(side*6,3.9)
 const team=[]
 b.x=-side*2*unit((t-8.15)/2)
 b.z=-3.15
 s.turn=0;s.windup=0;s.lift=0;s.nova=false
 for(let i=0;i<9;i++){
  const home=q((i%3-1)*1.37,1.42+Math.floor(i/3)*1.26)
  const away=q(...spots[i])
  const near=q(-side*1.86+home.x,home.z)
  let pos=lerp(home,away,(t-3.6-i*.037)/1.53)
  pos=lerp(pos,home,(t-5.82)/.85)
  pos=lerp(pos,near,(t-9)/3)
  if(i===0)pos=lerp(pos,q(-side*6,3.9),Math.min((t-9)/3,(16.9-t)/2))
  const a=(i-4)*.217,edge=q(Math.sin(a)*10.6,Math.cos(a)*10.6)
  pos=lerp(pos,edge,(t-open-.04*i)/1.92)
  pos=lerp(pos,near,(t-clear)/2.13)
  team.push(pos);put('ally',pos,{number:i+1,c:'#5eead3'})
 }
 if(t<open){
  put('donut',origin,{r:8.52,c:'#c756ff'})
  if(dist(p)>8.52)s.finish('Mor sınır hâlâ kapalıydı. Dışarı çıkmak için ejderhanın yükselmesini bekle.')
 }
 if(t<8){
  if(t<4.88)call('Dağıl • kendi boşluğunu bul',4.88)
  else if(t<lock)call('Dairen seni izliyor',lock)
  else if(t<strike)call('Şimdi boşluğa kaç',strike)
  else call('Yıldırımlar bitene kadar uzak dur',7.42)
  if(t>=4.82&&t<=7.55){
   s.windup=unit((t-4.82)/1.73)
   if(!s.mark||t<lock)s.mark={...p}
   const centers=[s.mark,...spots.map(a=>q(...a))]
   const fired=t>=strike
   centers.forEach((point,i)=>{
    const r=i===0?2.04:1.84
    disk(point,r,t<lock?'#ffad39':'#db78ff',fired?.54:i===0?.44:.23)
    if(!i)put('outline',point,{r})
    if(fired){
     put('bolt',point,{age:t-strike})
     if(t<strike+.22&&dist(p,point)<r&&!s.evade){
      const who=i?' '+i+'. oyuncunun alanına girdin.':' Kendi alanından çıkamadın.'
      const timing=s.dash<0?'Dairen sabitlenince Shift kullan.':s.dash+s.lesson.offset<lock?'İşaret sabitlenmeden kaçtın.':'Kaçış yönünde boşluk bırak.'
      s.finish('Yıldırım!'+who+' '+timing)
     }
    }
   })
   if(t>=strike+.22)s.resolve('dodge','',s.dash+s.lesson.offset>strike-.34&&s.dash+s.lesson.offset<=strike?'Perfect dodge':'Yıldırımlar geçildi')
  }
 }else if(t<19){
  s.lift=Math.sin(Math.PI*unit((t-8.15)/2.92))*4.1
  if(t<11.45){
   disk(b,3.04,t<11?'#ff7359':'#cd6aff',t<11?.28:.76)
   if(t>=11&&dist(p,b)<3.04&&!s.evade)s.finish('İnişte ejderhanın altında kaldın. Yan taraftaki küreye açıl.')
  }
  if(t>=9.56&&s.lesson.offset<17.8){
   if(t<13.8)put('orb',q(-side*6,3.9),{assigned:false,left:13.8-t,c:'#49caff'})
   orb(tower,13.8-s.lesson.offset)
  }
  if(t<9.56)call('İniş alanından çık',11)
  else if(t<13.8)call('Boş mavi küreyi al',13.8)
  else if(t<17.5){
   if(t<15.85){s.eye=angle(p,b);put('eye',p,{})}
   s.turn=s.eye
   cone(s.eye,.87,t<15.85?.23:t<16.91?.47:.85)
   if(t<15.85)call('Göz sende • gruptan uzak tut',15.85)
   else call('Koni kilitlendi • çık',16.91)
   if(t>=16.91&&t<17.23){
    const inside=o=>Math.cos(angle(o,b)-s.eye)>Math.cos(.435)
    if(team.some(inside))s.finish('Nefes takımın üstüne geldi. Küre tarafında biraz daha bekle.')
    else if(inside(p)&&!s.evade)s.finish('Nefesi doğru yöne bıraktın ama koniden çıkamadın.')
   }
  }else {
   if(s.lesson.offset<17.8)s.resolve('breath','','Nefes geçildi')
   call('Arka kenara hazırlan',open)
  }
 }else{
  s.lift=7*unit((t-open)*1.05)*unit((27.28-t)*1.55)
  s.nova=t>=blast&&t<clear
  if(t<open)call('Mor sınırın kalkmasını bekle',open)
  else if(t<clear){
   call(s.nova?'Dönme • ışığın sönmesini bekle':'Arkadan çık • dış kuşağa koş',s.nova?clear:blast)
   disk(origin,9.55,s.nova?'#c653ff':'#ff5336',s.nova?.72:.28)
   if(!s.nova)disk(origin,9.55*unit((t-open)/2.17),'#ff4628',.41)
   if(s.nova){
    if(dist(p)<9.55)s.finish(s.reached?'Erken döndün. Merkezdeki ışığın sönmesine '+(clear-t).toFixed(1)+' sn kalmıştı.':'Patladığında kırmızı alanın içindeydin. Mor kenar açılır açılmaz dışarı koş.')
    else s.reached=true
   }
  }else{
   s.resolve('out','','Patlamadan çıktın')
   call('Işık söndü • ekibe dön',29)
   if(t>=28.98&&dist(p)>7.1)s.finish('Patlamayı geçtin ama gruba dönmedin. Işık söndüğünde içeri koş.')
  }
 }
}
