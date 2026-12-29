// Turkish raid caller (Web Speech API). It reads the cue of the running cast, so it also works
// in the full fight, where the screen only shows the name of the cast.
const small=v=>v.toLocaleLowerCase('tr')
export const rules=[
 [/^Sıradaki: (?!Ara$)(.+)/,m=>m[1]+' geliyor!'],
 [/· (Güney|Batı|Doğu|Kuzey) • şeridin/,m=>'Zikel '+small(m[1])+'!'],
 [/çizgilerin arasından/,'Çizgilerin arasına!'],
 [/sersemledi/,'Ejderha sersemledi, toparlan!'],
 [/koniden çık/,'Kilitlendi, koniden çık!'],
 [/Kilitlendi • dışarı/,'Daire kilitlendi, çık!'],
 [/daireden çık/,'Daireden çık!'],
 [/İkinci darbe/,'İkinci darbeyi bekle!'],
 [/Dairenin dışına çık|ejderhadan uzaklaş/,'Dışarı çık!'],
 [/Merkeze dön/,'Merkeze dön!'],
 [/Gözü gruptan/,'Göz sende, dışarı çevir!'],
 [/Dağıl/,'Dağıl!'],
 [/önünden çekil/,'Nefes geliyor, önünden çekil!'],
 [/Pençe önü/,'Pençe! Yanına geç!'],
 [/Kuyruk arkayı/,'Kuyruk! Yanında kal!'],
 [/daireleri bekle/,'Daireler geliyor!'],
 [/\/3 • boşluğa/,'Boşluğa geç!'],
 [/kolların arasına/,'Kolların arasına!'],
 [/çapraza|Çapraz boşluğa/,'Çaprazlara geç!'],
 [/Kesikli sınır/,'İçeri gir, merkeze basma!'],
 [/İki hortumun arasını/,'Hortumların arasına!'],
 [/Kırmızı küre/,'Kırmızı küre, blokla!'],
 [/(Sağdaki|Soldaki) boş kule/,m=>m[1]==='Sağdaki'?'Sağ kuleye!':'Sol kuleye!'],
 [/havada yakala|Space ile yakala/,'Küreyi havada yakala!'],
 [/mavi küre|Mavi küre/,'Mavi küreye koş!'],
 [/Kuleye gir/,'Kuleye gir, halkayı atla!'],
 [/İlk kareye|Yeni kareye/,'Kareye işaret bırak!'],
 [/kareden çık/,'Kareden çık!'],
 [/Parlayan kareye sığın|Sıra sende/,'Güvenli kare açıldı, koş!'],
 [/Kareye gir/,'Kareye gir, merkeze basma!'],
 [/Tek zıplayışla/,'Tek zıplayış!'],
 [/İkinci halkayı/,'İkinci zıplama!'],
 [/[Hh]alkayı atla/,'Halka geliyor, zıpla!'],
 [/Sağ tarafa geç/,'Sağ tarafa geç!'],
 [/(Mavi • batıya|Kırmızı • doğuya)/,m=>m[1].startsWith('Mavi')?'Mavi, batıya geç!':'Kırmızı, doğuya geç!'],
 [/(Sağa|Sola) dönüyor/,m=>m[1]==='Sağa'?'Sağa bakıyor, sola geç!':'Sola bakıyor, sağa geç!'],
 [/Düz bakıyor/,'Düz bakıyor, ortadan çık!'],
 [/Nefes (soldan|sağdan)/,m=>'Nefes '+m[1]+'!'],
 [/(Sağ|Sol) yarıya/,m=>m[1]+' yarıya koş!'],
 [/1\/2 • en solda/,'En solda kal!'],
 [/1\/2 • ortanın/,'Ortanın sağındaki aralığa!'],
 [/2\/2 • ortanın/,'Ortanın solundaki aralığa!'],
 [/2\/2 • hemen/,'Hemen en sağa!'],
 [/1\/2 • yana/,'Yana çık!'],
 [/2\/2 • bir daha/,'Bir daha yana!'],
 [/turuncu dairelerin/,'Turuncu dairelerden kaç!'],
 [/daireye şimdi/,'Sığınak, şimdi gir!'],
 [/Ludra düştü/,'Ludra düştü! Tebrikler!']
]
export function callFor(msg){
 for(const [re,phrase] of rules){
  const m=re.exec(msg||'')
  if(m)return typeof phrase==='function'?phrase(m):phrase
 }
 return ''
}

export function createShotCaller(){
 const synth=globalThis.speechSynthesis
 let last='',lastAt=-10,voice=null
 const pick=()=>voice??=synth?.getVoices?.().find(v=>/^tr/i.test(v.lang))||null
 synth?.addEventListener?.('voiceschanged',()=>{voice=null;pick()})
 function speak(text){
  if(!synth||typeof SpeechSynthesisUtterance==='undefined')return
  try{
   synth.cancel()
   const u=new SpeechSynthesisUtterance(text)
   u.lang='tr-TR';u.rate=1.22;u.pitch=1.02;u.volume=.92
   if(pick())u.voice=voice
   synth.speak(u)
  }catch{}
 }
 return {
  speak,
  reset(){last='';lastAt=-10;try{synth?.cancel()}catch{}},
  update(msg,t){
   const text=callFor(msg)
   // The same call is not repeated while its cast is still running.
   if(!text||text===last&&t-lastAt<3)return
   last=text;lastAt=t;speak(text)
  }
 }
}
