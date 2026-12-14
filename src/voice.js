// Turkish raid shot-caller (Web Speech API) for realistic weekly Ludra practice.
const rules=[
 [/FAZ 2|Duvar Arenası/i,'faz2','Faz iki! Duvar arenası!'],
 [/Zikel.*Güney|1\/4 · Güney/i,'zik0','Zikel güney!'],
 [/Zikel.*Batı|2\/4 · Batı/i,'zik1','Zikel batı!'],
 [/Zikel.*Doğu|3\/4 · Doğu/i,'zik2','Zikel doğu!'],
 [/Zikel.*Kuzey|4\/4 · Kuzey/i,'zik3','Zikel kuzey!'],
 [/İlk halkayı atla|çift halkayı atla/i,'dj1','Double jump! Zıpla!'],
 [/İkinci halkayı atla/i,'dj2','İkinci zıplama!'],
 [/Kırmızı küre|kırmızıyı blokla/i,'orbRed','Kırmızı küre, blokla!'],
 [/Mavi küreye|Boş küreye koş/i,'orbBlue','Mavi küreye koş!'],
 [/Göz sende|Gözü gruptan/i,'eye','Göz sende, dışarı çevir!'],
 [/Koniden çık|Kilitlendi • koniden/i,'coneOut','Kilitlendi, koniden çık!'],
 [/Kilitlendi • daireden|Kilitlendi • dışarı|Mor daireden çık/i,'markOut','Daire kilitlendi, çık!'],
 [/Dışarı koş|Dış kuşağa çık/i,'novaOut','Dışarı çık, merkez patlıyor!'],
 [/İçeri koş • halkayı atla/i,'novaInWave','İçeri dön, halka geliyor!'],
 [/İçeri dön|Merkeze dön/i,'novaIn','İçeri dön!'],
 [/Süpüren nefes|Nefes (soldan|sağdan)|yeşil kenara koş/i,'breath','Süpüren nefes, yeşile koş!'],
 [/sağ dilime/i,'pizzaR','Pasta dilimi, sağ!'],
 [/sol dilime/i,'pizzaL','Pasta dilimi, sol!'],
 [/Mavi • batıya/i,'colB','Mavi, batıya geç!'],
 [/Kırmızı • doğuya/i,'colR','Kırmızı, doğuya geç!'],
 [/şimdi gir|şimdi içeri gir/i,'shelterIn','Sığınak, şimdi gir!'],
 [/Hortum.*araya geç|Çapraz döndü/i,'cross','Çapraz geliyor, araya geç!'],
 [/Parlayan kareye sığın/i,'bingoSafe','Güvenli kare açıldı, koş!']
]

export function createShotCaller(){
 let lastKey=''
 let lastAt=-10
 let trVoice=null

 function pickVoice(){
  if(trVoice||typeof speechSynthesis==='undefined')return trVoice
  const list=speechSynthesis.getVoices?.()||[]
  trVoice=list.find(v=>/^tr/i.test(v.lang))||null
  return trVoice
 }

 if(typeof speechSynthesis!=='undefined'&&speechSynthesis.addEventListener){
  speechSynthesis.addEventListener('voiceschanged',()=>{trVoice=null;pickVoice()})
 }

 function speak(text){
  if(typeof speechSynthesis==='undefined'||typeof SpeechSynthesisUtterance==='undefined')return
  try{
   speechSynthesis.cancel()
   const u=new SpeechSynthesisUtterance(text)
   u.lang='tr-TR'
   u.rate=1.22
   u.pitch=1.02
   u.volume=0.92
   const v=pickVoice()
   if(v)u.voice=v
   speechSynthesis.speak(u)
  }catch{}
 }

 return {
  reset(){
   lastKey='';lastAt=-10
   try{speechSynthesis?.cancel()}catch{}
  },
  update(msg,t,enabled){
   if(!enabled||!msg)return
   for(const [re,key,phrase] of rules){
    if(re.test(msg)){
     if(key!==lastKey||t-lastAt>7.5){
      lastKey=key;lastAt=t
      speak(phrase)
     }
     return
    }
   }
  }
 }
}
