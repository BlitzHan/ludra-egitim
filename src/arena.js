import * as T from 'three'
import {texture,floorMap,skyMap,ruins,part,batch} from './art'
import {wyrm,knight} from './actors'
import {astral,defenses} from './magic'
import {clamp,orbHeight} from './sim'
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
 c.beginPath()
 if(s.square)c.rect(-12,-12,24,24)
 else c.arc(0,0,12,0,tau)
 c.clip()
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
    if(w&&s.pressure){arc(x,z,r);stroke('#dc86ff4d',w*2)}
    arc(x,z,r);stroke('#f8aaff',.21);stroke('#fffaff',.105)
    arc(x,z,r*.998-.21);stroke('#e4adff',.035)
    c.beginPath()
    for(let j=0;j<=240;j++){
     const v=j*tau/240,k=r+.13*Math.sin(v*23+clock*6)+.086*Math.sin(v*57+clock*9)
     c.lineTo(x+Math.cos(v)*k,z+Math.sin(v)*k)
    }
    stroke('#ffdcffaf',.039);objects(o);break
   }
   case 'disk':
   case 'orb':
   case 'ally':
   case 'storm':
    r=r||(kind==='ally'?.62:kind==='orb'?s.rules.orb:1.15)
    color=color||'#db75ff'
    arc(x,z,r);fill(color,f||.31);stroke(color,.09)
    if(kind==='orb'&&o.assigned){
     c.beginPath();c.arc(x,z,r+.31,-Math.PI/2,-Math.PI/2+tau*clamp(1-o.left/4,0,1))
     stroke('#fff',.14)
     // Inward-shrinking drop ring shows orb altitude for exact Space jump / Q block timing.
     const dropFrac=clamp((orbHeight(o.left)-.2)/5.4,0,1)
     arc(x,z,Math.max(.14,r*dropFrac));stroke(dropFrac<.36?'#ffe88c':'#ffffffb0',dropFrac<.36?.12:.06)
    }
    arc(x,z,r*.86);stroke('#ffffff99',.035)
    if(kind!=='disk')objects(kind==='orb'?{...o,r}:o)
    if(o.assigned){
     c.setLineDash([.21,.18]);arc(x,z,r+.31);stroke('#fff',.08)
    }
    break
   case 'donut':
    arc(x,z,r);stroke(color,.1);c.rect(-13,-13,26,26);c.fillStyle=color+'70';c.fill('evenodd');break
   case 'cone':{
    const boost=clamp(1-(s.until-s.t)/.64,0,1)
    c.shadowBlur=8+boost*12;c.shadowColor=color
    c.translate(x,z);c.rotate(-a);c.beginPath();c.moveTo(0,0);c.arc(0,0,34,Math.PI/2-w/2,Math.PI/2+w/2);c.closePath();fill(color,f+boost*.16);stroke(color,.08+boost*.12)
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
    // Draw true compass wall markers (N/S/E/W) unrotated for real Zikel orientation practice.
    c.save()
    c.rotate(-a)
    c.font='700 0.82px Inter, Arial, sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='rgba(235, 220, 255, 0.72)'
    c.fillText('KUZEY',0,-11.05)
    c.fillText('GÜNEY',0,11.05)
    c.fillText('BATI',-10.65,0)
    c.fillText('DOĞU',10.65,0)
    c.restore()
    break
   }
   case 'ray':{
    c.rotate(a);c.translate(o.k,0)
    const ready=clamp((o.u-.36)/1.2,0,1),lit=o.u>=1.8&&o.u<3.94
    if(o.u>=3.94)break
    const top=lit?o.front:12
    c.beginPath();c.rect(-w,-12,2*w,24);fill('#300e56',.19+ready*.38)
    stroke('rgba(223,154,255,'+(.32+ready*.48)+')',.045)
    if(lit){
     c.beginPath();c.rect(-w,top,2*w,12-top);fill('#ae40de',.52);stroke('#ffdaff',.078)
     c.beginPath()
     for(let j=top;j<=12;j+=.14)c.lineTo(.088*Math.sin(clock*26+j*21)+.055*Math.sin(j*46-clock*29),j)
     stroke('#f059ff',.2);stroke('#ffefff',.059)
    }
    halo(c,0,top,1.6,'#ef6aff',.5+.45*ready)
    arc(0,top,.26);fill('#fff4ff',.95)
    if(o.u>1.05)objects({kind:'bolt',x:o.k*Math.cos(a)-top*Math.sin(a),z:o.k*Math.sin(a)+top*Math.cos(a),age:.21+.13*Math.sin(clock*18+o.k)})
    break
   }
   case 'boundary':{
    c.setLineDash([.33,.23]);arc(0,0,o.final);stroke('#ffeac8',.055);c.setLineDash([])
    arc(0,0,r);c.rect(-13,-13,26,26)
    const rim=c.createRadialGradient(0,0,r-.01,0,0,12.2)
    rim.addColorStop(0,'#ffadfff0');rim.addColorStop(.12,'#c338f5bb');rim.addColorStop(1,'#430868ed')
    c.fillStyle=rim;c.fill('evenodd')
    arc(0,0,r);stroke('#fff5ff',.1)
    for(let i=0;i<120;i++){
     const v=i*2.4+clock*.23,d=r+(.5+.5*Math.sin(i*45+clock*1.1))*(12-r)
     arc(Math.sin(v)*d,Math.cos(v)*d,.036+.02*Math.sin(i));fill('#fbd3ff',.76)
    }
    break
   }
   case 'spoke':
    c.rotate(-a);c.beginPath();c.moveTo(0,1);c.lineTo(0,7.6);stroke('#db74ff',.14)
    c.beginPath();c.moveTo(-.36,5.2);c.lineTo(0,5.7);c.lineTo(.36,5.2);stroke('#fff4ff',.11)
    break
   case 'pizza':{
    c.translate(x,z);c.rotate(-a)
    const start=Math.PI/2+w/2,end=Math.PI*2.5-w/2
    const sector=(l,h,d)=>{c.beginPath();c.moveTo(0,0);c.arc(0,0,d,l,h);c.closePath()}
    sector(end,start+tau,32);fill('#5ee3bf',.21);stroke('#aaffe8',.13)
    sector(start,end,32);fill('#611b94',.56);stroke('#ff99ff',.12)
    c.save();c.clip()
    const power=o.power,impact=o.hot
    const rr=2+power*25
    const pulse=c.createRadialGradient(0,0,0,0,0,rr)
    pulse.addColorStop(0,'#7013cc4f');pulse.addColorStop(.75,'#cb45ff6e');pulse.addColorStop(1,'#ffbfffaa')
    arc(0,0,rr);fill(pulse,.96);stroke('#ffcdfc',.13)
    for(let j=0;j<18;j++){
     const v=start+(end-start)*j/18
     c.beginPath();c.moveTo(0,0);c.lineTo(32*Math.cos(v),32*Math.sin(v));stroke('#ffb2ff69',.052)
     if(impact){
      c.beginPath()
      for(let d=1;d<27;d+=.35)c.lineTo(d*Math.cos(v)+.3*Math.sin(d*14+j+clock*18),d*Math.sin(v))
      stroke('#fff2ff',.087)
     }
    }
    if(impact){c.fillStyle='#ec91ff66';c.fillRect(-40,-40,80,80)}
    c.restore()
    for(const v of [start,end]){
     c.beginPath();c.moveTo(0,0);c.lineTo(32*Math.cos(v),32*Math.sin(v));stroke('#ff8bff',.25);stroke('#ffefff',.091)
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
   case 'tile':
    c.beginPath();c.rect(x-w,z-w,w*2,w*2);fill(color,f);stroke('#ffe1ff',.11)
    break
   case 'grid':
    for(let i=-10;i<=10;i+=4)for(let j=-10;j<=10;j+=4){
     let found=o.dest?.x===i&&o.dest.z===j
     let used=o.tiles.some(q=>q.x===i&&q.z===j)
     c.beginPath();c.rect(i-2,j-2,4,4)
     fill(found?'#63ffe1':used?'#ed4058':'#966bef',found?.6:used?.46:.19)
     stroke(found?'#efffff':'#f3bfff',found?.23:.055)
     if(found)objects({kind:'safe',x:i,z:j,c:'#63ffe1'})
    }
    // Classic 1-2-3-4 AION 2 raid markers on inner Bingo quadrants for callout orientation.
    c.font='700 1.05px Inter, Arial, sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    for(const [mx,mz,lbl] of [[-6,-6,'1'],[6,-6,'2'],[-6,6,'3'],[6,6,'4']]){
     arc(mx,mz,.78);fill('#0c081a',.55);stroke('#ffe6a6',.07)
     c.fillStyle='#ffe8ad';c.fillText(lbl,mx,mz+.05)
    }
    break
   default:objects(o)
  }
  c.restore()
 }
 arc(s.p.x,s.p.z,.66);stroke(s.aura||cyan,.09)
 if(s.block||s.aura){arc(s.p.x,s.p.z,1.08);stroke(s.aura||'#ffc676',.13)}
 c.restore()
}
export function arena(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.1,320)
 const bg=new T.Mesh(new T.CylinderGeometry(108,108,164,64,1,true),new T.MeshBasicMaterial({map:skyMap(),side:T.BackSide,fog:false}))
 bg.renderOrder=-6;scene.add(bg)
 scene.background=new T.Color(0x060f1e)
 scene.fog=new T.FogExp2('#152d43',.013)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const sun=new T.DirectionalLight('#ffebc7',2.55)
 sun.castShadow=true
 sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:68})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00025;sun.shadow.normalBias=.023;sun.shadow.radius=2.1
 sun.position.set(-14,20,-12)
 const back=new T.DirectionalLight('#afcaff',2.15)
 back.position.set(8,7,10)
 const temple=ruins()
 // Clear scenery depth before drawing the play surface at any camera angle.
 temple.renderOrder=-5
 scene.add(new T.HemisphereLight('#dae8ff','#996244',1.01),sun,back,temple)
 const clear=new T.Mesh(new T.PlaneGeometry(.1,.1),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
 clear.renderOrder=-4;clear.frustumCulled=false;clear.onBeforeRender=()=>renderer.clearDepth()
 scene.add(clear)
 const ground=floorMap(),magic=astral(scene),defend=defenses(scene,magic.clock)
 ground.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
 const floors=[new T.CircleGeometry(12,128),new T.PlaneGeometry(24,24)].map((geo,i)=>{
  const f=new T.Mesh(geo,new T.MeshStandardMaterial({map:ground,bumpMap:ground,bumpScale:.092,roughness:.48,metalness:.25}))
  if(i){f.material.color.set('#324975');f.material.roughness=.53;f.material.bumpScale=.019}
  f.receiveShadow=true;f.rotation.x=-Math.PI/2
  scene.add(f)
  const rim=i?new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:'#ffd2fc'})):new T.Mesh(new T.TorusGeometry(11.94,.068,8,144),new T.MeshBasicMaterial({color:'#ffe1b1'}))
  f.add(rim)
  const plinth=part(f,i?'box':'column',dark,0,0,-1.54,i?24:12,3,i?24:12)
  plinth.rotation.x=Math.PI/2
  return f
 })
 const fog=texture(128,128,c=>halo(c,64,64,64,'#ffffff'))
 function glow(g,x,y,z,color,w,p=.8){
  const m=new T.Sprite(new T.SpriteMaterial({map:fog,color,transparent:true,opacity:p,depthWrite:false,blending:T.AdditiveBlending}))
  g.add(m);m.position.set(x,y,z);m.scale.set(w,w,1);return m
 }
 const dragon=wyrm(),boss=dragon.g,player=knight()
 for(let s of [-1,1])glow(dragon.neck,s*.51,.22,1.17,'#df42ff',1.11,.88)
 const flame=glow(dragon.neck,0,-.47,1.93,'#b534ff',2.8,.6)
 glow(boss,0,2,0,'#a13dff',8,.32)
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
   part(g,waveGeo,'!#ffdcff',0,.12,0,1).rotation.x=Math.PI/2
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:250},(_,i)=>[Math.sin(i*2.4),Math.random()**3*.65,Math.cos(i*2.4)]).flat(),3))
   g.add(new T.Points(geo,new T.PointsMaterial({size:.06,color:'#fce8ff'})))
  }else if(kind==='storm'){
   for(let j=0;j<2;j++){
    const m=new T.Mesh(new T.CylinderGeometry(1.68-j*.37,.23+j*.17,4.35,37,16,true),magic.vortex)
    m.position.y=2.15;m.rotation.z=j?.09:-.09;g.add(m)
   }
   glow(g,0,.35,0,'#c266ff',3,.7)
  }else if(kind==='ally'){
   const npc=copies.clone();npc.scale.setScalar(.84);npc.rotation.y=Math.PI;g.add(npc)
   glow(g,0,1.21,0,'#ffffff',1.8,.51)
  }else if(kind==='orb'||kind==='eye'){
   const m=part(g,'ball','!#ffffff',0,0,0,.52)
   m.material=m.material.clone()
   glow(g,0,0,0,'#ffffff',3)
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
   g.children[1].material.color.set(o.c)
  }
  if(k==='orb'||k==='eye'){
   g.position.y=k==='eye'?3:orbHeight(o.left)
   g.children[0].material.color.set(o.c||'#ff3b56')
   g.children[1].material.color.set(o.c||'#ff3b56')
   const tube=g.userData.tube
   tube.visible=k==='orb';tube.position.y=-g.position.y/2
   const scale=k==='orb'?o.r/1.62:1
   tube.scale.set(scale,g.position.y,scale)
   tube.material.uniforms.tint.value.set(o.c||'#ff3b56')
   g.rotation.y=Math.sin(time*2)*.5
   for(let j=2;j<5;j++)g.children[j].rotation.z=time+j*2
  }
  if(k==='storm'){
   g.rotation.y=time*1.45
   const scale=o.scale
   const size=scale*(o.r||1.14)/1.14
   g.scale.set(size,.34+.66*scale,size)
  }
 }
 beacon.material=beacon.material.clone()
 const view={follow:true,yaw:0,zoom:1,tilt:0}
 let w=0,h=0,blend=0,tracking=new T.Vector3(),last=null
 function draw(s,preview,dt){
  time+=dt
  if(canvas.clientWidth!==w||canvas.clientHeight!==h){
   w=canvas.clientWidth;h=canvas.clientHeight
   renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  const close=preview&&!s.square&&s.id!=='daralma'&&s.id!=='hortum'
  const tactical=s.raid||s.board||s.id==='zikel'||s.id==='koruma'||['daralma','kanat','nefes'].includes(s.id)
  const follow=!tactical&&!preview&&view.follow
  const factor=(s.id==='daralma'?1.08:1)*Math.max(1,(close?1.18:s.square?1.23:1.14)/camera.aspect)*view.zoom
  const targetZoom=preview&&close?1:follow?(s.square?.53:.74):0
  const aim=follow?(s.square?.65:.81):0
  const focus=new T.Vector3(s.p.x*aim,.52,s.p.z*aim)
  if(last!==s){blend=targetZoom;tracking.copy(focus);last=s}
  blend=T.MathUtils.damp(blend,targetZoom,4.6,dt)
  tracking.lerp(focus,1-Math.exp(-dt*8))
  let distance=T.MathUtils.lerp(s.square?33:30,18.9,blend)*factor
  let pitch=clamp(T.MathUtils.lerp(s.square?.95:.83,.49,blend)+view.tilt,.24,1.48)
  let target=tracking.clone()
  target.z+=close?1.42:follow?-1.4:0
  target.y+=close?.27:0
  if(follow&&!s.square)distance-=4.4*blend
  camera.position.set(Math.sin(view.yaw)*Math.cos(pitch)*distance,Math.sin(pitch)*distance,Math.cos(view.yaw)*Math.cos(pitch)*distance).add(target)
  const shake=clamp(1-(s.t-s.lastHit)/.24,0,1)
  if(shake&&!reducedMotion){
   camera.position.x+=Math.sin(s.t*146)*shake*.22
   camera.position.y+=Math.cos(s.t*122)*shake*.2
  }
  camera.lookAt(target)
  magic.update(s,time,camera);defend(s)
  floors[0].visible=!s.square;floors[1].visible=s.square
  player.g.position.set(s.p.x,s.level,s.p.z)
  const turn=s.facing-player.g.rotation.y
  player.g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(preview?1:1-Math.exp(-22*dt))
  player.animate(time,s)
  player.g.rotation.x=s.evade?.54:s.moving?.12:0
  beacon.renderOrder=10;beacon.material.depthTest=false;beacon.material.transparent=true
  beacon.rotation.y=time*2
  beacon.material.color.set(s.aura||cyan)
  boss.visible=!s.board&&s.id!=='zikel'&&!s.hideBoss
  boss.scale.setScalar(s.square?.82:1)
  // Keep the player visible when a large wing passes in front of the camera.
  const nearest=new T.Line3(camera.position,player.g.position).closestPointToPoint(
    new T.Vector3(s.boss.x,2.3,s.boss.z),true,new T.Vector3())
  const occludes=nearest.y<5.2&&Math.hypot(nearest.x-s.boss.x,nearest.z-s.boss.z)<2.8&&nearest.distanceTo(player.g.position)>.45
  boss.traverse(m=>{
   if(!m.isMesh)return
   if(!m.userData.fade){
    m.material=m.material.clone()
    m.userData.fade=true
   }
   const faded=occludes&&!preview
   if(m.material.transparent!==faded){
    m.material.transparent=faded;m.material.opacity=faded?.32:1
    m.material.depthWrite=!faded;m.material.needsUpdate=true
   }
  })
  const t=s.t,nova=s.id==='patlama'
  const flight=nova?clamp(t*1.7,0,1)*clamp((s.blastEnd+.7-t)*1.6,0,1):0
  const lift=s.lift??flight*8
  const beating=s.hazards.some(o=>o.kind==='wave'&&o.r<2.4)
  const charge=s.windup??(s.hazards.some(o=>o.kind==='cone')?clamp(1-(s.until-s.t)/.72,0,1):0)
  boss.position.set(s.boss.x,.01+lift,s.boss.z-3*flight)
  boss.rotation.x=beating?.125:charge*-.09
  boss.scale.y*=1+charge*.065
  impact.visible=!!s.nova
  burstLight.intensity=impact.visible?196:0
  boss.rotation.y=s.turn??(s.id==='goz'?s.eye:0)
  dragon.animate(time,s)
  dragon.neck.rotation.x-=charge*.32
  dragon.wings.forEach((m,i)=>m.rotation.z+=(i?-1:1)*(charge*.24+(lift>0?.24*Math.sin(s.t*9):0)))
  if(s.wing)dragon.wings.forEach((m,i)=>m.rotation.z+=s.wing*(i?.36:.52))
  dragon.neck.rotation.x-=flight*.23
  flame.material.opacity=.44+.16*Math.sin(time*3.3)+.53*charge
  flame.scale.setScalar(2.7+charge*2.9)
  const breath=s.hazards.find(o=>o.kind==='sweep'&&o.live)
  breathBeam.visible=!!breath
  if(breath){
   const mouth=dragon.neck.localToWorld(new T.Vector3(0,-.47,1.93))
   const target=new T.Vector3(breath.k*breath.side,.15,1)
   breathBeam.position.lerpVectors(mouth,target,.5)
   breathBeam.scale.y=mouth.distanceTo(target)
   breathBeam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),mouth.sub(target).normalize())
  }
  light.intensity=beating?108:32+64*charge
  stars.rotation.y=time*.012;stars.position.y=Math.sin(time*.34)*1.5
  for(let k in pool){used[k]=0;for(let m of pool[k])m.visible=false}
  warnings(field.image.getContext('2d'),s,objects,time,preview);field.needsUpdate=true
  renderer.render(scene,camera)
 }
 return {draw,view,reset(){Object.assign(view,{yaw:0,zoom:1,tilt:0})}}
}
