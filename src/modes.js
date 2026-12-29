// What changes between the three difficulties. Read from one clear video per mode and two guides.
// The videos do not show these, so they are tuned by play: damage and heal (per second) in the full
// fight, chase (tornado speed) and clear (how high you must be when a ring passes under you).
export const modes={
 easy:{name:'Easy',revives:Infinity,damage:30,heal:7,chase:3.4,clear:.42,video:'CbMwb-sRZM4'},
 normal:{name:'Normal',revives:2,damage:55,heal:3,chase:4.2,clear:.85,video:'Nd3V3NMU6KA'},
 hard:{name:'Hard',revives:2,damage:60,heal:3,chase:4.2,clear:.85,video:'b4bSW_g6Vkk'}
}
export const compare=[
 ['Kovalayan hortum','Yok','Var','Daha çok'],
 ['Kırmızı küre','1','1','2'],
 ['Bingo’da alev halkası','Yok','Yok','Var'],
 ['Zikel’de ayak dairesi','Yok','Yok','Var'],
 ['Tam Dövüş’te ne yapacağını yazar','Evet','Hayır','Hayır'],
 ['Kaç ağır vuruşta düşersin','4','2','2'],
 ['Diriltme','Sınırsız','2','2']
]
const twoRed='Hard’da iki kırmızı küre iner. Biri ejderhanın önünde, biri arkasında.'
const notes={
 easy:{
  hortum:{note:'Easy’de kovalayan hortum yok. Yalnızca artı saldırıları gelir.',goal:'Zemin işareti dolmadan artının kolları arasındaki çapraz boşluğa geç.'},
  firtina:{note:'Easy’de hortum yok. Yalnızca halkalar gelir.',goal:'İki halkayı da ayağına yaklaşırken atla.'}
 },
 hard:{
  hortum:{note:'Hard’da iki hortum seni kovalar, üçü ekibin çevresinde döner.'},
  firtina:{note:'Hard’da iki hortum seni kovalar, ikisi karşılıklı geçer.'},
  kule:{note:twoRed},'kule-halka':{note:twoRed},daralma:{note:twoRed},
  bingo:{note:'Hard’da üzerinde alev halkası var. Halkan kimseye değmesin.',goal:'İki kare aç, küreyi al. Parlayan kareye arkadaşların çıkınca gir ve yarım saniye bekle.'},
  'bingo-2':{note:'Hard’da herkeste alev halkası var. Halkan kimseye değmesin.',goal:'Küreyi al, halkaları atla. Parlayan kareye arkadaşların çıkınca gir.'},
  zikel:{note:'Hard’da mavi patlamadan sonra ayağının altındaki daire patlar.',goal:'Yıldırım sönünce şeride gir. Mavi patlama biter bitmez dairenden çık.'}
 }
}
export const variant=(id,mode)=>notes[mode]?.[id]||null
// Preparation moments in the other two clears. Lessons without a mark fall back to the Normal video.
const clips={
 easy:{daralma:58,patlama:90,bingo:180,cokus:210,zikel:244,'bingo-2':371,koruma:512},
 hard:{daralma:60,patlama:90,hortum:103,bingo:187,cokus:219,zikel:255,'bingo-2':375,koruma:502}
}
export function clip(lesson,mode){
 if(lesson.id==='baskin')return {mode,sec:0}
 const own=clips[mode]?.[lesson.id]
 if(own)return {mode,sec:own}
 return lesson.video?{mode:'normal',sec:lesson.video}:null
}
export const clipURL=({mode,sec})=>'https://www.youtube.com/watch?v='+modes[mode].video+(sec?'&t='+sec+'s':'')
export const statKey=(id,mode)=>mode==='normal'?id:mode+':'+id
