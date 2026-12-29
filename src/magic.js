import * as T from 'three'
import {texture} from './art'
const vertexShader=`
 varying vec2 v;
 void main(){
  v=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const helpers=`
 varying vec2 v;
 uniform float clock;
 float hash(vec2 p) {
  vec3 a=fract(vec3(p.xyx)*.1031);
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float cloud(vec2 p){return .53*noise(p)+.29*noise(p*2.37)+.13*noise(p*5.3)+.05*noise(p*13.8);}
 float sparks(vec2 p){
  float f=hash(floor(p));
  float r=length(fract(p)-.5);
  return step(.921,f)*(1.-smoothstep(.015,.2,r))*(.61+.39*sin(f*2167.+clock*4.));
 }
 float line(float d,float w){return w/(abs(d)+w);}
`
function material(code,uniforms,opts={}){
 return new T.ShaderMaterial({vertexShader,fragmentShader:helpers+code,
  uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,...opts})
}
const floor=`
 uniform vec2 normal1;
 uniform float enabled,late,phase;
 void main(){
  vec2 p=(v-.5)*vec2(24.,-24.);
  float wall=12.-max(abs(p.x),abs(p.y));
  float gas=cloud(p*.39+clock*vec2(.07,-.15));
  float dust=sparks(p*7.7)+sparks(p*15.)*.7;
  vec3 col=vec3(.15,.32,.68)*(pow(gas,3.)+dust*.77);
  float aura=exp(-wall*1.96);
  col+=vec3(1.,.37,.84)*(aura*(gas*.88+.1)+1.55*line(wall,.04));
  col+=aura*dust*2.2;
  if(enabled>.5){
   float d=dot(normal1,p);
   float u=dot(normal1,vec2(p.y,-p.x));
   float edge=abs(d)-1.65;
   float wobble=(cloud(vec2(2.5*u,clock*3.))-.5);
   float strike=smoothstep(1.25,1.62,phase)*(1.-smoothstep(1.88,1.96,phase));
   float electric=line(d+.81*wobble,.045)+.53*line(d+2.*wobble,.017);
   vec3 light=mix(mix(vec3(1.,.49,.12),vec3(.88,.47,1.),strike),vec3(.3,.86,1.),late);
   float nova=smoothstep(2.,3.46,phase);
   col+=late*step(0.,edge)*nova*vec3(.14,.46,.9)*(.36+gas+.62*dust);
   col+=late*step(3.46,phase)*step(0.,edge)*vec3(.3,.8,1.)*gas;
   col+=light*line(edge+max(0.,1.62-phase),.03)*(1.-late);
   col+=light*(line(edge,.045)*1.7+line(edge+.085*wobble,.14)*gas);
   col+=mix(1.-step(0.,edge),step(0.,edge),late)*mix(vec3(.57,.14,.75),vec3(.12,.39,.86),late)*(.19+gas*.32+dust);
   col+=vec3(1.,.8,1.)*(1.-late)*electric*(.12+strike*3.5);
   col+=strike*light*exp(-abs(d))*.72;
  }
  // Keeps the electric floor below white, so the lines stay readable under bloom.
  gl_FragColor=vec4(col*.62/(1.+.55*max(col.r,max(col.g,col.b))),1.);
 }`
const walls=`
 void main(){
  float pos=v.x*15.;
  float k=hash(vec2(floor(pos),1.));
  float d=fract(pos)-.5;
  float y=v.y;
  float pulse=pow(.5+.5*sin(clock*2.6+k*123.),6.);
  float t=line(d,.013)*(.41+pulse*1.24)+line(d,.08)*.23;
  float ray=t*(1.-smoothstep(.16,.98,y));
  ray+=line(d,.077)*line(y-.61*pulse,.021)*pulse;
  ray+=exp(-y*8.)*(.26*cloud(vec2(pos,y-clock*.5))+sparks(v*vec2(340.,90.)-vec2(0.,clock*8.)));
  gl_FragColor=vec4(vec3(.6,.5,1.)*ray,1.);
 }`
export function astral(scene){
 const clock={value:0},u={clock,normal1:{value:new T.Vector2()},enabled:{value:0},late:{value:0},phase:{value:0}}
 const floorFX=new T.Mesh(new T.PlaneGeometry(24,24),material(floor,u))
 floorFX.rotation.x=-Math.PI/2;floorFX.position.y=.045;floorFX.renderOrder=1
 const fence=new T.Group(),wallMat=material(walls,{clock}),panel=new T.PlaneGeometry(24,6)
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2,m=new T.Mesh(panel,wallMat)
  m.position.set(Math.sin(a)*12,3,Math.cos(a)*12);m.rotation.y=a
  fence.add(m)
 }
 scene.add(floorFX,fence)
 const mask=texture(64,64,c=>{
  const gr=c.createRadialGradient(32,32,0,32,32,32)
  gr.addColorStop(0,'white');gr.addColorStop(.25,'#ffffff99');gr.addColorStop(1,'#ffffff00');c.fillStyle=gr;c.fillRect(0,0,64,64)
 })
 const sparks=new T.BufferGeometry(),pos=[]
 for(let i=0;i<2700;i++){
  const side=Math.floor(Math.random()*4)*Math.PI*.5,r=12-Math.random()**3*2.4,x=(Math.random()-.5)*24
  pos.push(r*Math.sin(side)+x*Math.cos(side),Math.random()**4*1.2,r*Math.cos(side)-x*Math.sin(side))
 }
 sparks.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const dust=new T.Points(sparks,new T.PointsMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,size:.14,map:mask,color:'#ffa5ed'}))
 scene.add(dust)
 function update(s,t,camera){
  floorFX.visible=fence.visible=dust.visible=s.fenced
  clock.value=t
  dust.position.y=.07+.055*Math.sin(t*3)
  u.enabled.value=+(s.id==='zikel')
  for(let m of fence.children)m.visible=m.position.x*camera.position.x+m.position.z*camera.position.z<75
  if(u.enabled.value){
   const main=s.hazards.find(o=>o.kind==='rift')
   u.normal1.value.set(-Math.sin(main.a),Math.cos(main.a))
   u.phase.value=main.calm?1.97:main.u;u.late.value=+main.clear
  }
 }
 const vortex=material(`
 void main(){
  vec2 q=vec2(v.x*6.+clock*1.4,v.y*4.-clock*1.8);
  float swirl=cloud(q+sin(q.yx*4.)*.18);
  float arc=fract(v.y*4.5-v.x*2.-clock*.79)-.5;
  float bolt=line(arc+swirl*.3-.15,.032);
  float fade=(1.-smoothstep(.55,1.,v.y));
  vec3 col=mix(vec3(.26,.035,.45),vec3(.95,.48,1.),swirl*swirl);
  gl_FragColor=vec4(col*(.22+bolt*1.36+swirl),fade*.49);
 }`,{clock})
 const field=material(`
 uniform vec3 tint;
 void main(){
  float s=cloud(v*vec2(12.,3.)-vec2(clock*.2,clock));
  float k=smoothstep(.1,1.,s);
  float f=1.-v.y;
  gl_FragColor=vec4(tint*(k*.53+sparks(v*vec2(50.,28.)-vec2(0.,clock*4.))+.6*pow(f,10.)),f*f);
 }`,{clock,tint:{value:new T.Color()}})
 return {update,vortex,field,mask,clock}
}
export function defenses(scene,clock){
 const shell=material(`
 void main(){
  vec2 t=v*vec2(23.,12.);
  float a=abs(fract(t.x+.5*floor(t.y))-.5);
  float b=abs(fract(t.y)-.5);
  float facet=line(max(a*.86+b*.5,b)-.48,.025);
  float pulse=pow(max(0.,sin(v.y*16.-clock*4.)),8.);
  gl_FragColor=vec4(vec3(1.,.7,.2)*(.05+.4*facet+.18*pulse),.72);
 }`,{clock},{side:T.FrontSide})
 const ward=new T.Mesh(new T.SphereGeometry(1.27,32,20),shell)
 const streaks=new T.Group()
 for(let i=0;i<10;i++){
  const m=new T.Mesh(new T.ConeGeometry(.038,1.1+Math.random()*1.8,5),new T.MeshBasicMaterial({
   color:i%2?'#7eedff':'#e0fffc',transparent:true,opacity:.66,depthWrite:false,blending:T.AdditiveBlending
  }))
  m.position.set((Math.random()-.5)*.62,.18+Math.random()*1.29,-1)
  m.rotation.x=-Math.PI/2;streaks.add(m)
 }
 scene.add(ward,streaks)
 return s=>{
  ward.visible=!!s.block;ward.position.set(s.p.x,s.level+1,s.p.z)
  ward.rotation.y=clock.value*.28
  streaks.visible=!!s.evade
  streaks.rotation.y=s.facing
  streaks.position.set(s.p.x,s.level,s.p.z)
 }
}
