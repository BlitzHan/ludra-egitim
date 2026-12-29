import './style.css'
import {raid,starts,fightLength,create,drillOf} from './raid'
import {modes,compare,variant,clip,clipURL,statKey} from './modes'
import {arena} from './arena'
import {clamp} from './sim'
import {solve} from './bot'
import {nearestSafe} from './escape'
import {lessons,clock} from './lessons'
import {createElement,CircleCheck,Eye,Flame,Tornado,Swords,Waves,Grid2X2,Grid3X3,Wind,ScanLine,Shrink,Expand,Play,CircleHelp,Maximize,Minimize,Volume2,VolumeX,Settings2,Zap,ArrowRight,RotateCcw,Pause,Menu,X,ExternalLink,Diamond,CirclePlay,Orbit,Eclipse,ShieldPlus,Mouse,ChevronDown,Clock3,Feather,Layers,ListChecks,CircleX,PawPrint,CloudHail,Plus,SquareDashed,Hand,ScanEye,CloudLightning} from 'lucide'

const $=s=>document.querySelector(s)
const icon=(data,size=18)=>createElement(data,{width:size,height:size,'stroke-width':1.7,'aria-hidden':'true'}).outerHTML
const symbols={halka:Waves,pence:PawPrint,sacilan:CloudHail,kule:Orbit,daralma:Shrink,goz:Eye,darbe:Zap,patlama:Expand,hortum:Tornado,hac:Plus,bingo:Grid3X3,cokus:SquareDashed,el:Hand,nefes:Flame,okuma:ScanEye,zikel:ScanLine,'kule-halka':Layers,kanat:Feather,yildirim:CloudLightning,renk:Eclipse,firtina:Wind,'bingo-2':Grid2X2,koruma:ShieldPlus}
const num=n=>String(n).padStart(2,'0')
const game=$('#game'),dialog=$('dialog'),prompt=$('#prompt'),canvas=$('canvas')
const keys=new Set()
// Keep short taps until the simulation consumes the next frame.
function keyUp(k){
 if(!['Space','ShiftLeft','ShiftRight'].includes(k))keys.delete(k)
}
let lesson,session,mode,scene,previous=0,ctx,joystick,drag,run=null,lastRoute=''
let demo=false,rest=0,wait=0,shown=0,locked=false
const lit={}
let prefs={mode:'normal',from:'faz1',cam:'takip',help:'yazi',sound:false,tank:false,speed:1,stats:{}}
try{
 const saved=JSON.parse(localStorage.getItem('ludra-v1'))||{}
 if(saved.follow===false)saved.cam??='genis'
 if(saved.hints===false)saved.help??='ezber'
 delete saved.follow;delete saved.hints
 Object.assign(prefs,saved)
}catch{}
if(!modes[prefs.mode])prefs.mode='normal'
if(!starts(prefs.mode).some(s=>s.id===prefs.from))prefs.from='faz1'
const statOf=id=>prefs.stats[statKey(id,prefs.mode)]
const fresh=plan=>create(lesson,prefs.tank,Math.random,plan||(lesson===raid?{from:prefs.from}:null),prefs.mode)
const minutes=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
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
$('#speed').value=prefs.speed
$('#speed').onchange=e=>{prefs.speed=Number(e.target.value);save();e.target.blur()}
$('footer').innerHTML=[['W A S D','Hareket'],['Space','Zıpla'],['Shift','Kaçış'],['Q','Blok'],['R','Tekrar'],['mouse','Kamera']].map(([key,label])=>'<span>'+(key==='mouse'?icon(Mouse,17):key.split(' ').map(k=>'<kbd>'+k+'</kbd>').join(''))+' '+label+'</span>').join('')
$('#raid').insertAdjacentHTML('afterbegin',icon(Swords,17))
$('#phases').insertAdjacentHTML('afterbegin',icon(ListChecks,17))
$('#phases').onclick=()=>{
 document.body.classList.remove('open')
 modal('Faz provası','<p>Mekanikler dövüşteki sırayla, ara vermeden gelir. Vurulursan tur durmaz. Sonunda nerede vurulduğunu görürsün.</p><div class="picks"><button class="primary" data-p="1">Faz 1</button><button class="primary" data-p="2">Faz 2</button><button class="secondary" data-p="0">İki faz</button></div>')
 for(const b of document.querySelectorAll('#content [data-p]'))b.onclick=()=>{
  const phase=Number(b.dataset.p)
  beginRun({auto:true,name:phase?'Faz '+phase+' provası':'İki faz provası',list:lessons.filter(l=>!phase||l.phase===phase)})
 }
}
$('#demo button').onclick=()=>start()
$('#raid').onclick=()=>{document.body.classList.remove('open');if(lesson===raid)prepare()}
for(const b of document.querySelectorAll('[data-mode-pick]'))b.onclick=()=>{
 if(prefs.mode===b.dataset.modePick)return
 prefs.mode=b.dataset.modePick;save();run=null;title();nav();prepare()
}
function nav(){
 $('#raid').classList.toggle('selected',lesson===raid)
 $('#raid small').textContent=Math.round(fightLength(prefs.mode)/60)+' dk'
 for(const b of document.querySelectorAll('[data-mode-pick]'))b.setAttribute('aria-pressed',b.dataset.modePick===prefs.mode)
 const completed=lessons.filter(l=>statOf(l.id)?.wins).length
 $('#count').textContent=completed+' / '+lessons.length
 $('#done').style.width=100*completed/lessons.length+'%'
 $('nav').innerHTML=[1,2].map(phase=>'<div class="phase">'+icon(Diamond,10)+' FAZ '+phase+'<i></i></div>'+lessons.filter(l=>l.phase===phase).map(l=>{
  const stat=statOf(l.id),other=variant(l.id,prefs.mode)
  return '<a href="#/'+l.id+'" '+(lesson===l?'aria-current="page"':'')+'>'+icon(symbols[l.id],18)+l.name+(other?'<em title="'+other.note+'">'+modes[prefs.mode].name+'</em>':'')+'<span class="end">'+(stat?.wins?icon(CircleCheck,15):'<i></i>')+'</span></a>'
 }).join('')).join('')
 const a=$('nav [aria-current]')
 if(a&&a.offsetParent)a.scrollIntoView({block:'nearest'})
}
$('#menu').onclick=()=>{if(mode==='play')pause();document.body.classList.add('open')}
$('#scrim').onclick=()=>document.body.classList.remove('open')
$('nav').onclick=e=>{
 if(e.target.closest('a')){
  document.body.classList.remove('open')
  if(e.target.closest('a').hash===location.hash){run=null;prepare()}
 }
}
function route(){
 const id=location.hash.slice(2)
 lesson=id==='baskin'?raid:lessons.find(l=>l.id===id)||lessons[0]
 if(id&&lesson.id!==id)history.replaceState(null,'','#/'+lesson.id)
 if(lastRoute!==lesson.id)run=null
 lastRoute=lesson.id
 dialog.close()
 if(document.fullscreenElement)document.exitFullscreen()
 game.classList.remove('wide')
 title();nav();prepare()
}
function title(){
 $('#index').innerHTML=modes[prefs.mode].name.toUpperCase()+' <i></i> '+(lesson===raid?'İKİ FAZ <i></i> '+Math.round(fightLength(prefs.mode)/60)+' DAKİKA':'FAZ '+lesson.phase+' <i></i> MEKANİK '+num(lesson.i+1))
 $('h1').textContent=lesson.name
 document.title=lesson.name+' · Ludra Eğitim Arenası'
 const cut=clip(lesson,prefs.mode)
 $('#reference').hidden=!cut
 if(!cut)return
 $('#reference').href=clipURL(cut)
 $('#reference').innerHTML=icon(CirclePlay,18)+'<span>'+modes[cut.mode].name+' kesim</span> '+clock(cut.sec)+icon(ExternalLink,13)
 $('#reference').title=modes[cut.mode].name+' kesim videosunda bu anı aç'
}
function release(){keys.clear();joystick=null;drag=null;$('#pad span').style.transform=''}
function prepare(){
 release();demo=false
 session=fresh()
 scene?.reset();setMode('ready')
}
function change(id){
 if(location.hash==='#/'+id){route();return}
 location.hash='/'+id
}
function start(replay=false){
 if(replay||demo||mode!=='ready')session=fresh(session.plan)
 demo=false
 release()
 setMode('play');updateHUD(session);beep(540);lock()
}
// The solver from the tests plays the drill, then hands over whenever the player is ready.
function startDemo(){
 if(run)run=null
 release();demo=true;rest=0
 session=fresh()
 setMode('play');updateHUD(session)
}
function resume(){
 if(performance.now()-shown<450||!session.resume())return
 release();setMode('play');beep(540);lock()
}
function lock(){
 if(prefs.cam!=='arkadan'||matchMedia('(pointer:coarse)').matches)return
 try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}
}
const first=text=>text.split('. ')[0].replace(/\.$/,'')+'.'
function setMode(next){
 mode=next;game.dataset.mode=mode
 if(mode!=='play'&&document.pointerLockElement)document.exitPointerLock()
 game.classList.toggle('northBoss',!session.raid&&session.fenced&&!session.board&&session.id!=='zikel')
 game.classList.toggle('fail',mode==='result'&&!!session.reason&&!session.raid&&!run?.auto)
 game.classList.toggle('report',mode==='result'&&(!!run?.auto||!!session.raid))
 $('footer span:nth-child(3) kbd').textContent='Shift'
 $('#pause').hidden=mode!=='play'||demo
 $('#cast').hidden=mode!=='play'
 $('#demo').hidden=mode!=='play'||!demo
 $('#demo span').textContent='Doğru çözümü izliyorsun'
 for(const el of document.querySelectorAll('footer kbd'))el.classList.remove('hot')
 const st=statOf(lesson.id)||{tries:0,wins:0}
 game.classList.toggle('fight',!!session.raid)
 $('#status').innerHTML='<i></i>'+modes[prefs.mode].name+' · '+(run?run.name+' · '+(run.index+1)+' / '+run.list.length:demo&&mode==='play'?'Gösterim':mode==='ready'?'Ön izleme':mode==='play'?'Antrenman':mode==='paused'?'Duraklatıldı':'Tur sonu')+(st.tries&&!run?'<span>'+st.wins+' / '+st.tries+' başarılı</span>':'')
 prompt.innerHTML=''
 const add=(html,fn,cls='primary')=>{
  const el=document.createElement('button');el.className=cls;el.innerHTML=html;el.onclick=fn
  prompt.querySelector('.buttons').append(el)
 }
 if(mode==='play')return
 if(mode==='ready'){
  if(session.raid){fightIntro(add);return}
  const other=variant(lesson.id,prefs.mode)
  const goal=session.tank?'Kırmızı küre inerken Q ile blokla.'+(lesson.id==='kule-halka'?' İki halkayı da atla.':''):other?.goal||lesson.goal
  if(run?.auto){
   prompt.innerHTML='<h2>'+lesson.name+'</h2><p>'+goal+'</p><div class="buttons"></div>'
   add('Hemen başla <kbd>↵</kbd>',()=>start(),'secondary')
   return
  }
  prompt.innerHTML=(other?'<p class="differs">'+other.note+'</p>':'')+'<p>'+goal+'</p><div class="buttons"></div>'
  add(icon(Play,17)+'Antrenmana başla <kbd>↵</kbd>',()=>start())
  add(icon(Eye,17)+'Önce göster <kbd>G</kbd>',startDemo,'secondary')
 }else if(mode==='paused'){
  prompt.innerHTML='<h2>Duraklatıldı</h2><div class="buttons"></div>'
  add(icon(Play)+'Devam et',pause);add('Baştan başla',()=>start(true),'secondary')
 }else if(run?.auto)report(add)
 else if(session.raid)fightReport(add)
 else{
  shown=performance.now()
  const fail=session.reason,slips=session.misses.length,last=run&&run.index===run.list.length-1
  const wins=run?.results.filter(r=>!r.misses.length).length
  const result=last?'Isınma tamamlandı':fail?'Vuruldun':slips?'Sonuna kadar geldin':'Başarılı'
  const done=slips?slips+' kez vuruldun. Temiz geçmek için baştan dene.':lesson.name+' tamamlandı. '+st.tries+' denemede '+st.wins+' başarı.'
  prompt.innerHTML='<h2>'+result+'</h2><p>'+(last?wins+' / '+run.list.length+' mekanik başarılı. '+(fail||''):fail||done)+'</p>'+(session.escape?'<p class="near">Mavi nokta en yakın güvenli yerdi.</p>':'')+'<div class="buttons"></div>'
  if(last){add('Antrenmana dön',()=>{run=null;prepare()});add('Yeni tur',beginWarm,'secondary')}
  else if(run)add('Sıradaki '+icon(ArrowRight),()=>{run.index++;openRun()})
  else{
   add(icon(RotateCcw)+'Tekrar dene <kbd>↵</kbd>',()=>start(true))
   if(session.canResume)add('Kaldığın yerden <kbd>Space</kbd>',resume,'secondary')
   if(fail||slips)add(icon(Eye,17)+'Nasıl yapılır <kbd>G</kbd>',startDemo,'secondary')
   else add('Sıradaki '+icon(ArrowRight),()=>change(lessons[(lesson.i+1)%lessons.length].id),'secondary')
  }
 }
}
// Where to begin, and what this difficulty changes.
function fightIntro(add){
 const col={easy:1,normal:2,hard:3}[prefs.mode]
 prompt.innerHTML='<div class="facts">'+compare.map(r=>'<span>'+r[0]+' <b>'+r[col]+'</b></span>').join('')+'</div><p>'+lesson.goal+'</p><div class="starts" role="group" aria-label="Başlangıç yeri"></div><div class="buttons"></div>'
 for(const s of starts(prefs.mode)){
  const b=document.createElement('button')
  b.innerHTML=s.name+' <small>%'+s.hp+'</small>';b.setAttribute('aria-pressed',s.id===prefs.from)
  b.onclick=()=>{prefs.from=s.id;save();prepare()}
  prompt.querySelector('.starts').append(b)
 }
 add(icon(Play,17)+'Dövüşe başla <kbd>↵</kbd>',()=>start())
 add(icon(Eye,17)+'Önce göster <kbd>G</kbd>',startDemo,'secondary')
}
function fightReport(add){
 const {hits,deaths,reason,clock:time}=session,groups=new Map()
 for(const h of hits){const g=groups.get(h.id)||{...h,n:0,down:0};g.n++;g.down+=h.lethal;groups.set(h.id,g)}
 const list=[...groups.values()].sort((a,b)=>b.down-a.down||b.n-a.n),left=Math.ceil(session.bossHp)
 prompt.innerHTML='<h2>'+(reason?'Dövüş bitti · Ludra %'+left:'Ludra düştü')+'</h2><p>'+modes[prefs.mode].name+' · '+minutes(time)+' · '+(hits.length?hits.length+' vuruş yedin, '+deaths+' kez düştün.':'Hiç vurulmadın.')+'</p><div class="rows"></div><div class="buttons"></div>'
 for(const g of list){
  const row=document.createElement('button')
  row.className='bad';row.innerHTML=icon(CircleX,16)+'<b>'+g.name+'</b><span>'+(g.n>1?g.n+' kez · ':'')+(g.down?'<i>düşürdü</i> · ':'')+first(g.reason)+'</span>'
  row.onclick=()=>change(drillOf(g.id).id)
  prompt.querySelector('.rows').append(row)
 }
 const near=starts(prefs.mode).filter(s=>session.stages.indexOf(s)<=session.stage).at(-1)
 if(reason&&near.id!=='faz1')add(icon(RotateCcw)+near.name+' bölümünden',()=>{session.plan.from=near.id;start(true)})
 add(icon(RotateCcw)+'Baştan',()=>{session.plan.from='faz1';start(true)},reason&&near.id!=='faz1'?'secondary':'primary')
 const drills=[...new Set(list.map(g=>drillOf(g.id)))]
 if(drills.length)add('Takıldıklarımı çalış',()=>beginRun({auto:true,name:'Tekrar',list:drills}),'secondary')
}
function report(add){
 const missed=run.results.filter(r=>r.misses.length),clean=run.results.length-missed.length
 prompt.innerHTML='<h2>'+clean+' / '+run.results.length+' temiz</h2><p>'+(missed.length?'Bir satıra bas, o mekaniği tek başına çalış.':'Hiç vurulmadan bitirdin.')+'</p><div class="rows"></div><div class="buttons"></div>'
 for(const r of run.results){
  const row=document.createElement('button'),n=r.misses.length
  row.className=n?'bad':'';row.innerHTML=icon(n?CircleX:CircleCheck,16)+'<b>'+r.lesson.name+'</b><span>'+(n?(n>1?n+' kez · ':'')+first(r.misses[0]):'')+'</span>'
  row.onclick=()=>{run=null;change(r.lesson.id)}
  prompt.querySelector('.rows').append(row)
 }
 const {name,list}=run
 if(missed.length)add('Takıldıklarımı tekrarla',()=>beginRun({auto:true,name:'Tekrar',list:missed.map(r=>r.lesson)}))
 add(icon(RotateCcw)+'Baştan',()=>beginRun({auto:true,name,list}),missed.length?'secondary':'primary')
}
function pause(){
 if(mode==='play'&&demo){prepare();return}
 if(mode==='play'){release();setMode('paused')}
 else if(mode==='paused'){setMode('play');lock()}
}
$('#pause').onclick=pause
function finish(){
 const stat=prefs.stats[statKey(lesson.id,prefs.mode)]??={wins:0,tries:0}
 // A fight counts from the first pull only.
 const clean=!session.reason&&!session.misses.length&&(!session.raid||session.plan.from==='faz1')
 // One attempt counts once, also when it continued after a hit.
 if(!session.counted)stat.tries++
 session.counted=true
 if(clean){stat.wins++;beep(840,.45)}else beep(145,.5)
 session.guide=null
 if(!session.raid)session.escape=nearestSafe(session)
 run?.results.push({lesson,misses:[...session.misses,session.reason].filter(Boolean)})
 save();nav();release()
 if(run?.auto&&run.index<run.list.length-1){run.index++;openRun()}
 else setMode('result')
}
function openRun(){
 lesson=run.list[run.index];lastRoute=lesson.id
 history.replaceState(null,'','#/'+lesson.id);title();nav();dialog.close();wait=run.index?1.9:3
 // Closing a dialog hands focus back to its button, which would swallow Enter.
 document.activeElement?.blur?.()
 prepare()
}
function beginRun(next){
 run={index:0,results:[],...next}
 openRun()
}
// Drills with the lowest success rate come first; untouched ones sit in the middle.
function beginWarm(){
 const weight=l=>{const st=statOf(l.id);return (st?.tries?1-st.wins/st.tries:.55)+Math.random()*.5}
 const list=lessons.map(l=>[weight(l),l]).sort((a,b)=>b[0]-a[0]).slice(0,5).map(a=>a[1])
 beginRun({name:'Isınma',list})
}
function modal(name,html){
 if(mode==='play')pause()
 dialog.querySelector('h2').textContent=name
 $('#content').innerHTML=html
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
$('#warm').onclick=()=>{
 modal('Isınma turu','<p>Beş mekanik çalış. En çok vurulduğun mekanikler öne gelir ve her biri için tek hakkın var. Tur sonunda kaçını geçtiğini göreceksin.</p><button class="primary">Turu hazırla '+icon(ArrowRight)+'</button>')
 $('#content button').onclick=beginWarm
}
const table=()=>'<table><thead><tr><th></th>'+Object.entries(modes).map(([k,m])=>'<th'+(k===prefs.mode?' class="on"':'')+'>'+m.name+'</th>').join('')+'</tr></thead><tbody>'+compare.map(r=>'<tr><th>'+r[0]+'</th>'+r.slice(1).map((v,i)=>'<td'+(Object.keys(modes)[i]===prefs.mode?' class="on"':'')+'>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
$('#guide').onclick=()=>modal(lesson.name,'<p>'+lesson.guide+'</p>'+(lesson===raid?'<h3>Modların farkı</h3>'+table():variant(lesson.id,prefs.mode)?'<p>'+variant(lesson.id,prefs.mode).note+'</p>':'')+'<h3>Kontroller</h3><p>WASD veya yön tuşlarıyla hareket et. Boşluk ile zıpla, Shift ile kaç, Q ile 1,5 saniyeye kadar blokla. Blok sonrası 0,68 saniye dinlen. R yeniden başlatır. P duraklatır. G doğru çözümü oynatır. Vurulduktan sonra Boşluk ile kaldığın yerden devam edebilirsin.</p><p>Kamerayı sürükleyerek döndür, tekerlekle yakınlaştır. Çift tıklayarak sıfırla. Dokunmatik ekranda sol kolu ve sağdaki düğmeleri kullan.</p><small>Süreler ve mesafeler videolardan ölçüldü, yaklaşıktır. Vuruşların götürdüğü can tahminidir. Kesim kayıtları StingKnight (Easy), Onlyou (Normal) ve ImWuzzy (Hard) kanallarına aittir.</small>')
const choice=(key,label,options,note)=>'<div class="choice"><b>'+label+'</b><div>'+options.map(([v,t])=>'<button data-key="'+key+'" data-v="'+v+'" aria-pressed="'+(prefs[key]===v)+'">'+t+'</button>').join('')+'</div><small>'+note+'</small></div>'
$('#settings').onclick=()=>{
 modal('Ayarlar',choice('cam','Kamera',[['genis','Kuş bakışı'],['takip','Takip'],['arkadan','Oyundaki gibi']],'Oyundaki gibi seçeneğinde kamera arkanda durur ve fareyle döner. Esc fareyi bırakır.')+choice('help','Yardım',[['ok','Yön oku'],['yazi','Yazı'],['ezber','Ezberden']],'Yön oku gideceğin yeri de gösterir. Yazı seçiliyken Normal ve Hard Tam Dövüş’te yalnızca saldırının adı ve süresi görünür, çünkü oyunda da ne yapacağın yazmaz. Ezberden seçeneğinde yalnızca ad kalır.')+'<label>Tank rolü<input id="role" type="checkbox" '+(prefs.tank?'checked':'')+'></label><small>Tam dövüşte ve iki küre dersinde kırmızı küreyi blokla. Rol değişikliği dersi sıfırlar.</small><p>İlerlemen bu tarayıcıda saklanır.</p><button class="secondary" id="resetView">Kamerayı sıfırla</button>')
 for(const b of document.querySelectorAll('#content [data-key]'))b.onclick=()=>{
  prefs[b.dataset.key]=b.dataset.v;save()
  for(const o of b.parentNode.children)o.setAttribute('aria-pressed',o===b)
  if(scene&&b.dataset.key==='cam'){scene.reset();scene.view.mode=prefs.cam}
 }
 $('#role').onchange=e=>{prefs.tank=e.target.checked;save();prepare()}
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
  e.preventDefault()
  if(demo&&mode==='play')start()
  else (prompt.querySelector('.primary')||prompt.querySelector('.buttons button'))?.click()
 }
 if(k==='KeyR'&&!run)start(true)
 if(k==='KeyG'&&!run&&(demo||mode!=='play')){demo&&mode==='play'?prepare():startDemo();return}
 if(k==='Space'&&mode==='result'&&!run)resume()
 if(mode==='play')keys.add(k)
})
window.addEventListener('keyup',e=>keyUp(e.code))
document.addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))e.target.closest('button').blur()})
document.addEventListener('pointerlockchange',()=>{
 const now=document.pointerLockElement===canvas
 if(locked&&!now&&mode==='play')pause()
 locked=now
})
document.addEventListener('mousemove',e=>{
 if(!locked||!scene)return
 scene.view.yaw-=e.movementX*.0032
 scene.view.tilt=clamp(scene.view.tilt+e.movementY*.0022,-.3,.68)
})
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
function updateBoss(s){
 const hp=s.bossHp,at=s.stages[s.stage],after=s.stages[s.stage+1]
 $('#bossbar em').textContent=modes[s.mode].name
 $('#bossbar span').textContent='%'+Math.ceil(hp)
 $('#bossbar .track div').style.width=hp+'%'
 $('#bossbar small').textContent=at.name+(after?' · %'+after.hp+' olunca '+after.name:'')
 if(s.stages!==s.ticks){
  s.ticks=s.stages
  for(const v of document.querySelectorAll('#bossbar .track i'))v.remove()
  for(const v of s.stages.slice(1))$('#bossbar .track').insertAdjacentHTML('beforeend','<i style="left:'+v.hp+'%"></i>')
 }
 $('#banner').textContent=s.down?'Yere düştün':s.clock<s.banner.until?s.banner.text:''
 $('#banner').classList.toggle('bad',s.down)
 $('#health b').style.width=s.hp+'%'
 $('#health').classList.toggle('low',s.hp<50)
 $('#health em').textContent=s.revives===Infinity?'Diriltme ∞':'Diriltme '+s.revives
}
function updateHUD(s){
 const last=s.log.at(-1),now=s.clock??s.t
 const justHit=last&&now-last.t<.86
 const guard=s.block?1.5-s.t+s.blockStart:s.blockReady-s.t
 $('#guard').textContent=guard>0?(s.block?'Blok ':'Bekle ')+guard.toFixed(1)+' sn':''
 $('#chain').textContent=s.streak>1&&!demo?s.streak+' seri':''
 $('#health').hidden=$('#bossbar').hidden=!s.raid
 if(s.raid)updateBoss(s);else $('#banner').textContent=''
 $('#feedback').textContent=justHit?last.label:''
 $('#feedback').classList.toggle('bad',!!last?.error)
 $('#feedback').style.opacity=justHit?Math.min(1,(.86-now+last.t)*5):0
 $('#pulse').style.opacity=clamp(1-(now-s.lastHit)/.42,0,1)
 const left=s.until-s.t
 if(s.msg!==s.prevMsg){
  s.prevMsg=s.msg;s.castStart=s.t;s.rang=false
 }
 if(left<=.42&&left>0&&!s.rang){
  s.rang=true;beep(272,.13)
 }
 const help=demo||prefs.help!=='ezber'
 const timed=help&&left>0
 const told=demo||prefs.help==='ok'||prefs.help==='yazi'&&!(s.raid&&s.mode!=='easy')
 $('#cue').textContent=told?s.msg:s.raid?s.castName:lesson.name
 $('#strike').textContent=timed?left.toFixed(1):''
 $('#cast').classList.toggle('urgent',timed&&left<.65)
 $('#timebar').style.width=100*clamp(help?(s.t-s.castStart)/Math.max(.01,s.until-s.castStart):s.t/lesson.length,0,1)+'%'
 $('#timer').textContent=s.raid?minutes(now):Math.max(0,lesson.length-s.t).toFixed(1)+' sn kaldı'
}
// Light up the keys that the demo is using.
const $$kbd=[...document.querySelectorAll('footer kbd')]
function press(move,s){
 if(s.t<.05)for(const k in lit)delete lit[k]
 const a=scene.view.yaw,x=(move.x||0)*Math.cos(a)-(move.z||0)*Math.sin(a),z=(move.z||0)*Math.cos(a)+(move.x||0)*Math.sin(a)
 const m=Math.hypot(x,z)
 if(m>.05){
  if(z<-.38*m)lit.w=s.t
  if(z>.38*m)lit.s=s.t
  if(x<-.38*m)lit.a=s.t
  if(x>.38*m)lit.d=s.t
 }
 if(move.jump&&s.jump===s.t)lit.jump=s.t
 if(move.dash)lit.dash=s.t
 if(move.block)lit.block=s.t
}
function frame(now){
 let dt=Math.min(.12,(now-previous)/1000)
 previous=now
 if(mode==='ready'&&run?.auto&&!dialog.open&&(wait-=dt)<=0)start()
 if(mode==='play'){
  const action=input()
  let step=dt*prefs.speed
  const jump=session.jump,events=session.log.length,dash=session.dash
  if(demo&&session.done&&(rest+=dt)>1.3){rest=0;session=fresh()}
  while(step>0&&!session.done){
   const move=demo?solve(session):action
   session.step(Math.min(1/120,step),move)
   if(demo)press(move,session)
   action.jump=action.dash=false
   step-=1/120
  }
  if(run?.auto&&session.canResume){session.escape=null;session.resume()}
  session.guide=!demo&&prefs.help==='ok'&&!session.done?solve(session):null
  if(jump!==session.jump)beep(430)
  if(dash!==session.dash)impactSound(false)
  if(session.log.length>events){
   const entry=session.log.at(-1)
   if(entry.error)impactSound(true)
   else beep(598+Math.min(7,session.streak)*52,.16)
  }
  updateHUD(session)
  if(demo)for(const [i,k] of ['w','a','s','d','jump','dash','block'].entries())$$kbd[i]?.classList.toggle('hot',session.t-(lit[k]??-9)<(i<4?.07:.3))
  if(session.done&&!demo)finish()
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
 scene.view.mode=prefs.cam
 requestAnimationFrame(frame)
}catch(e){
 console.error(e)
 prompt.innerHTML='<h2>3B arena açılamadı</h2><p>WebGL 2 destekli bir tarayıcıda donanım hızlandırmayı açıp sayfayı yenile.</p>'
}
