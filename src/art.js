import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const tau=Math.PI*2
export function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
function noise(c,n,base,amp){
 const data=c.createImageData(n,n)
 let seed=95
 const random=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296
 const cloud=new Float32Array(n*n)
 for(let size=4;size<=n;size*=2){
  const map=Float32Array.from({length:size*size},()=>random()-.5)
  const at=(x,y)=>map[(x%size)+size*(y%size)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x*size/n,v=y*size/n,i=u|0,j=v|0,dx=u-i,dy=v-j
   cloud[y*n+x]+=((at(i,j)*(1-dx)+at(i+1,j)*dx)*(1-dy)+(at(i,j+1)*(1-dx)+at(i+1,j+1)*dx)*dy)*amp
  }
  amp*=.9
 }
 for(let i=0;i<n*n;i++){
  for(let a=0;a<3;a++)data.data[i*4+a]=base[a]+cloud[i]*(1+a*.16)
  data.data[i*4+3]=255
 }
 c.putImageData(data,0,0)
}
export function floorMap(){
 return texture(1536,1536,(c,n)=>{
  noise(c,n,[119,102,81],28)
  for(let i=0;i<6200;i++){
   const x=Math.random()*n,y=Math.random()*n
   c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.random()*15-8,y+Math.random()*6)
   c.strokeStyle=i%2?'#f5dcb841':'#26182144';c.lineWidth=Math.random()*1.6;c.stroke()
  }
  for(let i=0;i<60;i++){
   let x=Math.random()*n,y=Math.random()*n
   c.beginPath();c.moveTo(x,y)
   for(let j=0;j<23;j++){x+=Math.random()*21-7;y+=Math.random()*14-6;c.lineTo(x,y)}
   c.strokeStyle='#24171869';c.lineWidth=1.3;c.stroke()
  }
  c.translate(n/2,n/2)
  const line=(color,w=1)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  const circle=(r,w=1,color='#f8ce83c2')=>{c.beginPath();c.arc(0,0,r,0,tau);line(color,w)}
  for(let i=-6;i<6;i++)for(let j=-6;j<6;j++){
   c.save();c.translate(i*128,j*128)
   c.fillStyle='rgba(12,22,33,'+Math.random()*.32+')';c.fillRect(0,0,128,128)
   c.beginPath();c.roundRect(1,1,126,126,6);line('#180f0c',3)
   c.beginPath();c.roundRect(3,4,122,121,4);line('#ffeec484',2)
   c.strokeStyle='#f7c67951';c.strokeRect(8,8,112,112)
   c.restore()
  }
  const square=(r,w=1,color='#f8ce83c2')=>{c.beginPath();c.rect(-r,-r,2*r,2*r);line(color,w)}
  for(const r of [170,177,195,204,315])circle(r,r%2?2:4)
  // Ribbed stone border along the four straight edges.
  for(let i=0;i<4;i++){
   c.save();c.rotate(i*tau/4)
   c.beginPath();c.moveTo(-768,-768);c.lineTo(768,-768);c.lineTo(690,-690);c.lineTo(-690,-690);c.closePath();c.fillStyle='#20181488';c.fill()
   for(let x=-688;x<=688;x+=16){
    c.beginPath();c.moveTo(x,-752);c.lineTo(x,-698);line('#e9c48c8c',4)
    c.beginPath();c.moveTo(x+5,-752);c.lineTo(x+5,-698);line('#120c0a99',4)
   }
   // A feather points from every corner to the middle.
   c.rotate(tau/8);c.beginPath();c.moveTo(0,-905);c.lineTo(0,-560);line('#e3bd84b0',5)
   for(let k=0;k<17;k++)for(const s of [-1,1]){
    const y=-890+k*19,w=Math.sin((k+1.5)/19*Math.PI)*96
    c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(s*w*.6,y+8,s*w,y+52);line(k%2?'#e3bd8477':'#1a120e88',4)
   }
   c.restore()
  }
  for(const [r,w] of [[506,2],[516,4],[684,4],[692,2],[758,5]])square(r,w)
  for(let i=0;i<96;i++){
   c.rotate(tau/96)
   if(i%6===0){
    c.beginPath();c.moveTo(206,0);c.lineTo(472,0);line('#f2ce8e55',2)
    c.beginPath();c.moveTo(209,0);c.lineTo(290,17);c.lineTo(448,0);c.lineTo(290,-17);c.closePath();line('#dec08e66',2)
   }
  }
  for(let i=0;i<8;i++){
   c.rotate(tau/8);c.beginPath();c.moveTo(30,20);c.lineTo(170,0);c.lineTo(30,-20);c.closePath();line('#d4bd90',2)
  }
 })
}
export function skyMap(){
 return texture(1024,1024,(c,n)=>{
  noise(c,n,[14,30,54],18)
  const grad=c.createLinearGradient(0,0,0,n)
  ;[[0,'#08071d'],[.32,'#11092dbb'],[.52,'#48799855'],[.64,'#15455073'],[.83,'#030810'],[1,'#050416']].forEach(([t,color])=>grad.addColorStop(t,color))
  c.fillStyle=grad;c.fillRect(0,0,n,n)
  for(let i=0;i<1900;i++){
   c.fillStyle='rgba(230,217,255,'+Math.random()*.85+')'
   c.fillRect(Math.random()*n,Math.random()*n*.76,Math.random()*1.4,1.2)
  }
 })
}
const geo={gem:new T.OctahedronGeometry(1),rock:new T.DodecahedronGeometry(1),box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,16,12),spike:new T.ConeGeometry(1,1,6),column:new T.CylinderGeometry(1,1,1,8)}
const materials=new Map()
export function part(g,shape,c,x,y,z,w,h=w,d=w){
 if(!materials.has(c))materials.set(c,c[0]==='!'?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,flatShading:true,metalness:.38,roughness:.5}))
 const m=new T.Mesh(geo[shape]||shape,materials.get(c))
 m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
}
export function batch(g){
 const map=new Map()
 g.updateMatrixWorld(true)
 for(let m of g.children){
  if(!map.has(m.material))map.set(m.material,[])
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  map.get(m.material).push(geo.applyMatrix4(m.matrix))
 }
 g.clear()
 for(const [mat,arr] of map){
  g.add(new T.Mesh(mergeGeometries(arr),mat))
  arr.forEach(geo=>geo.dispose())
 }
 return g
}
const black='#121b24',steel='#3d4146',gold='#b68548',violet='!#a0eaff'
export function ruins(){
 const g=new T.Group()
 for(let i=0;i<48;i++){
  const a=(i+.5)*tau/48,r=i%2?28:21,x=Math.sin(a)*r,z=Math.cos(a)*r
  const h=2+Math.random()*9
  part(g,'column',black,x,h/2-9,z,1.02,h+18,1.02)
  for(let j=0;j<8;j++){
   const b=tau*j/8,dx=Math.sin(b)*.98,dz=Math.cos(b)*.98
   part(g,'column',steel,x+dx,h/2-7,z+dz,.092,h+13,.092)
   if(i%3===0)part(g,'column',gold,x+dx,h-2,z+dz,.118,3,.118)
  }
  for(let j=0;j<3;j++)part(g,'column',j%2?gold:steel,x,h-.91-j*.195,z,1.16-.042*j,.086,1.16-.042*j)
  if(i%4===0)part(g,'column',violet,x,h+2.2,z,.02,16,.02)
  part(g,'column',steel,x,h-.2,z,1.29,.39,1.29)
  part(g,'column',gold,x,h-.53,z,1.13,.18,1.13)
  for(let s of [-1,1])part(g,'spike',black,x+s*.84,h+.87,z,.34,2.9,.34)
  part(g,'gem',violet,x,h+.8,z,.3,1.15,.3)
  if(i%3===0){
   // The short pillars follow the edges of the square platform.
   const q=14.6/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))
   let x=Math.sin(a)*q,z=Math.cos(a)*q
   part(g,'column',black,x,-3,z,.82,9,.82)
   part(g,'column',gold,x,1.27,z,1,.24,1)
   part(g,'gem',steel,x,2.75,z,.64,1.6,.67)
   part(g,'gem',violet,x,2.75,z,.37,2,.39)
  }
 }
 for(let i=0;i<180;i++){
  const a=Math.random()*tau,r=16+Math.random()*19
  part(g,'rock',black,Math.sin(a)*r,Math.random()*20-12,Math.cos(a)*r,.07+Math.random()**4*1.7).rotation.set(a,r,0)
 }
 return batch(g)
}
