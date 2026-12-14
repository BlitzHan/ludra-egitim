import * as T from 'three'
import {batch,texture} from './art'

const V=(...p)=>new T.Vector3(...p), tau=2*Math.PI
const iron='#292635',bronze='#a37245',gold='#efd295',bone='#e8ccb0',scale='#403553',edge='#837790',amethyst='!#ac67ff',white='!#fff6d7',leather='#191521',blue='!#8cfeff'
const paints=new Map(),ball=new T.SphereGeometry(1,20,12)
const hide=texture(256,256,(c,n)=>{
 c.fillStyle='#989898';c.fillRect(0,0,n,n)
 for(let j=0;j<=32;j++)for(let i=-1;i<=32;i++){
  c.fillStyle='hsl(0,0%,'+(30+Math.random()*45)+'%)'
  c.beginPath();c.ellipse(8*i+j%2*4,j*8,4.3,5,0,0,tau);c.fill()
 }
})
hide.wrapS=hide.wrapT=T.RepeatWrapping
function mesh(g,geo,c){
 if(!paints.has(c)){
  const metal=[bronze,edge,gold].includes(c)
  const mat=c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({
   color:c,roughness:metal?.32:.56,metalness:metal?.69:.22,
   bumpMap:[scale,iron].includes(c)?hide:null,bumpScale:.035,side:T.DoubleSide
  })
  paints.set(c,mat)
 }
 const m=new T.Mesh(geo,paints.get(c));g.add(m);return m
}
function oval(g,c,p,w,h,d,rx=0,rz=0){
 const m=mesh(g,ball,c)
 m.position.set(...p);m.scale.set(w,h,d);m.rotation.set(rx,0,rz);return m
}
// Sweep an elliptical section along the spine. Parallel transport keeps the ribs from twisting.
function limb(g,c,points,aspect=1,n=9,steps=points.length*2){
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
 const xyz=[],uv=[],idx=[]
 let normal=V(1,0,0)
 for(let i=0;i<=steps;i++){
  let t=i/steps,f=t*(points.length-1),j=Math.min(points.length-2,Math.floor(f))
  const r=Math.max(.001,T.MathUtils.lerp(points[j][3],points[j+1][3],f-j))
  const p=path.getPoint(t),a=path.getTangent(t)
  if(Math.abs(a.dot(normal))>.999)normal=V(0,1,0)
  normal.addScaledVector(a,-a.dot(normal)).normalize()
  const b=V().crossVectors(a,normal)
  for(let k=0;k<=n;k++){
   let u=k/n,q=p.clone().addScaledVector(normal,r*Math.cos(u*tau)).addScaledVector(b,r*aspect*Math.sin(u*tau))
   xyz.push(q.x,q.y,q.z);uv.push(u,t)
   if(i&&k){
    let l=i*(n+1)+k
    idx.push(l-n-2,l-n-1,l,l-n-2,l,l-1)
   }
  }
 }
 return mesh(g,surface(xyz,uv,idx),c)
}
function surface(pos,uv,idx){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals();return geo
}
function thorn(g,c,a,b,r,bend=.05){
 let m=a.map((v,i)=>v*.47+b[i]*.53)
 m[1]+=bend
 return limb(g,c,[[...a,r*.52],[...a.map((v,i)=>v*.82+b[i]*.18),r],[...m,r*.57],[...b,0]],.82,7,5)
}
function wing(){
 const g=new T.Group()
 const elbow=[2.2,3.8,-.45],wrist=[4.85,5.8,-.52]
 const tips=[[10.5,3.45,-1.4],[8.65,1.05,-2.1],[6.55,.54,-2.95],[4.38,.6,-3.35],[2.3,.87,-3.8],[.88,1.2,-3.15]]
 const fingers=tips.map((p,i)=>{
  const pts=[wrist,[(wrist[0]+p[0])*.5+.46,(wrist[1]+p[1])*.5+.56,(wrist[2]+p[2])*.5+.25],p]
  const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
  limb(g,iron,pts.map((q,j)=>[...q,[.23,.15,0][j]]))
  limb(g,i===0?gold:edge,pts.map(([x,y,z],j)=>[x,y+.045,z+[.19,.12,0][j],[.065,.035,0][j]]),1,5)
  return curve
 })
 for(let i=0;i<fingers.length-1;i++){
  const pos=[],uv=[],idx=[]
  const at=(u,t)=>{
   let w=Math.sin(u*Math.PI)
   const q=fingers[i].getPoint(t).lerp(fingers[i+1].getPoint(t),u)
   q.y+=w*(.69+.07*i)*t**5
   q.z-=w*.38*t+.038*Math.sin(u*19)*t
   return q
  }
  for(let j=0;j<=16;j++)for(let k=0;k<=12;k++){
   let u=k/12,t=j/16
   pos.push(...at(u,t).toArray());uv.push(u,t)
   let l=j*13+k
   if(j&&k)idx.push(l-14,l-13,l,l-14,l,l-1)
  }
  mesh(g,surface(pos,uv,idx),'#37203c')
  for(let k=1;k<=5;k++){
   const pts=[]
   for(let j=0;j<=11;j++){
    let t=.13+j*.073, q=at(k/6+.035*Math.sin(j*7+k),t)
    pts.push([q.x,q.y,q.z+.015,j===11?0:.014*(1.15-t)])
   }
   limb(g,k===3?amethyst:'#874687',pts,1,3,11)
  }
  limb(g,bronze,Array.from({length:12},(_,j)=>[...at(j/11,1).toArray(),.039]),1,5,11)
 }
 limb(g,iron,[[.5,2.3,0,.5],[...elbow,.39],[3.14,5.05,-.67,.26],[...wrist,.29],[6.86,5.79,-.68,.14],[9,4.75,-1,0]])
 limb(g,bronze,[[.86,2.66,.36,.16],[2.2,3.86,-.12,.14],[3.14,5.14,-.39,.1],[4.85,5.83,-.26,.09],[7.4,5.58,-.72,0]])
 for(let i=0;i<6;i++){
  const t=i/6,x=2.12+2.66*t,y=3.79+2.24*Math.sin(t*1.75)
  thorn(g,i%2?edge:bronze,[x,y,-.51],[x-.16,y+.75-t*.32,-.87],.16)
 }
 thorn(g,bone,wrist,[5.48,6.81,-.22],.2,-.19)
 thorn(g,gold,wrist,[6.5,6.35,-.4],.15,-.09)
 return batch(g)
}
export function wyrm(){
 const g=new T.Group(),trunk=new T.Group(),neck=new T.Group(),jaw=new T.Group(),tail=new T.Group()
 const wings=[wing()];wings.push(wings[0].clone());wings[1].scale.x=-1
 limb(trunk,scale,[[0,1.5,-3.2,.42],[0,1.65,-2.2,1.08],[0,1.95,-.8,1.28],[0,2.25,.2,1.48],[0,2.62,1,.94],[0,2.9,1.65,.8]],.91,20)
 limb(tail,iron,[[0,0,0,.7],[0,-.27,-1.3,.48],[1.6,-.8,-3.1,.32],[4,-1.15,-3.9,.16],[5.6,-.75,-3.2,0]])
 for(let j=0;j<12;j++){
  const t=j/11,z=1.3-4*t,y=3.52-1.45*t*t
  thorn(trunk,j%3?iron:bronze,[0,y-.3,z],[0,y+.77-t*.35,z-.65],.32-t*.18)
  for(let s of [-1,1])oval(trunk,j%3?scale:edge,[s*(.74-.36*t),y-.46,z],.52,.25,.51,-.57,s*-.45)
 }
 for(const s of [-1,1]){
  for(let f=0;f<=1;f++){
   const z=f?1:-2.35,x=s*(f?2.13:1.67)
   limb(trunk,iron,[[s*.76,2.41,z-.75,.66],[x*.89,1.88,z-.27,.58],[x*1.06,1.37,z-.82,.46],[x,.53,z+.45,.32],[x,.27,z+.87,.44]],1.04,14)
   oval(trunk,scale,[x,.29,z+.9],.59,.31,.67)
   for(let j=0;j<4;j++){
    const k=j-1.5
    oval(trunk,iron,[x+k*.27,.23,z+1.27],.175,.213,.37,.25)
    thorn(trunk,bone,[x+k*.27,.29,z+1.41],[x+k*.39,.03,z+2.03-Math.abs(k)*.14],.125,.06)
   }
   for(let j=0;j<3;j++){
    const q=[x*(1.055-.02*j),1.42-.29*j,z-.53+.38*j]
    oval(trunk,j===1?bronze:edge,q,.49-.05*j,.29,.52,.48)
    thorn(trunk,iron,q,[q[0]+s*.56,q[1]+.54,q[2]-.1],.19)
   }
  }
  for(let j=0;j<5;j++){
   const a=j*.27
   thorn(trunk,j===2?bronze:iron,[s*.85,2.76-a,.43],[s*(2.3+.25*j),3.93-1.13*a,-.67],.43)
   thorn(trunk,j%2?edge:gold,[s*1.08,2.74-a,.79],[s*(2.26+.25*j),3.87-1.13*a,-.5],.117)
  }
 }
 // A broad muzzle, separate lower jaw and interlocking rows of teeth.
 limb(neck,iron,[[0,-.54,-1.03,.79],[0,-.02,-.41,.87],[0,.21,.31,.83],[0,.06,.86,.59],[0,-.08,1.67,.5],[0,-.18,2,.19]],.75,18)
 limb(jaw,bronze,[[0,-.44,.27,.62],[0,-.56,.92,.55],[0,-.66,1.67,.44],[0,-.6,1.99,.08]],.38,14)
 oval(jaw,'#9f287b',[0,-.43,1.16],.48,.12,.76,.12)
 for(const s of [-1,1]){
  limb(neck,bronze,[[s*.48,.5,.1,.315],[s*.91,.99,-.25,.239],[s*1.23,1.49,-.92,.14],[s*1.36,2.06,-1.01,0]])
  for(let j=0;j<4;j++){
   thorn(neck,j%2?edge:iron,[s*.46,.41-.21*j,.78],[s*(1.3+.16*j),1.08-.42*j,-.36],.24)
   thorn(neck,j%2?bronze:edge,[s*.47,.45-.21*j,.87],[s*(1.23+.16*j),1.08-.42*j,-.26],.115)
  }
  oval(neck,'!#fe6aff',[s*.52,.225,.984],.264,.082,.135,.15,s*.43)
  oval(neck,white,[s*.48,.238,1.087],.132,.046,.067,.12,s*.43)
  thorn(neck,bronze,[s*.15,.32,1.19],[s*1.1,.83,.21],.164)
  oval(neck,leather,[s*.23,.09,1.857],.114,.107,.143)
  for(let j=0;j<6;j++){
   const x=s*(.5-.023*j),z=.91+j*.17
   thorn(neck,bone,[x,-.2,z],[x*.86,j===3?-.76:-.52,z+.09],j===3?.085:.062,0)
   thorn(jaw,bone,[x,-.59,z+.09],[x,-.4,z+.1],.049,0)
  }
 }
 for(let j=0;j<5;j++)thorn(neck,j%2?edge:bronze,[0,.29-j*.066,.51+j*.25],[0,1.19-j*.19,-.26+j*.33],.27-j*.026)
 batch(trunk);batch(neck);batch(jaw);batch(tail)
 neck.add(jaw);g.add(trunk,neck,tail,...wings);tail.position.set(0,1.54,-2.65)
 g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})
 function animate(t,s){
  const breath=Math.sin(t*1.75),charge=s.id==='nefes'||s.id==='goz'
  neck.position.set(.14*Math.sin(t*1.1),2.86+.12*breath,1.7)
  neck.rotation.set(.19+.065*breath,Math.sin(.98*t)*.11,Math.sin(t*.72)*.06)
  jaw.rotation.x=.07+Math.max(0,Math.sin(t*2.13))*(charge?.39:.21)
  tail.rotation.y=Math.sin(t*1.45)*(s.id==='acilis'?.72:.21)
  trunk.scale.y=1+.018*breath
  wings.forEach((w,i)=>{
   w.rotation.z=(i?-1:1)*(.089*breath+(s.id==='kanat'?.18*Math.sin(t*3):0))
   w.rotation.x=.045*Math.sin(t*1.75-.65)
  })
 }
 return {g,animate,neck,wings}
}
export function knight(){
 const g=new T.Group(),chest=new T.Group(),legs=[],arms=[],cape=new T.Group()
 for(const s of [-1,1]){
  const leg=new T.Group(),arm=new T.Group()
  limb(leg,iron,[[0,.03,0,.12],[0,-.35,.04,.11],[0,-.65,-.04,.074],[0,-.78,0,.084]])
  oval(leg,bronze,[0,-.38,.06],.115,.14,.094)
  oval(leg,iron,[0,-.784,.043],.103,.076,.193)
  oval(leg,gold,[0,-.53,-.01],.098,.026,.101)
  batch(leg);leg.position.set(.13*s,.87,0);g.add(leg);legs.push(leg)
  limb(arm,iron,[[0,0,0,.116],[s*.09,-.28,0,.077],[s*.13,-.5,.13,.083],[s*.11,-.635,.18,.04]])
  oval(arm,gold,[s*.108,-.38,.07],.097,.051,.094)
  for(let i=0;i<3;i++){
   oval(arm,i===1?gold:edge,[s*.032*i,-.066*i,0],.19,.118,.219)
   thorn(arm,bronze,[0,-i*.06,0],[s*(.26+i*.04),.15-i*.085,-.14],.071)
  }
  batch(arm);arm.position.set(.274*s,1.385,0);g.add(arm);arms.push(arm)
  thorn(chest,gold,[s*.102,1.68,0],[s*.24,1.96,-.16],.058)
  for(let i=0;i<4;i++)oval(chest,i===2?gold:edge,[0,1.29-.106*i,0],.276-i*.024,.124,.18-i*.009)
  thorn(chest,bronze,[s*.12,.94,0],[s*.31,.52,-.17],.132)
 }
 oval(chest,iron,[0,1.34,0],.29,.19,.18)
 oval(chest,edge,[0,1.635,0],.174,.208,.164)
 oval(chest,leather,[0,1.66,.103],.151,.057,.102)
 oval(chest,gold,[0,1.73,0],.18,.041,.171)
 oval(chest,'#256b82',[0,1.48,0],.26,.103,.206)
 limb(chest,gold,[[-.58,.39,-.39,.022],[.72,1.91,-.32,.027],[.86,2.07,-.32,.041]])
 oval(chest,blue,[.78,2,-.32],.072,.129,.075,0,-.58)
 for(let i=0;i<14;i++){
  let k=i-6.5
  limb(cape,Math.abs(k)>5.6?gold:Math.abs(k)<.6?'#80dcda':'#135461',[[k*.032,0,0,.032],[k*.044,-.37,-.11,.045],[k*.051,-.78,-.17,.043],[k*.062,-1.12+.07*Math.cos(i*1.5),-.29,.03]],.47,5,6)
 }
 batch(cape);cape.position.set(0,1.42,-.152)
 g.add(batch(chest),cape)
 g.traverse(m=>{if(m.isMesh)m.castShadow=true})
 function animate(time,s){
  let walk=s.moving?Math.sin(time*13):0
  legs.forEach((m,i)=>{
   const sign=i?1:-1
   m.rotation.x=sign*(s.level?.54:walk*.69)
   arms[i].rotation.x=s.block?-1.52:sign*-walk*.52
   arms[i].rotation.z=sign*(s.level?.62:.054)
  })
  cape.rotation.x=.08+.055*Math.sin(time*4)+(s.moving?.53:0)
  chest.position.y=.018*Math.sin(time*2)+Math.abs(walk)*.056
 }
 return {g,animate}
}
