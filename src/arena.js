import * as T from 'three'
import {texture,floorMap,ruins,part,batch} from './art'
import {wyrm,knight} from './actors'
import {astral,defenses} from './magic'
import {dusk,lens,seeThrough,aim as cutToward,sunDirection} from './look'
import {clamp,orbHeight,pulse as ringPulse} from './sim'
const tau=Math.PI*2
const dark='#14112b',cyan='#6dfbff'
function plane(tex,size,y){
 const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.position.y=y
 return m
}
function halo(ctx,x,z,r,c,f=1){
 const gr=ctx.createRadialGradient(x,z,0,x,z,r)
 gr.addColorStop(0,c);gr.addColorStop(1,c+'00')
 ctx.globalAlpha=f;ctx.fillStyle=gr;ctx.fillRect(x-r,z-r,r*2,r*2);ctx.globalAlpha=1
}
function warnings(ctx,s,objects,clock,preview){
 const c=ctx
 c.clearRect(0,0,1024,1024);c.save();c.translate(512,512);c.scale(40,40)
 const arc=(x,z,r)=>{c.beginPath();c.arc(x,z,Math.max(.01,r),0,tau)}
 const stroke=(color,w=.06)=>{c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 const fill=(color,f)=>{c.globalAlpha=f;c.fillStyle=color;c.fill();c.globalAlpha=1}
 const text=(v,x,z,size,color)=>{c.font='700 '+size+'px Inter, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(v,x,z)}
 c.beginPath();c.rect(-12,-12,24,24);c.clip()
 halo(c,s.boss.x,s.boss.z,3.8,'#050210')
 halo(c,s.p.x,s.p.z,.95,'#050412')
 const list=[...s.hazards]
 if(preview&&s.id==='halka')for(const r of [3.7,7.45])list.push({kind:'wave',x:0,z:-3,r:r+Math.sin(clock*1.2)*.21})
 if(preview&&s.id==='firtina')list.push({kind:'wave',x:0,z:-10,r:9})
 if(preview&&s.id==='kule-halka')list.push({kind:'wave',x:0,z:-10,r:11})
 if(preview&&s.id==='bingo-2')list.push({kind:'wave',x:0,z:-10,r:8})
 list.sort((a,b)=>(b.kind==='grid')-(a.kind==='grid'))
 for(const o of list){
  let {x,z,kind,r,c:color,f,a,w}=o
  c.save()
  switch(kind){
   case 'wave':{
    if(r<.05)break
    let gr=c.createRadialGradient(x,z,Math.max(0,r-1.9),x,z,r+.64)
    gr.addColorStop(0,'#ad38ff00');gr.addColorStop(.57,'#8e23ff80');gr.addColorStop(.76,'#f584ffef');gr.addColorStop(1,'#912cff00')
    c.fillStyle=gr;c.fillRect(-13,-13,26,26)
    arc(x,z,r);stroke('#f8aaff',.21);stroke('#fffaff',.105)
    arc(x,z,r*.998-.21);stroke('#e4adff',.035)
    c.beginPath()
    for(let j=0;j<=240;j++){
     const v=j*tau/240,k=r+.13*Math.sin(v*23+clock*6)+.086*Math.sin(v*57+clock*9)
     c.lineTo(x+Math.cos(v)*k,z+Math.sin(v)*k)
    }
    stroke('#ffdcffaf',.039);objects(o);break
   }
   case 'pulse':{
    // Gathers under the dragon and reaches its feet at the moment the ring starts.
    const g=c.createRadialGradient(x,z,0,x,z,r+.01)
    g.addColorStop(0,'#c44dff00');g.addColorStop(.6,'#c44dff40');g.addColorStop(1,'#f0a2ffd0')
    arc(x,z,r);c.globalAlpha=.25+.7*o.u;c.fillStyle=g;c.fill();c.globalAlpha=1
    arc(x,z,r);stroke('#ffdcff',.05+.08*o.u);c.setLineDash([.3,.24]);arc(x,z,ringPulse.reach);stroke('#f3a8ffb0',.07);c.setLineDash([])
    break
   }
   case 'disk':
   case 'orb':
   case 'ally':
   case 'storm':
    r=r||(kind==='ally'?.62:kind==='orb'?1.62:1.15)
    color=color||'#db75ff'
    arc(x,z,r);fill(color,f||.31);stroke(color,.09)
    if(kind==='orb'&&o.assigned){
     c.beginPath();c.arc(x,z,r+.31,-Math.PI/2,-Math.PI/2+tau*clamp(1-o.left/4,0,1))
     stroke('#fff',.14)
     // Closes in on the centre while the orb comes down; yellow means it can be caught in the air.
     const drop=clamp((orbHeight(o.left)-.2)/5.4,0,1)
     arc(x,z,r*drop);stroke(drop<.36?'#ffe88c':'#ffffffb0',drop<.36?.12:.06)
    }
    arc(x,z,r*.86);stroke('#ffffff99',.035)
    if(kind!=='disk')objects(o)
    if(o.assigned){
     c.setLineDash([.21,.18]);arc(x,z,1.93);stroke('#fff',.08)
    }
    break
   case 'donut':
    arc(x,z,r);stroke(color,.1);c.rect(-13,-13,26,26);c.fillStyle=color+'70';c.fill('evenodd');break
   case 'cone':{
    const boost=clamp(1-(s.until-s.t)/.64,0,1),reach=r||34
    c.shadowBlur=8+boost*12;c.shadowColor=color
    c.translate(x,z);c.rotate(-a);c.beginPath();c.moveTo(0,0);c.arc(0,0,reach,Math.PI/2-w/2,Math.PI/2+w/2);c.closePath();fill(color,f+boost*.16);stroke(color,.08+boost*.12)
    break
   }
   case 'rift':{
    c.rotate(a)
    c.beginPath();c.rect(-20,-1.65,40,3.3)
    fill(o.clear?'#120b29':'#ff8829',o.clear?.8:.21)
    if(!o.clear&&o.u>=1.62){
     for(let j=-10;j<=10;j+=2){
      const xx=j*Math.cos(a),zz=j*Math.sin(a)
      objects({kind:'bolt',x:xx,z:zz,age:o.u-1.62})
     }
    }
    break
   }
   case 'ray':{
    c.rotate(a);c.translate(o.k,0)
    const ready=clamp((o.u-.36)/1.2,0,1),top=o.u>=1.8?o.front:12
    if(o.u>=3.6)break
    // The marked lane is wiped as the beam passes over it.
    if(top>-12){
     c.beginPath();c.rect(-w,-12,2*w,top+12);fill('#300e56',.19+ready*.38)
     stroke('rgba(223,154,255,'+(.32+ready*.48)+')',.045)
    }
    if(o.moving){c.beginPath();c.rect(-w,top-.7,2*w,1.4);fill('#d05cff',.8);stroke('#ffe6ff',.09)}
    halo(c,0,top,1.6,'#ef6aff',.5+.45*ready)
    arc(0,top,.26);fill('#fff4ff',.95)
    if(o.u>1.05)objects({kind:'bolt',x:o.k*Math.cos(a)-top*Math.sin(a),z:o.k*Math.sin(a)+top*Math.cos(a),age:.21+.13*Math.sin(clock*18+o.k)})
    break
   }
   case 'boundary':{
    c.setLineDash([.33,.23]);arc(0,0,o.final);stroke('#ffeac8',.055);c.setLineDash([])
    arc(0,0,r);c.rect(-13,-13,26,26)
    const rim=c.createRadialGradient(0,0,r-.01,0,0,17.2)
    rim.addColorStop(0,'#ffadfff0');rim.addColorStop(.12,'#c338f5bb');rim.addColorStop(1,'#430868ed')
    c.fillStyle=rim;c.fill('evenodd')
    arc(0,0,r);stroke('#fff5ff',.1)
    for(let i=0;i<200;i++){
     const v=i*2.4+clock*.23,d=r+(.5+.5*Math.sin(i*45+clock*1.1))*(17-r)
     arc(Math.sin(v)*d,Math.cos(v)*d,.036+.02*Math.sin(i));fill('#fbd3ff',.76)
    }
    break
   }
   case 'spoke':
    c.rotate(-a);c.beginPath();c.moveTo(0,1);c.lineTo(0,7.6);stroke('#db74ff',.14)
    c.beginPath();c.moveTo(-.36,5.2);c.lineTo(0,5.7);c.lineTo(.36,5.2);stroke('#fff4ff',.11)
    break
   case 'pizza':{
    c.translate(x,z)
    const {power,hot:impact}=o,rr=2+power*25
    // Canvas angles run clockwise from east, drill angles from south.
    const sector=([l,h],d)=>{c.beginPath();c.moveTo(0,0);c.arc(0,0,d,Math.PI/2-h,Math.PI/2-l);c.closePath()}
    sector([-1.75,1.75],32);fill('#5ee3bf',.17)
    for(const part of o.danger){
     sector(part,32);fill('#611b94',.58);stroke('#ff99ff',.12)
     c.save();c.clip()
     const pulse=c.createRadialGradient(0,0,0,0,0,rr)
     pulse.addColorStop(0,'#7013cc4f');pulse.addColorStop(.75,'#cb45ff6e');pulse.addColorStop(1,'#ffbfffaa')
     arc(0,0,rr);fill(pulse,.96);stroke('#ffcdfc',.13)
     const from=Math.PI/2-part[1],size=part[1]-part[0]
     for(let j=0;j<9;j++){
      const v=from+size*j/9
      c.beginPath();c.moveTo(0,0);c.lineTo(32*Math.cos(v),32*Math.sin(v));stroke('#ffb2ff69',.052)
      if(impact){
       c.beginPath()
       for(let d=1;d<27;d+=.35)c.lineTo(d*Math.cos(v)+.3*Math.sin(d*14+j+clock*18),d*Math.sin(v))
       stroke('#fff2ff',.087)
      }
     }
     if(impact){c.fillStyle='#ec91ff66';c.fillRect(-40,-40,80,80)}
     c.restore()
     for(const v of [from,from+size]){
      c.beginPath();c.moveTo(0,0);c.lineTo(32*Math.cos(v),32*Math.sin(v));stroke('#ff8bff',.25);stroke('#ffefff',.091)
     }
    }
    break
   }
   case 'sweep':{
    c.scale(o.side,1)
    c.fillStyle='#34eab858';c.fillRect(o.stop,-12,12-o.stop,24)
    c.fillStyle='#a5ffdf';c.fillRect(o.stop,-12,.1,24)
    c.fillStyle='#8911a931';c.fillRect(-12,-12,o.stop+12,24)
    const wave=c.createLinearGradient(o.k-6,0,o.k,0)
    wave.addColorStop(0,'#750caeab');wave.addColorStop(.85,'#cb38f5e3');wave.addColorStop(1,'#fffaff')
    c.fillStyle=wave;c.fillRect(-12,-12,o.k+12,24)
    for(let j=-11;j<12;j+=3.5){
     for(let n=0;n<3;n++){
      const xx=o.k+(o.stop-o.k)*.54+n*.64+Math.sin(clock*5)*.24
      c.beginPath();c.moveTo(xx-.5,j-.62);c.lineTo(xx,j);c.lineTo(xx-.5,j+.62)
      stroke('#08211b',.25);stroke('#baffec',.135)
     }
     if(o.live)objects({kind:'bolt',x:o.side*o.k,z:j,age:.28+.16*Math.cos(clock*13+j)})
    }
    break
   }
   case 'band':
    c.rotate(a);c.translate(0,o.k)
    c.beginPath();c.rect(-21,-w,42,2*w);fill(color,.36);stroke(color,.13)
    if(o.inv){c.rect(-22,-22,44,44);c.fillStyle='#af42ee7a';c.fill('evenodd')}
    else {
     c.beginPath()
     for(let j=-23;j<24;j+=.72){c.moveTo(j,-w);c.lineTo(j+1,w)}
     stroke(color+'99',.045)
    }
    break
   case 'cross':{
    const {long,half}=o
    c.translate(x,z)
    c.beginPath()
    for(const [u,v] of [[-half,-long],[half,-long],[half,-half],[long,-half],[long,half],[half,half],[half,long],[-half,long],[-half,half],[-long,half],[-long,-half],[-half,-half]])c.lineTo(u,v)
    c.closePath();fill(f>.8?'#fff0ff':'#e087ff',f);stroke(f>.8?'#ffffff':'#f7b8ff',.1)
    if(f>.8)halo(c,0,0,3.4,'#e05aff',.8)
    break
   }
   case 'lane':{
    c.translate(x,z);c.rotate(-a)
    c.beginPath();c.rect(-w,0,2*w,34);fill(o.hot?'#f3dcff':'#ff8a4d',f);stroke(o.hot?'#ffffff':'#ffc08f',.09)
    if(o.hot){
     c.beginPath()
     for(let j=0;j<=28;j+=.35)c.lineTo(.55*Math.sin(j*7.1+clock*31)*Math.sin(j*2.3),j)
     stroke('#c64dff',.34);stroke('#ffffff',.12)
     for(let j=4;j<24;j+=5){
      const bx=x+Math.sin(a)*j,bz=z+Math.cos(a)*j
      if(Math.max(Math.abs(bx),Math.abs(bz))<11.4)objects({kind:'bolt',x:bx,z:bz,age:.12+.1*Math.sin(clock*19+j)})
     }
    }
    break
   }
   case 'zone':{
    c.beginPath();c.rect(o.x0,-12,o.x1-o.x0,24);fill(o.live?'#cb5cff':'#ff8a4d',o.live?.72:f);stroke(o.live?'#ffeaff':'#ffc08f',.1)
    if(o.live)for(let j=-10;j<12;j+=4)objects({kind:'bolt',x:clamp((o.x0+o.x1)/2+Math.sin(clock*9+j)*2,-11,11),z:j,age:.3+.16*Math.cos(clock*13+j)})
    break
   }
   case 'shelter':{
    const q=o.half
    c.beginPath();c.rect(-13,-13,26,26);c.rect(-q,-q,2*q,2*q)
    c.fillStyle=o.live?'#04020cf5':'#ff6a3d';c.globalAlpha=o.live?1:.12+.4*o.power;c.fill('evenodd');c.globalAlpha=1
    c.beginPath();c.rect(-q,-q,2*q,2*q);stroke('#aaffe8',.16);stroke('#ffffff',.05)
    if(!o.live){
     c.setLineDash([.4,.3]);const k=12-(12-q)*o.power
     c.beginPath();c.rect(-k,-k,2*k,2*k);stroke('#ffd2bd',.08);c.setLineDash([])
    }
    break
   }
   case 'flame':{
    arc(x,z,r);fill('#ff5a1f',.16);stroke('#ff7a2e',.2);stroke('#ffe2b8',.06)
    for(let n=0;n<2;n++){
     c.beginPath()
     for(let j=0;j<=90;j++){
      const v=j*tau/90,k=r+.07+.13*Math.abs(Math.sin(v*(9+n*4)+clock*(5+n*3)))
      c.lineTo(x+Math.cos(v)*k,z+Math.sin(v)*k)
     }
     stroke(n?'#ffb45e':'#ff4a1a',.07)
    }
    break
   }
   case 'grid':
    for(let i=-10;i<=10;i+=4)for(let j=-10;j<=10;j+=4){
     let found=o.dest?.x===i&&o.dest.z===j
     let used=o.tiles.some(q=>q.x===i&&q.z===j)
     c.beginPath();c.rect(i-2,j-2,4,4)
     fill(found?'#63ffe1':used?'#ed4058':'#966bef',found?.6:used?.46:.19)
     stroke(found?'#efffff':'#f3bfff',found?.23:.055)
     if(found)objects({kind:'safe',x:i,z:j,c:'#63ffe1'})
    }
    for(const [i,mx,mz] of [[1,-6,-6],[2,6,-6],[3,-6,6],[4,6,6]]){
     arc(mx,mz,.78);fill('#0c081a',.55);stroke('#ffe6a6',.07);text(i,mx,mz+.05,1.05,'#ffe8ad')
    }
    break
   default:objects(o)
  }
  c.restore()
 }
 if(s.id==='zikel')for(const [v,x,z] of [['KUZEY',0,-11.2],['GÜNEY',0,11.2],['BATI',-10.4,0],['DOĞU',10.4,0]])text(v,x,z,.82,'#ebdcffc8')
 // Direction help while playing, and the closest safe spot after a hit.
 const way=s.escape||s.guide?.to
 if(way){
  const far=Math.hypot(way.x-s.p.x,way.z-s.p.z),tone=s.escape?'#5cc8ff':'#8dffd9'
  if(far>.35){
   const v=Math.atan2(way.z-s.p.z,way.x-s.p.x)
   c.save();c.translate(s.p.x,s.p.z);c.rotate(v)
   c.beginPath();c.moveTo(.75,0);c.lineTo(Math.max(.75,far-.5),0);stroke('#04121f',.5);stroke(tone,.3)
   for(let j=1.1+clock*1.6%.9;j<far-.4;j+=.9){c.beginPath();c.moveTo(j-.22,-.32);c.lineTo(j+.1,0);c.lineTo(j-.22,.32);stroke('#ffffff',.1)}
   c.restore()
   arc(way.x,way.z,.95);fill(tone,.34);stroke('#04121f',.3);stroke(tone,.18)
   arc(way.x,way.z,.34);fill('#ffffff',.95)
  }
 }
 arc(s.p.x,s.p.z,.66);stroke(s.aura||cyan,.09)
 if(s.block||s.aura){arc(s.p.x,s.p.z,1.08);stroke(s.aura||'#ffc676',.13)}
 c.restore()
}
export function arena(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.1,320)
 const evening=dusk(renderer)
 scene.background=evening.sky;scene.environment=evening.light;scene.environmentIntensity=.85
 scene.fog=new T.FogExp2('#4a3244',.0105)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const sun=new T.DirectionalLight('#ffc58f',3.4)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.1,far:90})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00025;sun.shadow.normalBias=.023;sun.shadow.radius=2.1
 sun.position.copy(sunDirection).multiplyScalar(40)
 const back=new T.DirectionalLight('#8fb0ff',1.25)
 back.position.set(8,7,10)
 const temple=ruins()
 // Clear scenery depth before drawing the play surface at any camera angle.
 temple.renderOrder=-5
 scene.add(new T.HemisphereLight('#b9c4ff','#6b4030',.55),sun,back,temple)
 const clear=new T.Mesh(new T.PlaneGeometry(.1,.1),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
 clear.renderOrder=-4;clear.frustumCulled=false;clear.onBeforeRender=()=>renderer.clearDepth()
 scene.add(clear)
 const ground=floorMap(),magic=astral(scene),defend=defenses(scene,magic.clock)
 ground.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
 const floors=[0,1].map(i=>{
  const geo=new T.PlaneGeometry(24,24),f=new T.Mesh(geo,new T.MeshStandardMaterial({map:ground,bumpMap:ground,bumpScale:.092,roughness:.48,metalness:.25}))
  if(i){f.material.color.set('#324975');f.material.roughness=.53;f.material.bumpScale=.019}
  f.receiveShadow=true;f.rotation.x=-Math.PI/2
  scene.add(f)
  if(i)f.add(new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:'#ffd2fc'})))
  else for(const k of [-1,1]){
   part(f,'box','!#ffe1b1',0,k*11.95,.03,24,.1,.1);part(f,'box','!#ffe1b1',k*11.95,0,.03,.1,24,.1)
  }
  part(f,'box',dark,0,0,-1.54,24,24,3)
  return f
 })
 const fog=texture(128,128,c=>halo(c,64,64,64,'#ffffff'))
 function glow(g,x,y,z,color,w,p=.8){
  const m=new T.Sprite(new T.SpriteMaterial({map:fog,color,transparent:true,opacity:p,depthWrite:false,blending:T.AdditiveBlending}))
  g.add(m);m.position.set(x,y,z);m.scale.set(w,w,1);return m
 }
 const dragon=wyrm(),boss=dragon.g,player=knight()
 const skins=new Map()
 boss.traverse(m=>{
  if(!m.isMesh)return
  if(!skins.has(m.material))skins.set(m.material,seeThrough(m.material.clone(),'#4a1f8a'))
  m.material=skins.get(m.material)
 })
 temple.traverse(m=>{if(m.isMesh)seeThrough(m.material)})
 for(let s of [-1,1])glow(dragon.neck,s*.51,.22,1.17,'#df42ff',1.11,.88)
 const flame=glow(dragon.neck,0,-.47,1.93,'#b534ff',2.8,.6)
 const aura=glow(boss,0,2,0,'#a13dff',8,.32)
 const light=new T.PointLight('#bd5cff',36,8)
 light.position.set(0,1.9,3.75);boss.add(light)
 const breathBeam=new T.Mesh(new T.CylinderGeometry(.22,.62,1,20,1,true),magic.field.clone())
 breathBeam.material.uniforms.clock=magic.clock
 breathBeam.material.uniforms.tint.value.set('#f084ff')
 scene.add(breathBeam)
 const impact=new T.Mesh(new T.CylinderGeometry(1.12,1.92,13,48,1,true),magic.field.clone())
 impact.material.uniforms.clock=magic.clock;impact.material.uniforms.tint.value.set('#ff9cfa')
 impact.position.y=6.5;scene.add(impact)
 const burstLight=new T.PointLight('#ff42f9',0,13);burstLight.position.y=2.6;scene.add(burstLight)
 const beacon=part(player.g,'gem','!#83ffef',0,2.39,0,.079,.19,.079)
 glow(player.g,0,1.36,0,'#1cecff',1.8,.29)
 const radiance=new T.PointLight('#61faff',4,3)
 radiance.position.set(.64,1.61,-.74);player.g.add(radiance)
 scene.add(boss,player.g)
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1700*3},()=>Math.random()*40-20),3))
 const stars=new T.Points(motes,new T.PointsMaterial({size:.114,color:'#ffe2a3',transparent:true,opacity:.82,map:magic.mask,depthWrite:false}))
 scene.add(stars)
 const field=texture(1024,1024,()=>{});field.generateMipmaps=false;field.minFilter=T.LinearFilter
 const overlay=plane(field,25.6,.026)
 scene.add(overlay)
 // Thin copies of the warnings above the floor. From behind the player the danger stands up like a mist.
 const mist=Array.from({length:7},(_,i)=>{
  const m=plane(field,25.6,.12+i*.11)
  m.material.blending=T.AdditiveBlending;m.material.opacity=.085*(1-i/8);m.renderOrder=2
  scene.add(m);return m
 })
 const pool={},used={}
 const copies=new T.Group()
 player.g.updateMatrixWorld()
 player.g.traverse(m=>{
  if(m.isMesh&&!m.isSprite&&m!==beacon){
   const copy=m.clone();copy.applyMatrix4(m.parent.matrixWorld)
   copies.add(copy)
  }
 })
 batch(copies)
 const waveGeo=new T.TorusGeometry(1,.006,6,150)
 // The ring runs along the floor only, so it ends at the edges of the platform.
 renderer.localClippingEnabled=true
 const edges=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,z])=>new T.Plane(new T.Vector3(x,0,z),12))
 function create(kind){
  const g=new T.Group()
  if(kind==='bolt'){
   const verts=[]
   for(let j=0;j<18;j++){
    const h=j*.4
    verts.push(new T.Vector3(Math.random()*.42-.21,h,Math.random()*.46-.23))
   }
   const bolt=part(g,new T.TubeGeometry(new T.CatmullRomCurve3(verts),32,.045,4,false),'!#ffefff',0,0,0,1)
   bolt.material=bolt.material.clone()
   glow(g,0,.25,0,'#ca3bff',5)
   glow(g,0,1.75,0,'#944dff',2.8)
  }else if(kind==='wave'){
   const ring=part(g,waveGeo,'!#ffdcff',0,.12,0,1)
   ring.rotation.x=Math.PI/2;ring.material=ring.material.clone();ring.material.clippingPlanes=edges
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:250},(_,i)=>[Math.sin(i*2.4),Math.random()**3*.65,Math.cos(i*2.4)]).flat(),3))
   g.add(new T.Points(geo,new T.PointsMaterial({size:.06,color:'#fce8ff',clippingPlanes:edges})))
  }else if(kind==='storm'){
   for(let j=0;j<2;j++){
    const m=new T.Mesh(new T.CylinderGeometry(1.68-j*.37,.23+j*.17,4.35,37,16,true),magic.vortex)
    m.position.y=2.15;m.rotation.z=j?.09:-.09;g.add(m)
   }
   glow(g,0,.35,0,'#c266ff',3,.7)
  }else if(kind==='ally'){
   const npc=copies.clone();npc.scale.setScalar(.84);npc.rotation.y=Math.PI;g.add(npc)
   glow(g,0,1.21,0,'#ffffff',1.8,.22)
  }else if(kind==='orb'||kind==='eye'){
   const m=part(g,'ball','!#ffffff',0,0,0,.52)
   m.material=m.material.clone()
   glow(g,0,0,0,'#ffffff',2.4,.42)
   for(let i=0;i<3;i++)part(g,waveGeo,'!#ffffff',0,0,0,.63+i*.076).rotation.set(i*.73,i*.91,i*.3)
   const mat=magic.field.clone();mat.uniforms.clock=magic.clock
   const tube=new T.Mesh(new T.CylinderGeometry(1.58,1.58,1,48,1,true),mat)
   g.userData.tube=tube;g.add(tube)
   part(g,'gem','!#ffffff',0,.1,.48,.15,.27,.17)
  }else if(kind==='safe'){
   for(let x of [-2,2])for(let z of [-2,2])part(g,'column','!#81ffe5',x,1.5,z,.032,3,.032)
   glow(g,0,1,0,'#5affdf',5)
  }
  scene.add(g);return g
 }
 let time=0
 function objects(o){
  const k=o.kind,i=used[k]||0
  used[k]=i+1;pool[k]??=[]
  const g=pool[k][i]??=create(k)
  g.visible=true;g.position.set(o.x,0,o.z)
  if(k==='bolt'){
   const fade=clamp(1-o.age*1.25,0,1)
   g.rotation.y=time*13;g.scale.set(.68,fade,.68)
   g.children[0].visible=fade>.32
   g.children[1].material.opacity=fade*.68;g.children[2].material.opacity=.55*fade
  }
  if(k==='wave')g.scale.set(o.r,1,o.r)
  if(k==='ally'){
   g.position.y=o.y||0
   g.children[0].rotation.set(o.moving?.14:0,o.a??Math.PI,0)
   g.children[1].material.color.set(o.c)
  }
  if(k==='orb'||k==='eye'){
   g.position.y=k==='eye'?3:orbHeight(o.left)
   g.children[0].material.color.set(o.c||'#ff3b56')
   g.children[1].material.color.set(o.c||'#ff3b56')
   const tube=g.userData.tube
   tube.visible=k==='orb';tube.position.y=-g.position.y/2;tube.scale.y=g.position.y
   tube.material.uniforms.tint.value.set(o.c||'#ff3b56')
   g.rotation.y=Math.sin(time*2)*.5
   for(let j=2;j<5;j++)g.children[j].rotation.z=time+j*2
  }
  if(k==='storm'){
   g.rotation.y=time*1.45
   const scale=o.scale
   g.scale.set(scale,.34+.66*scale,scale)
  }
 }
 beacon.material=beacon.material.clone()
 const view={mode:'arkadan',yaw:0,zoom:1,tilt:0}
 const glass=lens(renderer,scene,camera,matchMedia('(pointer:coarse)').matches)
 let pose=null,w=0,h=0,blend=0,tracking=new T.Vector3(),last=null
 function draw(s,preview,dt){
  time+=dt
  if(canvas.clientWidth!==w||canvas.clientHeight!==h){
   w=canvas.clientWidth;h=canvas.clientHeight
   glass.size(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  const close=preview&&!s.fenced&&s.id!=='daralma'&&s.id!=='hortum'
  const tactical=s.raid||s.board||s.id==='zikel'||s.id==='koruma'||['daralma','kanat','nefes','pence','sacilan','hac','cokus','el','yildirim'].includes(s.id)
  const behind=!preview&&view.mode==='arkadan'
  // The full fight opens with the dragon at its real size, before the camera drops behind you.
  const hero=preview&&view.mode==='arkadan'&&!!s.raid,huge=behind||hero
  const follow=!behind&&!tactical&&!preview&&view.mode!=='genis'
  const factor=(s.id==='daralma'?1.08:1)*Math.max(1,(close?1.18:s.fenced?1.23:1.14)/camera.aspect)*view.zoom
  const targetZoom=preview&&close?1:follow?(s.fenced?.53:.74):0
  const aim=follow?(s.fenced?.65:.81):0
  const focus=new T.Vector3(s.p.x*aim,.52,s.p.z*aim)
  if(behind)focus.set(s.p.x,1.35+s.level*.35,s.p.z)
  if(last!==s){blend=targetZoom;tracking.copy(focus);last=s}
  blend=T.MathUtils.damp(blend,targetZoom,4.6,dt)
  tracking.lerp(focus,1-Math.exp(-dt*(behind?18:8)))
  let distance=T.MathUtils.lerp(s.fenced?33:30,18.9,blend)*factor
  let pitch=clamp(T.MathUtils.lerp(s.fenced?.95:.83,.49,blend)+view.tilt,.24,1.48)
  let target=tracking.clone()
  target.z+=close?1.42:follow?-1.4:0
  target.y+=close?.27:0
  if(follow&&!s.fenced)distance-=4.4*blend
  if(behind){
   // Close to the in-game view: low, behind the character and turned with the mouse.
   distance=9*view.zoom*Math.max(1,1.05/camera.aspect);pitch=clamp(.37+view.tilt,.03,1.3)
   target.set(tracking.x-Math.sin(view.yaw)*1.5,tracking.y+.75,tracking.z-Math.cos(view.yaw)*1.5)
  }else if(hero){
   distance=19*view.zoom*Math.max(1,1/camera.aspect);pitch=clamp(.17+view.tilt,.03,1.3)
   target.set(s.boss.x,camera.aspect<.8?-2.2:3.6,s.boss.z+2)
  }
  const fov=huge?60:44
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  camera.position.set(Math.sin(view.yaw)*Math.cos(pitch)*distance,Math.sin(pitch)*distance,Math.cos(view.yaw)*Math.cos(pitch)*distance).add(target)
  const shake=clamp(1-((s.clock??s.t)-s.lastHit)/.24,0,1)
  if(shake&&!reducedMotion){
   camera.position.x+=Math.sin(s.t*146)*shake*.22
   camera.position.y+=Math.cos(s.t*122)*shake*.2
  }
  camera.lookAt(target);camera.updateMatrixWorld()
  cutToward(camera,focus.set(s.p.x,s.level+1,s.p.z),!preview)
  // On a tall phone screen the opening shot stands behind the pillars, so they must not cover the dragon.
  clear.visible=!huge||hero&&distance>24
  magic.update(s,time,camera);defend(s)
  floors[0].visible=!s.fenced;floors[1].visible=s.fenced
  player.g.position.set(s.p.x,s.level,s.p.z)
  const turn=s.facing-player.g.rotation.y
  player.g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(preview?1:1-Math.exp(-22*dt))
  player.animate(time,s)
  player.g.rotation.x=s.down?-1.5:s.evade?.54:s.moving?.12:0
  beacon.renderOrder=10;beacon.material.depthTest=false;beacon.material.transparent=true
  beacon.rotation.y=time*2
  beacon.material.color.set(s.aura||cyan)
  boss.visible=(!s.board||!!s.raid)&&s.id!=='zikel'
  boss.scale.setScalar(hero?2:behind?s.fenced?1.4:1.6:s.fenced?.82:1)
  const t=s.t,nova=s.id==='patlama'
  const flight=nova?clamp(t*1.7,0,1)*clamp((3.9-t)*1.6,0,1):0
  const lift=s.lift??flight*8
  const beating=s.hazards.some(o=>o.kind==='wave'&&o.r<2.4)
  const charge=s.windup??(s.hazards.some(o=>o.kind==='cone')?clamp(1-(s.until-s.t)/.72,0,1):0)
  boss.position.set(s.boss.x,.01+lift,s.boss.z-3*flight)
  if(s.raid){
   // The fight joins separate casts, so the body eases between their poses.
   if(!pose||preview)pose={p:boss.position.clone(),a:s.turn??0}
   pose.p.lerp(boss.position,1-Math.exp(-13*dt));boss.position.copy(pose.p)
  }else pose=null
  boss.rotation.x=beating?.125:charge*-.09
  boss.scale.y*=1+charge*.065
  impact.visible=!!s.nova||nova&&t>=2.8&&t<3.2
  burstLight.intensity=impact.visible?196:0
  boss.rotation.y=s.turn??(s.id==='goz'?s.eye:0)
  if(pose){
   const v=boss.rotation.y-pose.a
   pose.a+=Math.atan2(Math.sin(v),Math.cos(v))*(1-Math.exp(-9*dt));boss.rotation.y=pose.a
  }
  const drop=s.fallen===undefined?0:clamp(s.fallen/1.5,0,1)**2
  boss.rotation.z=drop*.85;boss.position.y-=drop*.5
  dragon.animate(time,s)
  dragon.neck.rotation.x-=charge*.32
  dragon.wings.forEach((m,i)=>m.rotation.z+=(i?-1:1)*(charge*.24+(lift>0?.24*Math.sin(s.t*9):0)))
  if(s.wing)dragon.wings.forEach((m,i)=>m.rotation.z+=s.wing*(i?.36:.52))
  dragon.neck.rotation.x-=flight*.23-drop*.8
  flame.material.opacity=.44+.16*Math.sin(time*3.3)+.53*charge
  flame.scale.setScalar((2.7+charge*2.9)*(behind?.7:1))
  const breath=s.hazards.find(o=>(o.kind==='sweep'||o.kind==='zone')&&o.live)
  breathBeam.visible=!!breath
  if(breath){
   const mouth=dragon.neck.localToWorld(new T.Vector3(0,-.47,1.93))
   const target=new T.Vector3(breath.beam??breath.k*breath.side,.15,breath.beam===undefined?1:5)
   breathBeam.position.lerpVectors(mouth,target,.5)
   breathBeam.scale.y=mouth.distanceTo(target)
   breathBeam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),mouth.sub(target).normalize())
  }
  light.intensity=(beating?108:32+64*charge)*(behind?.55:1)
  aura.material.opacity=behind?.07:.32
  stars.rotation.y=time*.012;stars.position.y=Math.sin(time*.34)*1.5
  for(let k in pool){used[k]=0;for(let m of pool[k])m.visible=false}
  warnings(field.image.getContext('2d'),s,objects,time,preview);field.needsUpdate=true
  for(const m of mist)m.visible=behind
  glass.render()
 }
 return {draw,view,get quality(){return glass.level},reset(){Object.assign(view,{yaw:0,zoom:1,tilt:0})}}
}
