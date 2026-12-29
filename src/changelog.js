// Release history shown in the "Yama Notları" modal. Add new releases at the top.
export const CURRENT_VERSION='v3.1'

export const PATCH_NOTES=[
 {
  version:'v3.1',
  date:'29 Aralık 2026',
  title:'Dövüşün içine gir',
  items:[
   'Kamera artık karakterin arkasında başlar ve fareyle döner. Kuş bakışı ve takip kameraları Ayarlar’da duruyor.',
   'Ludra gerçek boyuna yaklaştı. Seni itmez; altından ve bacaklarının arasından geçebilirsin.',
   'Ludra’nın ayaklarına değmek can götürmez. Pençe ayakların önünü, kuyruk gerisini vurur.',
   'Halka çıkmadan önce Ludra’nın altı parlar, dibindeyken de zıplamaya vaktin olur.',
   'Ejderha görüşünü kapatınca önü kendiliğinden açılır.',
   'Gökyüzü, bulutlar, gölgeler ve ışık yenilendi. Tehlikeli alanlar yerden sis gibi yükselir.',
   'Fareyi kullanmazsan kamera Ludra’yı kendiliğinden görüşüne alır.',
   'Yavaş bilgisayarda görüntü kalitesi kendiliğinden düşer.'
  ]
 },
 {
  version:'v3.0',
  date:'29 Aralık 2026',
  title:'Easy, Normal, Hard ve baştan sona Tam Dövüş',
  items:[
   'Öğrenme ve Baskın Temposu yerine oyundaki üç mod geldi: Easy, Normal ve Hard. Farklar kesim videolarından çıkarıldı.',
   'Tam Dövüş baştan yazıldı. Saldırılar kesim videolarındaki sırayla gelir; Normal yaklaşık 7, Hard 9 dakika sürer. Altı farklı bölümden başlanabilir.',
   'Mekanik sayısı 16’dan 23’e çıktı: pençe ve kuyruk, saçılan daireler, haç dizisi, zemin çöküşü, sol el sağ el, nefes okuma ve çift yıldırım eklendi.',
   'Platform kare oldu, yanına dokuz ekip arkadaşı geldi.',
   'G tuşu doğru çözümü oynatır. Vurulunca nedeni ve en yakın güvenli yer görünür.',
   'Zikel lazerleri yalnızca geçerken vurur, arkalarında iz bırakmaz.',
   'Skor tablosunda her modun ayrı listesi var. Eski skorlar v2.2 sekmesinde duruyor.',
   'Sesli çağrı yeni mekanikleri de söylüyor. 1–4 rotasyon ve zıplama sapması Tam Dövüş’te de ölçülüyor.'
  ]
 },
 {
  version:'v2.2',
  date:'15 Aralık 2026',
  title:'Online Skorboard & Varsayılan Tam Baskın',
  items:[
   'Supabase destekli Online Liderlik Tablosu eklendi (Tam Baskın, Faz 1, Faz 2 ve Baskın/Öğrenme sekmeleri).',
   'Baskın turu sonunda puan hesaplama (süre, bitirme bonusu, kalan can, seri, zıplama ms, 1–4 rotasyon %) ve tek tıkla skor gönderme eklendi.',
   'Site açılışında doğrudan Tam Baskın (Faz 1 → Faz 2) ile başlama ve sol menüde dengeli 2’li Faz 1 / Faz 2 düzenine geçildi.',
   'Oyun içi Cast Bar, Boss HP barı ve alt aksiyon barı hizalamaları düzeltildi.',
   'Üst menüye sürüm rozeti ve Yama Notları penceresi eklendi.'
  ]
 },
 {
  version:'v2.1',
  date:'15 Aralık 2026',
  title:'Faz 2 & Tam Baskın, Sesli Shot-Caller ve 1–4 Rotasyon',
  items:[
   'Baskın · Faz 2 (68 sn, 3 can): Duvar arenasında Zikel → Küre+Halka → Renk Ayrımı → Süpüren Nefes → Pasta Dilimi → Hortum → Renkli Sığınak akışı eklendi.',
   'Tam Baskın (%100→0, 108 sn, 4 can): Eternal Ludra HP barı ile Faz 1’den %50’de otomatik Faz 2 geçişi eklendi.',
   'Türkçe Sesli Raid Çağrısı (Shot-Caller): Mekanikler gelmeden sesli uyarılar ("Double jump!", "Zikel güney!", "Pasta sağ!" vb.).',
   'AION 2 tarzı 1–4 Rotasyon Antrenmanı (GCD, cooldown, Uptime %) ve canlı Space / Shift / Q aksiyon barı eklendi.',
   'Zikel duvarlarına KUZEY/GÜNEY/DOĞU/BATI pusula yazıları, Bingo zeminine 1-2-3-4 raid işaretleri ve küre düşüş zamanlama halkası eklendi.',
   'Zayıf mekanikleri önceliklendiren Haftalık Ludra Isınması ve zıplama milisaniye sapma ölçümü (±ms) eklendi.'
  ]
 },
 {
  version:'v2.0',
  date:'14 Aralık 2026',
  title:'Baskın Temposu & 16 Ludra Mekaniği',
  items:[
   'Öğrenme ve Baskın Temposu zorluk ayrımı; daraltılmış zaman/alan toleransları ve zamanlı Q blok kuralları.',
   'Faz 1 (8 mekanik) ve Faz 2 (8 mekanik) olmak üzere 16 bireysel alıştırma ve 60 sn Faz 1 Baskın Simülasyonu.',
   'Tank / DPS rol seçimi, hız ayarı (0.5× – 1.25×) ve mobil dokunmatik kontroller.'
  ]
 }
]
