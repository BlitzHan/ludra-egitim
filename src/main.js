import './style.css'
import {raid,raid2,fullRaid,raidModes} from './raid'
import {arena} from './arena'
import {Session,clamp} from './sim'
import {drills} from './tempo'
import {lessons,clock,videoURL} from './lessons'
import {createShotCaller} from './voice'
import {createRotation} from './rotation'
import {computeScore,fetchScores,submitScore,cleanName} from './board'
import {CURRENT_VERSION,PATCH_NOTES} from './changelog'
import {createElement,CircleCheck,Eye,Flame,Tornado,Swords,Waves,Grid2X2,Grid3X3,Wind,ScanLine,Shrink,Expand,Play,CircleHelp,Maximize,Minimize,Volume2,VolumeX,Settings2,Zap,ArrowRight,RotateCcw,Pause,Menu,X,ExternalLink,Diamond,CirclePlay,Orbit,Eclipse,ShieldPlus,Mouse,ChevronDown,Clock3,Feather,Layers,Megaphone,Sparkles,Crown,Trophy,ScrollText} from 'lucide'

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
const shotCaller=createShotCaller()
const rotation=createRotation()
let prefs={follow:true,sound:false,voice:false,rotation:false,tank:false,hints:true,speed:1,stats:{},pressure:true,pressureStats:{},nick:'',seenVersion:''}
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
function voiceIcon(){
 setIcon('#voiceBtn',Megaphone,prefs.voice?'Sesli raid çağrısını kapat':'Sesli raid çağrısını aç (Shot-Caller)')
 $('#voiceBtn').classList.toggle('on',!!prefs.voice)
}
function rotIcon(){
 setIcon('#rotBtn',Sparkles,prefs.rotation?'1-4 Rotasyon antrenmanını kapat':'1-4 Rotasyon antrenmanını aç')
 $('#rotBtn').classList.toggle('on',!!prefs.rotation)
}
soundIcon();voiceIcon();rotIcon()
$('#audio').onclick=()=>{prefs.sound=!prefs.sound;soundIcon();save();beep(580)}
$('#voiceBtn').onclick=()=>{
 prefs.voice=!prefs.voice;voiceIcon();save()
 if(prefs.voice)shotCaller.update('FAZ 2',0,true)
 else shotCaller.reset()
}
$('#rotBtn').onclick=()=>{
 prefs.rotation=!prefs.rotation;rotIcon();save()
 if(mode==='play')renderHotbar(session)
}
setIcon('#menu',Menu);setIcon('#settings',Settings2);setIcon('#close',X)
setIcon('#full',Maximize);setIcon('#pause',Pause)
$('#warm').insertAdjacentHTML('afterbegin',icon(Flame,17))
$('#boardBtn').insertAdjacentHTML('afterbegin',icon(Trophy,16))
$('#patchBtn').innerHTML=icon(ScrollText,13)+CURRENT_VERSION
$('#patchBtn').title='Yama notları ('+CURRENT_VERSION+')'
$('#patchBtn').classList.toggle('fresh',prefs.seenVersion!==CURRENT_VERSION)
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
$('#raid').insertAdjacentHTML('afterbegin',icon(Swords,14))
$('#raid2').insertAdjacentHTML('afterbegin',icon(Layers,14))
$('#fullraid').insertAdjacentHTML('afterbegin',icon(Crown,16))
for(const [sel,target] of [['#raid',raid],['#raid2',raid2],['#fullraid',fullRaid]]){
 $(sel).onclick=()=>{document.body.classList.remove('open');if(lesson===target)prepare()}
}
function nav(){
 $('#raid').classList.toggle('selected',lesson===raid)
 $('#raid2').classList.toggle('selected',lesson===raid2)
 $('#fullraid').classList.toggle('selected',lesson===fullRaid)
 const completed=lessons.filter(l=>progress()[l.id]?.wins).length
 $('#count').textContent=completed+' / '+lessons.length
 $('#done').style.width=100*completed/lessons.length+'%'
 $('nav').innerHTML=[1,2].map(phase=>'<div class="phase">'+icon(Diamond,10)+' FAZ '+phase+'<i></i></div>'+lessons.filter(l=>l.phase===phase).map(l=>{
  const stat=progress()[l.id]
  const pct=stat?.tries?Math.round(100*stat.wins/stat.tries):null
  const badge=pct!==null?'<span class="rate '+(pct<70?'cold':'warm')+'">%'+pct+'</span>':''
  return '<a href="#/'+l.id+'" '+(lesson===l?'aria-current="page"':'')+'>'+icon(symbols[l.i],18)+l.name+'<span class="end">'+badge+(stat?.wins?icon(CircleCheck,15):'<i></i>')+'</span></a>'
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
 lesson=raidModes.find(r=>r.id===id)||lessons.find(l=>l.id===id)||fullRaid
 if(id&&lesson.id!==id)history.replaceState(null,'','#/'+lesson.id)
 if(lastRoute!==lesson.id)warm=null
 lastRoute=lesson.id
 dialog.close()
 if(document.fullscreenElement)document.exitFullscreen()
 game.classList.remove('wide')
 title();nav();prepare()
}
function title(){
 $('#index').innerHTML=lesson===raid?'FAZ 1 · 3 DALGA · 60 SANİYE':lesson===raid2?'FAZ 2 · DUVAR ARENASI · 68 SANİYE':lesson===fullRaid?'TAM BASKIN · FAZ 1 → FAZ 2 · 108 SANİYE':'FAZ '+lesson.phase+' <i></i> MEKANİK '+num(lesson.i+1)
 $('h1').textContent=lesson.name
 document.title=lesson.name+' · Ludra Eğitim Arenası'
 $('#reference').href=videoURL(lesson.video)
 $('#reference').innerHTML=icon(CirclePlay,18)+'<span>Video</span> '+clock(lesson.video)+icon(ExternalLink,13)
 $('#reference').title='Chanter kaydında bu anı aç'
}
function release(){keys.clear();joystick=null;drag=null;$('#pad span').style.transform=''}
function prepare(){
 release()
 shotCaller.reset();rotation.reset()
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
 shotCaller.reset();rotation.reset()
 setMode('play');updateHUD(session);renderHotbar(session);beep(540)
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
 $('#bossbar').hidden=!(mode==='play'&&session.raid)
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
  const goal=session.raid?(session.tank&&lesson===raid?'Kırmızı küreyi blokla. Üç canla 60 saniye dayan.':lesson.goal):session.tank?'Kırmızı küre inerken Q ile blokla.'+(lesson.id==='kule-halka'?' İki halkayı da atla.':''):lesson.goal
  const focus=session.raid?(session.tank&&lesson===raid?'Kırmızı küreyi blokla. Pençeden sonra mor daireden çık. Son iki dönüşte halkayı atla.':(lesson.pressureGoal||lesson.goal)):session.tank?'Kırmızıya hizalan. Küreye dokunurken blokla.'+(lesson.id==='kule-halka'?' İki halkayı da atla.':''):drills[lesson.id][1]
  prompt.innerHTML='<p>'+(session.pressure?focus:goal)+'</p><div class="buttons"></div>'
  add(icon(Play,17)+'Antrenmana başla <kbd>↵</kbd>',()=>start())
 }else if(mode==='paused'){
  prompt.innerHTML='<h2>Duraklatıldı</h2><div class="buttons"></div>'
  add(icon(Play)+'Devam et',pause);add('Baştan başla',()=>start(true),'secondary')
 }else{
  const fail=session.reason,last=warm&&warm.index===warm.list.length-1
  const result=session.raid?(fail?'Baskın sona erdi':'Baskını geçtin'):last?'Isınma tamamlandı':fail?'Tekrar dene':'Başarılı'
  const avgJump=session.jumpMs.length?Math.round(session.jumpMs.reduce((a,b)=>a+Math.abs(b),0)/session.jumpMs.length):null
  const rotSnap=prefs.rotation?rotation.snapshot(session.t):null
  const extras=[
   avgJump!==null?'Ort. zıplama sapması ±'+avgJump+' ms':'',
   rotSnap&&rotSnap.casts?'Rotasyon %'+rotSnap.uptime+' ('+rotSnap.casts+' yetenek)':''
  ].filter(Boolean).join(' · ')
  prompt.innerHTML='<h2>'+result+'</h2><p>'+(last?warm.wins+' / '+warm.list.length+' mekanik başarılı. '+(fail||''):fail||lesson.name+' tamamlandı. '+st.tries+' denemede '+st.wins+' başarı.')+(extras?' · '+extras:'')+'</p><div class="buttons"></div>'
  if(session.raid){
   const missed=session.log.filter(a=>a.error).map(a=>a.label)
   const survived=Math.min(lesson.length,session.t)
   const cleared=!fail
   const score=computeScore({
    survivedSec:survived,cleared,livesLeft:session.life,bestStreak:session.best,
    avgJumpMs:avgJump,rotationUptime:rotSnap&&rotSnap.casts?rotSnap.uptime:null,
    tempo:session.pressure?'pressure':'learning'
   })
   prompt.querySelector('p').textContent=survived.toFixed(1)+' sn · En iyi seri '+session.best+(extras?' · '+extras:'')+' · '+(missed.length?missed.join(' / '):'Kusursuz tur')
   const box=document.createElement('div')
   box.className='submit-box'
   box.innerHTML='<span class="score-pill">'+score+' puan</span><input id="nickInput" maxlength="24" placeholder="Oyuncu adın (örn. BlitzHan)" value="'+(prefs.nick||'').replace(/"/g,'&quot;')+'"><button class="primary" id="sendScore">Skoru gönder</button><div class="submit-msg" id="sendMsg"></div>'
   prompt.insertBefore(box,prompt.querySelector('.buttons'))
   const sendBtn=box.querySelector('#sendScore')
   const nickEl=box.querySelector('#nickInput')
   const msgEl=box.querySelector('#sendMsg')
   const doSubmit=async()=>{
    const nick=cleanName(nickEl.value)
    if(nick.length<2){msgEl.className='submit-msg err';msgEl.textContent='En az 2 karakterlik ad gir.';nickEl.focus();return}
    prefs.nick=nick;save()
    sendBtn.disabled=true;sendBtn.textContent='Gönderiliyor...'
    msgEl.className='submit-msg';msgEl.textContent=''
    try{
     await submitScore({
      player_name:nick,mode:lesson.id,tempo:session.pressure?'pressure':'learning',
      role:session.tank?'tank':'dps',cleared,survived_sec:survived,lives_left:session.life,
      best_streak:session.best,avg_jump_ms:avgJump,
      rotation_uptime:rotSnap&&rotSnap.casts?rotSnap.uptime:null,score
     })
     sendBtn.textContent='Kaydedildi ✓'
     msgEl.textContent='Skor online liderlik tablosuna eklendi!'
    }catch(err){
     sendBtn.disabled=false;sendBtn.textContent='Skoru gönder'
     msgEl.className='submit-msg err';msgEl.textContent=err.message||'Bağlantı hatası'
    }
   }
   sendBtn.onclick=doSubmit
   nickEl.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doSubmit()}}
   if(warm&&!last){
    add('Sıradaki '+icon(ArrowRight),()=>{
     warm.index++;lesson=warm.list[warm.index];lastRoute=lesson.id
     history.replaceState(null,'','#/'+lesson.id);title();nav();prepare()
    })
   }else if(last){
    add('Antrenmana dön',()=>{warm=null;prepare()})
    add('Yeni ısınma',()=>beginWarm('weekly'),'secondary')
   }else{
    add(icon(RotateCcw)+'Aynı düzen',()=>start(true))
    add('Yeni düzen '+icon(ArrowRight),()=>{prepare();start()},'secondary')
    add(icon(Trophy,16)+'Skorboard',()=>openBoard(lesson.id,session.pressure?'pressure':'learning'),'secondary')
   }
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
function beginWarm(kind='weekly'){
 const list=[...lessons]
 let chosen
 if(kind==='weekly'){
  // Prioritize cold/low-win-rate mechanics + core wipe mechanics, then end with a Raid pull.
  const stats=progress()
  const score=l=>{
   const st=stats[l.id]
   const rate=st?.tries?st.wins/st.tries:-.1
   const wipeBoost=['halka','kule-halka','zikel','kanat','nefes','koruma'].includes(l.id)?-.18:0
   return rate+wipeBoost+Math.random()*.08
  }
  chosen=list.sort((a,b)=>score(a)-score(b)).slice(0,5)
  chosen.push(Math.random()>.45?raid2:raid)
 }else{
  for(let i=list.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[list[i],list[k]]=[list[k],list[i]]}
  chosen=list.slice(0,5)
 }
 warm={list:chosen,index:0,wins:0}
 lesson=warm.list[0];lastRoute=lesson.id
 history.replaceState(null,'','#/'+lesson.id);title();nav();dialog.close();prepare()
}
function modal(name,html,wide=false){
 if(mode==='play')pause()
 dialog.classList.toggle('wide-dialog',wide)
 dialog.querySelector('h2').textContent=name
 $('#content').innerHTML=html
 dialog.showModal()
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function openBoard(initMode,initTempo){
 let bMode=initMode||(session?.raid?lesson.id:'tam-baskin')
 let bTempo=initTempo||(prefs.pressure?'pressure':'learning')
 const modeNames=[['tam-baskin','Tam Baskın'],['baskin','Faz 1'],['baskin-2','Faz 2']]
 modal('Online Liderlik Tablosu','<div class="board-bar"><div class="board-tabs" id="bModes">'+modeNames.map(([id,lbl])=>'<button data-m="'+id+'">'+lbl+'</button>').join('')+'</div><div class="spacer"></div><div class="board-tabs" id="bTempos"><button data-t="pressure">Baskın Temposu</button><button data-t="learning">Öğrenme</button></div><button class="secondary" id="bRefresh" style="height:31px;padding:0 10px;margin:0;font-size:12px">Yenile</button></div><div class="board-wrap" id="bBody"><div class="board-empty">Yükleniyor...</div></div>',true)
 const load=async()=>{
  for(const b of $('#bModes').children)b.classList.toggle('on',b.dataset.m===bMode)
  for(const b of $('#bTempos').children)b.classList.toggle('on',b.dataset.t===bTempo)
  $('#bBody').innerHTML='<div class="board-empty">Skorlar yükleniyor...</div>'
  try{
   const rows=await fetchScores(bMode,bTempo,30)
   if(!rows.length){
    $('#bBody').innerHTML='<div class="board-empty">Bu modda henüz kayıtlı skor yok. İlk skoru sen gönder!</div>'
    return
   }
   const me=cleanName(prefs.nick).toLowerCase()
   $('#bBody').innerHTML='<table class="board-table"><thead><tr><th>#</th><th>Oyuncu</th><th>Puan</th><th>Süre</th><th>Can</th><th>Seri</th><th>Zıplama / Rot.</th></tr></thead><tbody>'+rows.map((r,i)=>{
    const isMe=me&&r.player_name.toLowerCase()===me
    const extra=[r.avg_jump_ms!=null?'±'+r.avg_jump_ms+'ms':'',r.rotation_uptime!=null?'%'+r.rotation_uptime:''].filter(Boolean).join(' · ')||'—'
    return '<tr'+(isMe?' class="me"':'')+'><td class="rank '+(i<3?'r'+(i+1):'')+'">'+(i+1)+'</td><td>'+esc(r.player_name)+'<span class="role-tag '+(r.role==='tank'?'tank':'')+'">'+(r.role==='tank'?'Tank':'DPS')+'</span>'+(r.cleared?'<span class="clear-ok" title="Tamamlandı">✓</span>':'')+'</td><td class="pts">'+r.score+'</td><td>'+Number(r.survived_sec).toFixed(1)+' sn</td><td>'+'♥'.repeat(Math.max(0,r.lives_left))+'</td><td>'+r.best_streak+'</td><td>'+extra+'</td></tr>'
   }).join('')+'</tbody></table>'
  }catch(err){
   $('#bBody').innerHTML='<div class="board-empty">Skorboard yüklenemedi: '+esc(err.message||err)+'</div>'
  }
 }
 $('#bModes').onclick=e=>{const b=e.target.closest('button');if(b){bMode=b.dataset.m;load()}}
 $('#bTempos').onclick=e=>{const b=e.target.closest('button');if(b){bTempo=b.dataset.t;load()}}
 $('#bRefresh').onclick=load
 load()
}
$('#boardBtn').onclick=()=>openBoard()
$('#patchBtn').onclick=()=>{
 prefs.seenVersion=CURRENT_VERSION;save()
 $('#patchBtn').classList.remove('fresh')
 modal('Yama Notları','<div class="patch-list">'+PATCH_NOTES.map((p,i)=>'<article class="patch-card'+(i===0?' latest':'')+'"><div class="patch-head"><span class="patch-ver">'+esc(p.version)+'</span><span class="patch-title">'+esc(p.title)+'</span><span class="patch-date">'+esc(p.date)+'</span></div><ul>'+p.items.map(it=>'<li>'+esc(it)+'</li>').join('')+'</ul></article>').join('')+'</div>',true)
}
$('#close').onclick=()=>dialog.close()
$('#warm').onclick=()=>{
 modal('Haftalık Ludra Isınması','<p>Haftada bir girilen Ludra öncesi soğuk elleri açmak için zayıf/kritik 5 mekanik + 1 canlı baskın simülasyonu veya rastgele 5 mekanik seç.</p><div class="warmOpts"><button class="primary" id="warmWeekly">Haftalık Isınma (5 kritik + Baskın) '+icon(ArrowRight)+'</button><button class="secondary" id="warmRand">Rastgele 5 mekanik</button></div>')
 $('#warmWeekly').onclick=()=>beginWarm('weekly')
 $('#warmRand').onclick=()=>beginWarm('random')
}
$('#guide').onclick=()=>{
 const {rules,pressure}=session
 const seconds=v=>String(v).replace('.',',')
 const note=pressure?(session.raid?(lesson.pressureGuide||raid.pressureGuide):drills[lesson.id][1]):''
 const extra=pressure?' Q’yu basılı tutmak bloğu yenilemez. Yeniden bloklamak için bırakıp tekrar bas.':''
 const guide=pressure?(lesson.pressureGuide||lesson.guide):lesson.guide
 modal(lesson.name,'<p>'+guide+'</p>'+(note&&note!==guide?'<h3>Baskın temposu</h3><p>'+note+'</p>':'')+
  '<h3>Kontroller</h3><p>WASD veya yön tuşlarıyla hareket et. Boşluk ile zıpla. Shift ile kaçış '+seconds(rules.dash)+' saniyede yenilenir. Q ile '+seconds(rules.block)+' saniyeye kadar blokla. Blok sonrası '+seconds(rules.rest)+' saniye dinlen.'+extra+' 1–4 tuşlarıyla opsiyonel rotasyon çalışabilir, sağ tık sürükleyerek AION 2 gibi kamerayı çevirebilirsin. R aynı düzeni başlatır. P duraklatır.</p><small>Normal mod için bağımsız çalışma. Süreler ve mesafeler yaklaşık değerlerdir. Kesim kaydı Onlyou’ya aittir.</small>')
}
$('#settings').onclick=()=>{
 modal('Ayarlar','<label>Karakteri takip et<input id="follow" type="checkbox" '+(prefs.follow?'checked':'')+'></label><small>Alanı bütünüyle görmen gereken derslerde kamera geniş açıda kalır.</small><label>Tank rolü<input id="role" type="checkbox" '+(prefs.tank?'checked':'')+'></label><small>Baskın simülasyonlarında ve iki küre dersinde kırmızı küreyi blokla. Rol değişikliği dersi sıfırlar.</small><label>Sesli raid çağrısı (Shot-Caller)<input id="voiceSet" type="checkbox" '+(prefs.voice?'checked':'')+'></label><small>Mekanikler gelmeden Türkçe sesli uyarı ("Double jump!", "Zikel güney!", "Pasta sağ!") verir.</small><label>1–4 Rotasyon antrenmanı<input id="rotSet" type="checkbox" '+(prefs.rotation?'checked':'')+'></label><small>Mekaniklerden kaçarken 1–4 yetenek tuşlarına basarak gerçek raid el alışkanlığı ve uptime çalış.</small><label>Anlık ipuçları<input id="hints" type="checkbox" '+(prefs.hints?'checked':'')+'></label><small>Kapalıyken yalnızca kalan süre gösterilir.</small><button class="secondary" id="resetView">Kamerayı sıfırla</button>')
 $('#follow').onchange=e=>{scene.view.follow=prefs.follow=e.target.checked;save()}
 $('#role').onchange=e=>{prefs.tank=e.target.checked;save();prepare()}
 $('#voiceSet').onchange=e=>{prefs.voice=e.target.checked;voiceIcon();save();if(!prefs.voice)shotCaller.reset()}
 $('#rotSet').onchange=e=>{prefs.rotation=e.target.checked;rotIcon();save()}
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
 if(dialog.open||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)||e.altKey||e.metaKey||e.ctrlKey)return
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
 if(mode==='play'){
  if(prefs.rotation&&/^Digit[1-4]$/.test(k)){
   const res=rotation.cast(Number(k[5])-1,session.t)
   if(res)beep(res.best?680:490,.06)
  }
  keys.add(k)
 }
})
window.addEventListener('keyup',e=>keyUp(e.code))
document.addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))e.target.closest('button').blur()})
canvas.oncontextmenu=e=>e.preventDefault()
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
function renderHotbar(s){
 const dashCd=Math.max(0,s.nextDash-s.t)
 const blockCd=s.block?0:Math.max(0,s.blockReady-s.t)
 const blockRem=s.block?Math.max(0,s.rules.block-(s.t-s.blockStart)):0
 const parts=[]
 if(prefs.rotation){
  const snap=rotation.snapshot(s.t)
  for(const sk of snap.skills){
   const cd=Math.max(sk.cdLeft,sk.gcdLeft)
   parts.push('<div class="slot'+(sk.recommended?' rec':'')+(sk.flashed?' flash':'')+'"><span class="k">'+sk.key+'</span><span class="n">'+sk.name+'</span>'+(cd>0?'<span class="cd">'+cd.toFixed(1)+'</span>':'')+'</div>')
  }
  parts.push('<div class="slot sep"></div>')
  $('#uptime').textContent='Rotasyon %'+snap.uptime
 }else{
  $('#uptime').textContent=''
 }
 const air=s.level>.05
 parts.push('<div class="slot'+(air?' active':'')+'"><span class="k">SPC</span><span class="n">Zıpla</span></div>')
 parts.push('<div class="slot'+(s.evade?' active':'')+'"><span class="k">SHF</span><span class="n">Kaçış</span>'+(dashCd>0?'<span class="cd">'+dashCd.toFixed(1)+'</span>':'')+'</div>')
 parts.push('<div class="slot'+(s.block?' active':'')+'"><span class="k">Q</span><span class="n">'+(s.block?blockRem.toFixed(1)+'s':'Blok')+'</span>'+(blockCd>0?'<span class="cd">'+blockCd.toFixed(1)+'</span>':'')+'</div>')
 $('#hotbar').innerHTML=parts.join('')
}
function updateHUD(s){
 const last=s.log.at(-1)
 const justHit=last&&s.t-last.t<.86
 const guard=s.block?s.rules.block-s.t+s.blockStart:s.blockReady-s.t
 $('#guard').textContent=guard>0?(s.block?'Blok ':'Bekle ')+guard.toFixed(1)+' sn':s.pressure&&s.heldGuard?'Bloğu bırak':''
 $('#chain').textContent=s.streak>1?s.streak+' seri':''
 const stage=s.raidKind===1?'  ·  '+Math.min(3,1+Math.floor(s.t/20))+' / 3':s.raidKind===3?(s.t<40?'  ·  FAZ 1':'  ·  FAZ 2'):s.raidKind===2?'  ·  FAZ 2':''
 $('#health').textContent=s.raid?'♥'.repeat(Math.max(0,s.life))+'♡'.repeat(Math.max(0,s.maxLife-s.life))+stage:''
 if(s.raid&&s.bossHp!==null){
  const hp=Math.max(0,Math.min(100,s.bossHp))
  $('#bosshp').textContent=Math.ceil(hp)+'%'
  $('#bossfill').style.width=hp+'%'
 }
 $('#feedback').textContent=justHit?last.label:''
 $('#feedback').classList.toggle('bad',!!last?.error)
 $('#feedback').style.opacity=justHit?Math.min(1,(.86-s.t+last.t)*5):0
 $('#pulse').style.opacity=clamp(1-(s.t-s.lastHit)/.42,0,1)
 const left=s.until-s.t
 if(s.msg!==s.prevMsg){
  s.prevMsg=s.msg;s.castStart=s.t;s.rang=false
  shotCaller.update(s.msg,s.t,prefs.voice)
 }
 if(left<=.42&&left>0&&!s.rang){
  s.rang=true;beep(272,.13)
 }
 const timed=prefs.hints&&s.until<s.length&&left>0
 $('#cue').textContent=prefs.hints?s.msg+(timed?' · '+left.toFixed(1)+' sn':''):lesson.name
 $('#cue').classList.toggle('urgent',timed&&left<.65)
 $('#timebar').style.width=100*clamp(prefs.hints?(s.t-s.castStart)/Math.max(.01,s.until-s.castStart):s.t/s.length,0,1)+'%'
 $('#timer').textContent=Math.max(0,s.length-s.t).toFixed(1)+' sn'
 renderHotbar(s)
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
