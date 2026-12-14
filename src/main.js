import './style.css'
import {raid} from './raid'
import {arena} from './arena'
import {Session,clamp} from './sim'
import {drills} from './tempo'
import {lessons,clock,videoURL} from './lessons'
import {createElement,CircleCheck,Eye,Flame,Tornado,Swords,Waves,Grid2X2,Grid3X3,Wind,ScanLine,Shrink,Expand,Play,CircleHelp,Maximize,Minimize,Volume2,VolumeX,Settings2,Zap,ArrowRight,RotateCcw,Pause,Menu,X,ExternalLink,Diamond,CirclePlay,Orbit,Eclipse,ShieldPlus,Mouse,ChevronDown,Clock3,Feather,Layers} from 'lucide'

const $=s=>document.querySelector(s)
const icon=(data,size=18)=>createElement(data,{width:size,height:size,'stroke-width':1.7,'aria-hidden':'true'}).outerHTML
const symbols=[Waves,Orbit,Shrink,Eye,Zap,Expand,Tornado,Grid3X3,ScanLine,Layers,Eclipse,Wind,Flame,Grid2X2,Feather,ShieldPlus]
const num=n=>String(n).padStart(2,'0')
const game=$('#game'),dialog=$('dialog'),prompt=$('#prompt'),canvas=$('canvas')
const keys=new Set()
// Keep short taps until the simulation consumes the next frame.
function keyUp(k){
 if(!['Space','ShiftLeft','ShiftRight'].includes(k))keys.delete(k)
}
let lesson,session,mode,scene,previous=0,ctx,joystick,drag,warm=null,lastRoute=''
let prefs={follow:true,sound:false,tank:false,hints:true,speed:1,stats:{},pressure:true,pressureStats:{}}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('ludra-v1')))}catch{}
// Existing progress belongs to the original learning exercises, not to the new rules.
function progress(){return prefs.pressure?prefs.pressureStats:prefs.stats}
function save(){try{localStorage.setItem('ludra-v1',JSON.stringify(prefs))}catch{}}
function beep(hz,duration=.1){
 if(!prefs.sound||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 const gain=ctx.createGain(),tone=ctx.createOscillator()
 tone.frequency.value=hz;tone.type='sine';tone.connect(gain);gain.connect(ctx.destination)
 gain.gain.value=.085;gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration)
 tone.start();tone.stop(ctx.currentTime+duration)
}
function setIcon(id,data,title){
 const el=$(id);el.innerHTML=icon(data,19)
 if(title)el.setAttribute('aria-label',title)
 el.title=el.getAttribute('aria-label')
}
function soundIcon(){setIcon('#audio',prefs.sound?Volume2:VolumeX,prefs.sound?'Sesi kapat':'Sesi aç')}
soundIcon()
$('#audio').onclick=()=>{prefs.sound=!prefs.sound;soundIcon();save();beep(580)}
setIcon('#menu',Menu);setIcon('#settings',Settings2);setIcon('#close',X)
setIcon('#full',Maximize);setIcon('#pause',Pause)
$('#warm').insertAdjacentHTML('afterbegin',icon(Flame,17))
$('#guide').insertAdjacentHTML('afterbegin',icon(CircleHelp,17))
$('#speedLabel').insertAdjacentHTML('afterbegin',icon(Clock3,15))
$('#speedLabel').insertAdjacentHTML('beforeend',icon(ChevronDown,14))
$('#tempoLabel').insertAdjacentHTML('afterbegin',icon(Swords,15))
$('#tempoLabel').insertAdjacentHTML('beforeend',icon(ChevronDown,14))
$('#tempo').value=prefs.pressure?'pressure':'learning'
$('#tempo').onchange=e=>{
 prefs.pressure=e.target.value==='pressure'
 save();e.target.blur()
 warm=null;nav();prepare()
}
$('#speed').value=String(prefs.speed).replace(/^0\./,'.')
$('#speed').onchange=e=>{prefs.speed=Number(e.target.value);save();e.target.blur()}
$('footer').innerHTML=[['W A S D','Hareket'],['Space','Zıpla'],['Shift','Kaçış'],['Q','Blok'],['R','Tekrar'],['mouse','Kamera']].map(([key,label])=>'<span>'+(key==='mouse'?icon(Mouse,17):key.split(' ').map(k=>'<kbd>'+k+'</kbd>').join(''))+' '+label+'</span>').join('')
$('#raid').insertAdjacentHTML('afterbegin',icon(Swords,17))
$('#raid').onclick=()=>{document.body.classList.remove('open');if(lesson===raid)prepare()}
function nav(){
 $('#raid').classList.toggle('selected',lesson===raid)
 const completed=lessons.filter(l=>progress()[l.id]?.wins).length
 $('#count').textContent=completed+' / '+lessons.length
 $('#done').style.width=100*completed/lessons.length+'%'
 $('nav').innerHTML=[1,2].map(phase=>'<div class="phase">'+icon(Diamond,10)+' FAZ '+phase+'<i></i></div>'+lessons.filter(l=>l.phase===phase).map(l=>{
  const stat=progress()[l.id]
  return '<a href="#/'+l.id+'" '+(lesson===l?'aria-current="page"':'')+'>'+icon(symbols[l.i],18)+l.name+'<span class="end">'+(stat?.wins?icon(CircleCheck,15):'<i></i>')+'</span></a>'
 }).join('')).join('')
 const a=$('nav [aria-current]')
 if(a&&a.offsetParent)a.scrollIntoView({block:'nearest'})
}
$('#menu').onclick=()=>{if(mode==='play')pause();document.body.classList.add('open')}
$('#scrim').onclick=()=>document.body.classList.remove('open')
$('nav').onclick=e=>{
 if(e.target.closest('a')){
  document.body.classList.remove('open')
  if(e.target.closest('a').hash===location.hash){warm=null;prepare()}
 }
}
function route(){
 const id=location.hash.slice(2)
 lesson=id==='baskin'?raid:lessons.find(l=>l.id===id)||lessons[0]
 if(id&&lesson.id!==id)history.replaceState(null,'','#/'+lesson.id)
 if(lastRoute!==lesson.id)warm=null
 lastRoute=lesson.id
 dialog.close()
 if(document.fullscreenElement)document.exitFullscreen()
 game.classList.remove('wide')
 title();nav();prepare()
}
function title(){
 $('#index').innerHTML=lesson===raid?'FAZ 1 · 3 DALGA · 60 SANİYE':'FAZ '+lesson.phase+' <i></i> MEKANİK '+num(lesson.i+1)
 $('h1').textContent=lesson.name
 document.title=lesson.name+' · Ludra Eğitim Arenası'
 $('#reference').href=videoURL(lesson.video)
 $('#reference').innerHTML=icon(CirclePlay,18)+'<span>Video</span> '+clock(lesson.video)+icon(ExternalLink,13)
 $('#reference').title='Chanter kaydında bu anı aç'
}
function release(){keys.clear();joystick=null;drag=null;$('#pad span').style.transform=''}
function prepare(){
 release()
 session=new Session(lesson,prefs.tank,Math.random,null,prefs.pressure)
 scene?.reset();setMode('ready')
}
function change(id){
 if(location.hash==='#/'+id){route();return}
 location.hash='/'+id
}
function start(replay=false){
 if(replay)session=new Session(lesson,prefs.tank,Math.random,session.plan,prefs.pressure)
 release()
 setMode('play');updateHUD(session);beep(540)
}
function setMode(next){
 mode=next;game.dataset.mode=mode
 game.dataset.tempo=session.pressure?'pressure':'learning'
 $('#tempoLabel').hidden=mode==='play'||mode==='paused'||!!warm
 $('#count').title=session.pressure?'Baskın temposu başarıları':'Öğrenme başarıları'
 game.classList.toggle('northBoss',session.square&&!session.board&&session.id!=='zikel')
 $('footer span:nth-child(3) kbd').textContent='Shift'
 $('#pause').hidden=mode!=='play'
 $('#cast').hidden=mode!=='play'
 const st=progress()[lesson.id]||{tries:0,wins:0}
 $('#status').innerHTML='<i></i>'+(warm?'Isınma · '+(warm.index+1)+' / '+warm.list.length:mode==='ready'?'Ön izleme':mode==='play'?'Antrenman':mode==='paused'?'Duraklatıldı':'Tur sonu')+(st.tries?'<span>'+st.wins+' / '+st.tries+' başarılı</span>':'')
 prompt.innerHTML=''
 const add=(html,fn,cls='primary')=>{
  const el=document.createElement('button');el.className=cls;el.innerHTML=html;el.onclick=fn
  prompt.querySelector('.buttons').append(el)
 }
 $('#dash').textContent='Kaç'
 if(mode==='play')return
 if(mode==='ready'){
  const goal=session.raid?(session.tank?'Kırmızı küreyi blokla. Üç canla 60 saniye dayan.':lesson.goal):session.tank?'Kırmızı küre inerken Q ile blokla.'+(lesson.id==='kule-halka'?' İki halkayı da atla.':''):lesson.goal
  const focus=session.raid?(session.tank?'Kırmızı küreyi blokla. Pençeden sonra mor daireden çık. Son iki dönüşte halkayı atla.':raid.pressureGoal):session.tank?'Kırmızıya hizalan. Küreye dokunurken blokla.'+(lesson.id==='kule-halka'?' İki halkayı da atla.':''):drills[lesson.id][1]
  prompt.innerHTML='<p>'+(session.pressure?focus:goal)+'</p><div class="buttons"></div>'
  add(icon(Play,17)+'Antrenmana başla <kbd>↵</kbd>',()=>start())
 }else if(mode==='paused'){
  prompt.innerHTML='<h2>Duraklatıldı</h2><div class="buttons"></div>'
  add(icon(Play)+'Devam et',pause);add('Baştan başla',()=>start(true),'secondary')
 }else{
  const fail=session.reason,last=warm&&warm.index===warm.list.length-1
  const result=session.raid?(fail?'Baskın sona erdi':'Baskını geçtin'):last?'Isınma tamamlandı':fail?'Tekrar dene':'Başarılı'
  prompt.innerHTML='<h2>'+result+'</h2><p>'+(last?warm.wins+' / '+warm.list.length+' mekanik başarılı. '+(fail||''):fail||lesson.name+' tamamlandı. '+st.tries+' denemede '+st.wins+' başarı.')+'</p><div class="buttons"></div>'
  if(session.raid){
   const missed=session.log.filter(a=>a.error).map(a=>a.label)
   prompt.querySelector('p').textContent=Math.min(60,session.t).toFixed(1)+' sn · En iyi seri '+session.best+' · '+(missed.length?missed.join(' / '):'Kusursuz tur')
   add(icon(RotateCcw)+'Aynı düzen',()=>start(true))
   add('Yeni düzen '+icon(ArrowRight),()=>{prepare();start()},'secondary')
   return
  }
  const again=()=>{if(last)warm=null;start(true)}
  const nextLesson=()=>{
   if(warm){
    warm.index++
    lesson=warm.list[warm.index];lastRoute=lesson.id
    history.replaceState(null,'','#/'+lesson.id);title();nav();prepare()
   }else change(lessons[(lesson.i+1)%lessons.length].id)
  }
  if(last){add('Antrenmana dön',()=>{warm=null;prepare()});add('Yeni tur',beginWarm,'secondary')}
  else if(warm){add('Sıradaki '+icon(ArrowRight),nextLesson)}
  else{
   add(icon(RotateCcw)+'Aynı düzen',again)
   add('Yeni düzen',()=>{prepare();start()},'secondary')
   add('Sıradaki '+icon(ArrowRight),nextLesson,'secondary')
  }
 }
}
function pause(){
 if(mode==='play'){release();setMode('paused')}
 else if(mode==='paused')setMode('play')
}
$('#pause').onclick=pause
function finish(){
 const stat=progress()[lesson.id]??={wins:0,tries:0}
 stat.tries++
 if(!session.reason){stat.wins++;if(warm)warm.wins++;beep(840,.45)}else beep(145,.5)
 save();nav();release();setMode('result')
}
function beginWarm(){
 const list=[...lessons]
 for(let i=list.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[list[i],list[k]]=[list[k],list[i]]}
 warm={list:list.slice(0,5),index:0,wins:0}
 lesson=warm.list[0];lastRoute=lesson.id
 history.replaceState(null,'','#/'+lesson.id);title();nav();dialog.close();prepare()
}
function modal(name,html){
 if(mode==='play')pause()
 dialog.querySelector('h2').textContent=name
 $('#content').innerHTML=html
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
$('#warm').onclick=()=>{
 modal('Isınma turu','<p>Beş rastgele mekanik çalış. Her biri için tek hakkın var. Tur sonunda kaçını geçtiğini göreceksin.</p><button class="primary">Turu hazırla '+icon(ArrowRight)+'</button>')
 $('#content button').onclick=beginWarm
}
$('#guide').onclick=()=>{
 const {rules,pressure}=session
 const seconds=v=>String(v).replace('.',',')
 const note=pressure?(session.raid?raid.pressureGuide:drills[lesson.id][1]):''
 const extra=pressure?' Q’yu basılı tutmak bloğu yenilemez. Yeniden bloklamak için bırakıp tekrar bas.':''
 const guide=pressure?(lesson.pressureGuide||lesson.guide):lesson.guide
 modal(lesson.name,'<p>'+guide+'</p>'+(note&&note!==guide?'<h3>Baskın temposu</h3><p>'+note+'</p>':'')+
  '<h3>Kontroller</h3><p>WASD veya yön tuşlarıyla hareket et. Boşluk ile zıpla. Shift ile kaçış '+seconds(rules.dash)+' saniyede yenilenir. Q ile '+seconds(rules.block)+' saniyeye kadar blokla. Blok sonrası '+seconds(rules.rest)+' saniye dinlen.'+extra+' R aynı düzeni başlatır. P duraklatır.</p><p>Kamerayı sürükleyerek döndür, tekerlekle yakınlaştır. Çift tıklayarak sıfırla. Dokunmatik ekranda sol kolu ve sağdaki düğmeleri kullan.</p><small>Normal mod için bağımsız çalışma. Süreler ve mesafeler yaklaşık değerlerdir. Kesim kaydı Onlyou’ya aittir.</small>')
}
$('#settings').onclick=()=>{
 modal('Ayarlar','<label>Karakteri takip et<input id="follow" type="checkbox" '+(prefs.follow?'checked':'')+'></label><small>Alanı bütünüyle görmen gereken derslerde kamera geniş açıda kalır.</small><label>Tank rolü<input id="role" type="checkbox" '+(prefs.tank?'checked':'')+'></label><small>Baskın simülasyonunda ve iki küre dersinde kırmızı küreyi blokla. Rol değişikliği dersi sıfırlar.</small><label>Anlık ipuçları<input id="hints" type="checkbox" '+(prefs.hints?'checked':'')+'></label><small>Kapalıyken yalnızca kalan süre gösterilir.</small><p>Öğrenme eski düzendir. Baskın temposunda zaman ve alan toleransı daha düşüktür. İlerlemen her zorluk için bu tarayıcıda ayrı saklanır.</p><button class="secondary" id="resetView">Kamerayı sıfırla</button>')
 $('#follow').onchange=e=>{scene.view.follow=prefs.follow=e.target.checked;save()}
 $('#role').onchange=e=>{prefs.tank=e.target.checked;save();prepare()}
 $('#hints').onchange=e=>{prefs.hints=e.target.checked;save()}
 $('#resetView').onclick=()=>{scene?.reset();dialog.close()}
}
function wideIcon(){
 let large=!!document.fullscreenElement||game.classList.contains('wide')
 setIcon('#full',large?Minimize:Maximize,large?'Tam ekrandan çık':'Tam ekran')
}
$('#full').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(game.classList.contains('wide'))game.classList.remove('wide')
 else try{await game.requestFullscreen()}catch{game.classList.add('wide')}
 wideIcon()
}
document.addEventListener('fullscreenchange',wideIcon)
window.addEventListener('blur',()=>{release();if(mode==='play')pause()})
window.addEventListener('hashchange',route)
window.addEventListener('keydown',e=>{
 if(dialog.open||e.target.tagName==='SELECT'||e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.code
 if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(k==='Escape'){document.body.classList.remove('open');game.classList.remove('wide');wideIcon();if(mode==='play')pause();return}
 if(k==='KeyP')pause()
 if(k==='Enter'){
  if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
  e.preventDefault();prompt.querySelector('.primary')?.click()
 }
 if(k==='KeyR'&&!warm)start(true)
 if(mode==='play')keys.add(k)
})
window.addEventListener('keyup',e=>keyUp(e.code))
document.addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))e.target.closest('button').blur()})
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY}}
canvas.onpointermove=e=>{
 if(!drag||!scene)return
 scene.view.yaw-=(e.clientX-drag.x)*.007
 scene.view.tilt=clamp(scene.view.tilt+(e.clientY-drag.y)*.005,-.36,.68)
 drag={x:e.clientX,y:e.clientY}
}
canvas.onlostpointercapture=()=>drag=null
canvas.ondblclick=()=>scene?.reset()
canvas.onwheel=e=>{e.preventDefault();if(scene)scene.view.zoom=clamp(scene.view.zoom+e.deltaY*.001,.65,1.48)}
for(const el of document.querySelectorAll('[data-k]')){
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys.add(el.dataset.k)}
 el.onlostpointercapture=()=>keyUp(el.dataset.k)
}
const pad=$('#pad')
function movePad(e){
 const r=pad.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,z=e.clientY-r.y-r.height/2
 const n=Math.max(1,Math.hypot(x,z)/30)
 joystick={x:x/n,z:z/n}
 $('#pad span').style.transform='translate('+x/n+'px,'+z/n+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);movePad(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))movePad(e)}
