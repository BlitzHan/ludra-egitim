# Ludra Eğitim Arenası

AION 2’nin son boss’u Ludra için Türkçe, tek oyunculu Three.js simülasyonu. Easy, Normal ve Hard modları, 23 mekanik dersi ve baştan sona tam dövüş içerir. Oyunun istemcisine veya hesabına bağlanmaz. Özgün 3B figürler ve zemin işaretleri kullanır.

[Tarayıcıda oyna](https://blitzhan.github.io/ludra-egitim/) · [Tam Dövüş](https://blitzhan.github.io/ludra-egitim/#/baskin)

## Üç mod

Mod seçimi sol üsttedir ve hem dersleri hem tam dövüşü değiştirir. Farkı olan dersin yanında modun adı yazar.

| | Easy | Normal | Hard |
|---|---|---|---|
| Kovalayan hortum | Yok | Var | Daha çok |
| Kırmızı küre | 1 | 1 | 2 |
| Bingo’da alev halkası | Yok | Yok | Var, kareye sırayla girilir |
| Zikel’de ayak dairesi | Yok | Yok | Var, patlamadan hemen sonra çıkılır |
| Tam Dövüş’te ne yapacağını yazar | Evet | Hayır | Hayır |
| Kaç ağır vuruşta düşersin | 4 | 2 | 2 |
| Diriltme | Sınırsız | 2 | 2 |

Bingo ve Zikel üç modun kesim videosunda da yaklaşık 16 saniye sürüyor. Bu yüzden süreler moda göre değişmez.

## Tam Dövüş

Yanında dokuz ekip arkadaşı vardır. Saldırıların sırası, ejderhanın her bölümdeki canı ve aralar kesim videolarından kare kare çıkarıldı. Normal yaklaşık 7, Hard 9 dakika sürer. Hard’da ejderhanın canı daha çok olduğu için aynı saldırılar daha fazla görülür. Easy, Normal’in sırasını kullanır.

| Ludra’nın canı (Normal) | Bölüm | Saldırılar |
|---|---|---|
| %100 | Faz 1 | Pençe, kuyruk, ön nefes, halkalar, pençe, saçılan daireler, küreler |
| %81 | Ara faz | Arena daralması, göz, çift darbe, merkez patlaması |
| %70 | Faz 1, ikinci tur | Hortumlar, haçlar, halkalar, saçılan daireler, küreler |
| %61 | İkinci ara faz | Kısaltılmış ara faz, geniş darbe |
| %46 | Bingo I | Bingo, sersemleme, zemin çöküşü |
| %38 | Faz 2 | Çift yıldırım, Zikel, küre ve halka, ışınlanma halkaları |
| %31 | Renk bağları | Renk, hortum ve halka, çift yelpaze, çift yıldırım |
| %23 | Bingo II | Bingo, sersemleme |
| %17 | Faz 2, ikinci tur | Renk, hortumlu küreler, ışınlanma halkaları, Zikel |
| %9 | Renkli sığınak | Turuncu daireler, renkli daireler |
| %8 | Son bölüm | Hortumlu küreler, ışınlanma halkaları, hortum ve halka, süpüren nefes |

- Ağır vuruş candan götürür, can zamanla dolar. Ölümcül saldırı yere düşürür ve bir diriltme harcar.
- Altı farklı bölümden başlanabilir. Yalnızca baştan başlayıp bitirilen dövüş başarı sayılır.
- Dövüş sonunda hangi mekaniğin kaç kez vurduğu listelenir. Takıldığın mekanikleri oradan tek tek çalışabilirsin.
- R aynı düzeni yeniden başlatır.

### Skor tablosu

Baştan ve en az 1× hızda oynanan dövüş sonunda puan çıkar. Adını yazıp gönderirsen her modun kendi listesine girer. En çok 10.000 puan alınır:

| Ne | En çok |
|---|---|
| Ludra’nın indirdiğin canı | 4000 |
| Bitirmek | 2000 |
| Az vurulmak | 1500 |
| Kalan iki diriltme | 1000 |
| Vurulmadan geçilen mekanik serisi | 1000 |
| 1–4 rotasyon | 300 |
| Zıplama zamanlaması | 200 |

Kayıtlar Supabase’deki `ludra_scores` tablosunda durur (`src/board.js`). v2.2’nin kısa baskınlarına ait eski skorlar aynı pencerenin **v2.2** sekmesindedir. Sunucuya ulaşılamazsa oyun çalışmaya devam eder, yalnızca skor gönderilemez.

## 23 mekanik ve faz provası

Dersler dövüşteki sırayla dizilidir. Bazı örnekler:

- [Çift yelpaze](https://blitzhan.github.io/ludra-egitim/#/kanat) ikişer gelir ve ikincisi birincinin aynasıdır. Önce ortanın hemen sağındaki ince aralığa, ilk vuruştan sonra en sağa geç. Soldaysan tersini yap. İki darbeyi ayrı ayrı bloklayabilirsin.
- [Çift yıldırımda](https://blitzhan.github.io/ludra-egitim/#/yildirim) çizgi sabitlenince yana çık. İkincisi 1,2 saniye sonra yeni yerine gelir.
- [Nefes okumada](https://blitzhan.github.io/ludra-egitim/#/okuma) zemindeki işaret geç çıkar. Ejderhanın başı nereye dönerse karşı tarafa geç.
- [Süpüren nefes](https://blitzhan.github.io/ludra-egitim/#/nefes) ortayı biraz geçer. Okları izleyip yeşil yarıya koş. Nefes kalkınca ayağının altındaki dairenin sabitlenmesini bekle ve iki vuruş bitene kadar uzak dur.
- [Renkli sığınakta](https://blitzhan.github.io/ludra-egitim/#/koruma) önce turuncu dairelerden kaç. Koruma 6 saniye, saldırı 4 saniye sürer. Dairene son 2 saniyede gir.
- [Zikel çizgilerinde](https://blitzhan.github.io/ludra-egitim/#/zikel) önce kalın şeridin dışında dur. Paralel lazerlerin arasına hizalan, geçtikleri yer hemen güvenlidir. İlk yıldırım sönünce şeride gir. [Videoda 03:44](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=224s).

### Çalışma araçları

- **Önce göster (G)** doğru çözümü oynatır ve basılan tuşları alt satırda yakar. Enter ile kontrolü alırsın.
- **Vurulunca** sahne donar, neden vurulduğun yazar ve mavi nokta en yakın güvenli yeri gösterir. Boşluk kaldığın yerden, Enter baştan başlatır. Kaldığın yerden biten tur başarı sayılmaz.
- **Faz provası** bir fazın ya da iki fazın bütün mekaniklerini sırayla getirir. Vurulsan da durmaz. Sonunda nerede vurulduğunu listeler ve yalnız takıldıklarını tekrar oynatır.
- **Isınma turu** beş mekanik seçer. Ya en çok takıldıkların gelir ve sonunda Tam Dövüş’e geçersin ya da rastgele beş mekanik çalışırsın.
- **Sesli çağrı** ne yapacağını Türkçe söyler. Tarayıcının Türkçe sesini kullanır.
- **1–4 rotasyon** mekaniklerden kaçarken 1, 2, 3 ve 4 ile yetenek bastırır. Yetenekler ve bekleme süreleri uydurmadır, Ludra’nın canını etkilemez.
- **Zıplama sapması** halkayı en iyi andan kaç milisaniye önce ya da sonra atladığını gösterir.
- **Kamera** oyundaki gibi arkanda durur ve fareyle döner. Bu görünümde Ludra dev gibidir, altından ve bacaklarının arasından geçebilirsin. Fareyi kullanmazsan kamera Ludra’yı kendiliğinden görüşüne alır. Ayarlardan takip ve kuş bakışı da seçilir.
- **Görüntü kalitesi** bilgisayar yavaşsa kendiliğinden düşer. Önce çözünürlük azalır, en son parlama kapanır.
- **Yardım** ayarı yön oku, yazı ve ezberden seçeneklerini sunar. Normal ve Hard Tam Dövüş’te yazı seçiliyken yalnızca saldırının adı ve süresi görünür, çünkü oyunda da ne yapacağın yazmaz. Yön oku seçersen yazılar geri gelir.

## Başlangıç

Hazır paketteki **Ludra.html** dosyasını güncel Chrome veya Edge ile aç. İnternet yalnızca video bağlantıları ve skor tablosu için gerekli. WebGL 2 ve donanım hızlandırma açık olmalı. Sol menüden bir mekanik seç. Hızı 0,5× ile 1,25× arasında değiştirebilirsin. Tank rolü, kamera ve yardım ayarların içindedir.

| İşlem | Kontrol |
|---|---|
| Yürü | WASD veya oklar |
| Zıpla | Boşluk |
| Kaç | Shift ve yön tuşu |
| Blok | Q basılı, en fazla 1,5 saniye |
| Başlat / devam | Enter |
| Duraklat | P |
| Tekrar | R |
| Doğru çözümü göster | G |
| Vurulduktan sonra kaldığın yerden | Boşluk |
| Kamera | Sürükle, tekerlekle yakınlaş, çift tıklayarak sıfırla |
| Rotasyon | 1, 2, 3, 4 (üstteki düğmeden açılır) |
| Dokunmatik | Solda hareket, sağda zıplama, kaçış ve blok |

Başarı sayıları, hız ve ses tercihleri tarayıcının yerel deposunda saklanır. Yerel dosya ile web sayfasının kayıtları ayrı tutulur.

## Kapsam

- İlk fazda çift halka, pençe ve kuyruk, saçılan daireler, küre yakalama, arena daralması, göz işareti, çift darbe, merkez patlaması, hortum takibi, haç dizisi, Bingo I ve zemin çöküşü var.
- İkinci fazda sol el sağ el, süpüren nefes, nefes okuma, Zikel çizgileri, küre ve halka, çift yelpaze, çift yıldırım, renk ayrımı, hortum ve halka, Bingo II ve renkli sığınak var.
- Her sayfanın adresi ayrıdır. Örneğin `#/bingo-2` doğrudan ikinci Bingo’yu açar.
- Tank seçimi iki küre dersini ve tam dövüşü etkiler. Diğer oyuncuların görevleri basitleştirilmiştir. Bingo’da iki kareyi sen açarsın, kalan kareleri ekip tarar. Renk ayrımında mavi batı, kırmızı doğu olarak kabul edilir.
- Platform iki fazda da karedir. Ara fazda üzerine inen mor sınır yuvarlaktır.
- Süreler, alan boyutları, hortum sayısı, kaçış ve blok pencereleri videolardan yaklaşık belirlenmiştir. Vuruşların götürdüğü can (Easy 30, Normal 55, Hard 60), canın dolma hızı ve halkaların zıplama payı tahmindir. Ludra’nın canı zamanla düşer, verdiğin hasara bağlı değildir.
- İkinci ara faz videoda birincisi kadar uzundur. Aynı saldırılar üst üste gelmesin diye kısa tutuldu.
- Hard’da renk bağları ile Zikel’in aynı anda gelmesi henüz yok, ikisi ayrı ayrı gelir.
- DPS, sınıfların gerçek rotasyonu, sunucu gecikmesi ve gerçek oyuncuların kararları simüle edilmez.

## Kaynaklar

Mod farkları ve dövüş sırası şu videolardan çıkarıldı. Normal’in sırası Gemini Neon’a da ayrıca okutuldu, ayrılan yerler videoda yeniden kontrol edildi:

- Easy: [StingKnight, Templar kesimi](https://www.youtube.com/watch?v=CbMwb-sRZM4)
- Normal: [Onlyou, Chanter kesimi](https://www.youtube.com/watch?v=Nd3V3NMU6KA)
- Hard: [ImWuzzy, Chanter kesimi](https://www.youtube.com/watch?v=b4bSW_g6Vkk) ve saldırı sırasını gösteren [Hard rehberi](https://www.youtube.com/watch?v=RgyA0bwbPQs)
- Üç mod: [Almanca karşılaştırmalı rehber](https://www.youtube.com/watch?v=M-w81_aCzNg) ve [theclick.gg rehberi](https://www.theclick.gg/aion-2-ludra-sanctuary-raid/)

[Onlyou'nun Chanter kaydı](https://www.youtube.com/watch?v=Nd3V3NMU6KA) hareket sırası ve görsel işaretler için referans alındı. Örnekler arasında [ilk Bingo](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=169s), [Zikel](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=224s), [ikinci Bingo](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=297s) ve [son koruma alanları](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=380s) var. Video bağlantıları hazırlık anından başlar. Kayıt ve oyun görselleri uygulamaya dahil edilmedi.

Rol dağılımı, lazer sırası ve küre zamanlaması için [Mobalytics Ludra rehberi](https://mobalytics.gg/gamebase/guides/aion-2-ludra-boss) kullanıldı. [AION 2 Maps Ludra alıştırması](https://aion2maps.com/trainers/ludra/) ve [rehberi](https://aion2maps.com/guides/ludra/) eksik mekanikleri, dövüş sırasını, çift yelpazenin aralıklarını ve süpüren nefesin duruş yerini belirlemek için kullanıldı. Yelpaze ve nefes ayrıntıları yalnız bu kaynağa dayanır, oyunda doğrulanmadı. Kod ve görsel alınmadı. [AION 2 Tier List erken erişim rehberi](https://aion2tierlist.com/guides/aion-2-ludra-raid-guide) yalnızca ortak mekaniklerin karşılaştırmasına yardımcı oldu.

## Geliştirme ve GitHub Pages

Node.js 24 veya üzeri ile proje klasöründe çalıştır.

```sh
npm ci
npm test
npm run build
npm run dev
```

- `npm run build` hem statik `dist/` klasörünü hem de tek başına açılabilen `Ludra.html` dosyasını üretir. Lisanslar `dist/NOTICE.txt` ve tek dosyanın içindedir.
- `npm run browser` kurulu Chrome ile tek dosyayı test eder. Web sürümü için `npm run preview` ve ayrı bir terminalde `npm run browser -- http://127.0.0.1:4173/` çalıştırılır. Mekanikler için `node test/mechanics.mjs http://127.0.0.1:4173/`, modlar, tam dövüş, skor tablosu, ses ve rotasyon için `node test/fight.mjs` çalıştır. Kamera için `node test/camera.mjs` var. Skor sunucusu testte taklit edilir. Farklı bir Chromium için `browser.mjs` testinde `CHROME_PATH` kullanılabilir.
- GitHub Pages için kaynak olarak GitHub Actions seçilir. `.github/workflows/pages.yml` ana dalda test ve derleme sonrası yalnızca `dist/` içeriğini yayınlar. Alt dizinde göreli yollar ve hash tabanlı sayfalar çalışır.
- Ders metinleri ve video başlangıçları `src/lessons.js`, mekanikler `src/patterns.js` ve `src/moves.js`, mod farkları `src/modes.js`, tam dövüş `src/raid.js`, ekip arkadaşları `src/crew.js`, doğru çözüm `src/bot.js`, güvenli yer hesabı `src/escape.js`, skor tablosu `src/board.js`, sesli çağrı `src/voice.js`, rotasyon `src/rotation.js`, yama notları `src/changelog.js`, gökyüzü, ışık ve ejderhanın arkasını gösterme `src/look.js`, çarpışmalar `src/sim.js`, 3B sahne `src/arena.js` ve `src/art.js`, kontroller `src/main.js` içindedir.
