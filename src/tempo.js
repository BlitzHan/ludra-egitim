// Practice parameters, not measurements of the game's server tick or official Hard mode.
// Durations are in simulation seconds. Playback speed is independent of these rules.
export const learning={block:1.5,rest:.68,dash:2.5,evade:.28,orb:1.62,wave:.42,clearance:.42}
export const pressure={block:.85,rest:.9,dash:3.2,evade:.2,orb:1.22,wave:.48,clearance:.78}

export const drills={
 halka:[4.9,'İkinci halkanın aralığı değişir. Ritmi ezberleme, yere bak.'],
 kule:[6.6,'Kuleler daha dar. İlk küreyi alınca karşı kuleye geç.'],
 daralma:[7.6,'Çember daha erken kapanır. Hortumlar geçmeden kuleye koşma.'],
 goz:[3.45,'Koniyi ekibinden uzağa çevir. Kilitten sonra yaklaşık bir saniyen var.'],
 darbe:[4.25,'İlk işareti ekipten ayır. Kilitten sonra iki darbeyi de dışarıda bekle.'],
 patlama:[4.25,'Dış kuşak dar. Parlama bitince hemen içeri dön.'],
 hortum:[8.3,'Hortumu dışarı çek. Artının yönü her vuruşta değişir.'],
 bingo:[10.25,'İki ayrı kare açıp küreyi al. Güvenli kare son anda görünür.'],
 zikel:[13,'Lazerlerin arası daraldı. Yıldırım söner sönmez boş şeride gir.'],
 'kule-halka':[5.5,'Küreye tam hizalan. İkinci halkanın aralığı değişir.'],
 renk:[5.85,'Mavi batıya, kırmızı doğuya. Sınırdan uzaklaşırken halkaları atla.'],
 firtina:[6.8,'Hortum daha hızlı. İkinci hortumun geliş yönünü izle, iki halkayı atla.'],
 nefes:[7.35,'Yeşil kenara var. Nefes bitince kilidi bekle, sonra daireden çık.'],
 'bingo-2':[11.8,'İlk kareden küreye koş. İkinci kareyi aç ve halkaları geç.'],
 kanat:[4.55,'Dar dilimler arasında hemen geç ya da iki darbeyi ayrı ayrı blokla.'],
 koruma:[6,'Rengindeki boş alana son 0,95 saniyede gir. Erken girersen koruma biter.']
}

// Draw once per layout, never per animation frame. Rehearsing with R keeps all four values.
export function drillPlan(rng,hard){
 return {side:rng()>.5?1:-1,safeIndex:Math.floor(rng()*6),
  delay:hard?rng():0,gap:hard?rng():0}
}