pad.onlostpointercapture=()=>{joystick=null;$('#pad span').style.transform=''}
function input(){
 const held=(...names)=>names.some(k=>keys.has(k))
 let x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),z=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
 if(joystick&&Math.hypot(joystick.x,joystick.z)>5){x=joystick.x;z=joystick.z}
 const a=scene.view.yaw,c=Math.cos(a),s=Math.sin(a)
 const action={x:c*x+s*z,z:c*z-s*x,jump:held('Space'),dash:held('ShiftLeft','ShiftRight'),block:held('KeyQ')}
 keys.delete('Space');keys.delete('ShiftLeft');keys.delete('ShiftRight')
 return action
}
function impactSound(low){
 if(!prefs.sound||!ctx)return
 const osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.connect(gain);gain.connect(ctx.destination)
 const now=ctx.currentTime
 osc.type='triangle'
 osc.frequency.setValueAtTime(low?154:480,now)
 osc.frequency.exponentialRampToValueAtTime(low?32:117,now+.19)
 gain.gain.setValueAtTime(low?.22:.09,now)
 gain.gain.exponentialRampToValueAtTime(.0001,now+.31)
 osc.start();osc.stop(now+.32)
}
function updateHUD(s){
 const last=s.log.at(-1)
 const justHit=last&&s.t-last.t<.86
 const guard=s.block?s.rules.block-s.t+s.blockStart:s.blockReady-s.t
 $('#guard').textContent=guard>0?(s.block?'Blok ':'Bekle ')+guard.toFixed(1)+' sn':s.pressure&&s.heldGuard?'Bloğu bırak':''
 $('#chain').textContent=s.streak>1?s.streak+' seri':''
 $('#health').textContent=s.raid?'♥'.repeat(s.life)+'♡'.repeat(3-s.life)+'  ·  '+Math.min(3,1+Math.floor(s.t/20))+' / 3':''
 $('#feedback').textContent=justHit?last.label:''
 $('#feedback').classList.toggle('bad',!!last?.error)
 $('#feedback').style.opacity=justHit?Math.min(1,(.86-s.t+last.t)*5):0
 $('#pulse').style.opacity=clamp(1-(s.t-s.lastHit)/.42,0,1)
 const left=s.until-s.t
 if(s.msg!==s.prevMsg){
  s.prevMsg=s.msg;s.castStart=s.t;s.rang=false
 }
 if(left<=.42&&left>0&&!s.rang){
  s.rang=true;beep(272,.13)
 }
 const timed=prefs.hints&&s.until<s.length&&left>0
 $('#cue').textContent=prefs.hints?s.msg+(timed?' · '+left.toFixed(1)+' sn':''):lesson.name
 $('#cue').classList.toggle('urgent',timed&&left<.65)
 $('#timebar').style.width=100*clamp(prefs.hints?(s.t-s.castStart)/Math.max(.01,s.until-s.castStart):s.t/s.length,0,1)+'%'
 $('#timer').textContent=Math.max(0,s.length-s.t).toFixed(1)+' sn'
}
function frame(now){
 let dt=Math.min(.12,(now-previous)/1000)
 previous=now
 if(mode==='play'){
  const action=input()
  let step=dt*prefs.speed
  const jump=session.jump,events=session.log.length,dash=session.dash
  while(step>0&&!session.done){
   session.step(Math.min(1/120,step),action)
   action.jump=action.dash=false
   step-=1/120
  }
  if(jump!==session.jump)beep(430)
  if(dash!==session.dash)impactSound(false)
  if(session.log.length>events){
   const entry=session.log.at(-1)
   if(entry.error)impactSound(true)
   else beep(598+Math.min(7,session.streak)*52,.16)
  }
  updateHUD(session)
  if(session.done)finish()
  const cooldown=Math.max(0,session.nextDash-session.t)
  $('#dash').textContent=cooldown>0?cooldown.toFixed(1):'Kaç'
  $('footer span:nth-child(3) kbd').textContent=cooldown>0?cooldown.toFixed(1):'Shift'
 }
 const bearing=scene.view.yaw
 $('#north').hidden=Math.abs(bearing) < .06
 $('#north span').style.transform='rotate('+(-bearing)+'rad)'
 scene.draw(session,mode==='ready',mode==='play'?dt*prefs.speed:mode==='ready'?dt:0)
 requestAnimationFrame(frame)
}
route()
try{
 scene=arena(canvas)
 scene.view.follow=prefs.follow
 requestAnimationFrame(frame)
}catch(e){
 console.error(e)
 prompt.innerHTML='<h2>3B arena açılamadı</h2><p>WebGL 2 destekli bir tarayıcıda donanım hızlandırmayı açıp sayfayı yenile.</p>'
}
