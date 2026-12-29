// Optional AION 2-style 1-2-3-4 skill rotation trainer to keep hands busy during mechanics.
export const SKILLS=[
 {key:'1',code:'Digit1',name:'Darbe',cd:1.4,dmg:140},
 {key:'2',code:'Digit2',name:'Kombo',cd:3.2,dmg:280},
 {key:'3',code:'Digit3',name:'Patlama',cd:5.6,dmg:460},
 {key:'4',code:'Digit4',name:'Mühür',cd:9.0,dmg:640}
]

const GCD=0.95

export function createRotation(){
 let readyAt=[0,0,0,0]
 let gcdUntil=0
 let casts=0
 let optimal=0
 let damage=0
 let activeTime=0
 let lastCast=-10
 let lastFlash=-1

 function reset(){
  readyAt=[0,0,0,0]
  gcdUntil=0
  casts=0
  optimal=0
  damage=0
  activeTime=0
  lastCast=-10
  lastFlash=-1
 }

 function recommended(t){
  for(let i=SKILLS.length-1;i>=0;i--){
   if(t>=readyAt[i])return i
  }
  return 0
 }

 function cast(index,t){
  if(index<0||index>=SKILLS.length)return null
  if(t<gcdUntil||t<readyAt[index])return null
  const best=recommended(t)
  const sk=SKILLS[index]
  readyAt[index]=t+sk.cd
  gcdUntil=t+GCD
  casts++
  if(index===best)optimal++
  const mult=index===best?1.2:1
  const dealt=Math.round(sk.dmg*mult)
  damage+=dealt
  activeTime+=GCD
  lastCast=t
  lastFlash=index
  return {index,dealt,best:index===best,name:sk.name}
 }

 function snapshot(t){
  const rec=recommended(t)
  const gcdLeft=Math.max(0,gcdUntil-t)
  const uptime=t>.8?Math.min(100,Math.round((activeTime/t)*100)):100
  return {
   skills:SKILLS.map((sk,i)=>({
    ...sk,
    cdLeft:Math.max(0,readyAt[i]-t),
    gcdLeft,
    recommended:i===rec&&gcdLeft<=0&&t>=readyAt[i],
    flashed:i===lastFlash&&t-lastCast<.22
   })),
   casts,optimal,damage,uptime,gcdLeft
  }
 }

 return {reset,cast,snapshot,recommended}
}
