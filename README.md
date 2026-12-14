# Ludra Eğitim Arenası

AION 2 Normal mod son boss mekanikleri için Türkçe, tek oyunculu Three.js alıştırmaları. Oyunun istemcisine veya hesabına bağlanmaz. Özgün 3B figürler ve zemin işaretleri kullanır.

[Tarayıcıda oyna](https://blitzhan.github.io/ludra-egitim/) · [Baskın Simülasyonu](https://blitzhan.github.io/ludra-egitim/#/baskin)

## Zorluk seçimi

Arenanın üstündeki **Baskın temposu** yeni varsayılandır. Ön izleme veya tur sonunda **Öğrenme** seçeneğiyle eski geniş zaman ve alan paylarına dönebilirsin. İki seviyede de hız, hareket, ses, tank seçimi ve ipuçları kullanılabilir. Hız sadece saati değiştirir. Mod ise dersin kurallarını, alanlarını ve karar sürelerini değiştirir. Önceki başarıların Öğrenme altında kalır; iki seviyenin kayıtları ayrıdır.

| 1× hızda | Öğrenme | Baskın temposu |
|---|---|---|
| Q ile blok / dinlenme | 1,50 / 0,68 sn | 0,85 / 0,90 sn; yeniden basmak gerekir |
| Kaçış koruması / yenilenme | 0,28 / 2,50 sn | 0,20 / 3,20 sn; mesafe aynı |
| Küre yakalama yarıçapı | 1,62 birim | 1,22 birim |
| Çift halka dersinde iki dalga arası | 1,47 sn | 1,08–1,32 sn |
| Pasta diliminin açısı | yaklaşık 42° | yaklaşık 32° |
| Renkli sığınağın koruma süresi | 1,50 sn | 0,95 sn |

**R / Aynı düzen** ile aynı yön, hedef ve zamanlamayı tekrar et. **Yeni düzen** o dersin değişkenlerini yeniden seçer; saldırı sırası korunur. Baskın temposu, Normal mod için hareket provasıdır. Oyunun resmî Hard modu veya sunucu sürelerinin birebir ölçümü değildir.

## 16 mekanik ve baskın simülasyonu

- [Zikel çizgileri](https://blitzhan.github.io/ludra-egitim/#/zikel) için önce kalın şeridin dışında dur. İlk yıldırım sönünce paralel lazerlere değmeden şeride gir. [Videoda 03:44](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=224s) civarında oyuncunun geçişlerini izleyebilirsin.
- [Pasta diliminde](https://blitzhan.github.io/ludra-egitim/#/kanat) ilk kanat darbesini boş dilimde karşıla, sonra karşı dilime koş. İki darbeyi ayrı ayrı bloklayabilirsin.
- [Küre yakalamada](https://blitzhan.github.io/ludra-egitim/#/kule) düşen küreye zıplayarak erken temas edebilirsin. Kırmızı küre için blok gerekir.
- [Arena daralmasında](https://blitzhan.github.io/ludra-egitim/#/daralma) dış sınırdan içeri gir. İnişten ve hortumlardan kaçıp boş kuleyi tut.
- [Süpüren nefeste](https://blitzhan.github.io/ludra-egitim/#/nefes) okları izleyip yeşil kenara koş. Mor perde kalkınca yerdeki dairenin sabitlenmesini bekle ve iki vuruş bitene kadar daireden uzak dur.

**Baskın Simülasyonu** üç canla 60 saniye sürer. Her 20 saniyede bir ejderha yer değiştirir. Küre, çift halka, hortum ve patlama art arda gelir. R aynı düzeni yeniden başlatır. Yeni düzende yönler ve saldırı aralıkları değişebilir.

**Baskın temposunda** pençe kilitlendiğinde mor zemin işaretin de sabitlenir. Pençeyi bloklasan bile işaretten çık. İkinci ve üçüncü 20 saniyelik bölümlerde daire iki kez vurur; hortum takibinde bir kez yön değiştiren çaprazın iki darbesinden kaç. Patlama bitince merkeze koşarken halkayı atla. Aynı mesafede çift halka aralığı 1,27–1,70 saniyeden 1,06–1,28 saniyeye iner. Bu kombinasyonlar tek başına karar ve zamanlama çalışmak için tasarlandı.

## Başlangıç

Hazır paketteki **Ludra.html** dosyasını güncel Chrome veya Edge ile aç. İnternet yalnızca video bağlantıları için gerekli. WebGL 2 ve donanım hızlandırma açık olmalı. Sol menüden bir mekanik seç veya **Isınma turu** ile beş farklı mekanik çalış. Hızı 0,5× ile 1,25× arasında değiştirebilirsin. Ayarlardan tank rolünü seçebilir, ipuçlarını kapatabilirsin.

| İşlem | Kontrol |
|---|---|
| Yürü | WASD veya oklar |
| Zıpla | Boşluk |
| Kaç | Shift ve yön tuşu |
| Blok | Q basılı, baskın temposunda en fazla 0,85 saniye |
| Başlat / devam | Enter |
| Duraklat | P |
| Tekrar | R |
| Kamera | Sürükle, tekerlekle yakınlaş, çift tıklayarak sıfırla |
| Dokunmatik | Solda hareket, sağda zıplama, kaçış ve blok |

Başarı sayıları, hız ve ses tercihleri tarayıcının yerel deposunda saklanır. Yerel dosya ile web sayfasının kayıtları ayrı tutulur.

## Kapsam

- İlk fazda çift halka, küre yakalama, arena daralması, göz işareti, çift darbe, merkez patlaması, hortum takibi ve Bingo I var.
- İkinci fazda Zikel çizgileri, küre ve halka, renk ayrımı, hortum ve halka, süpüren nefes, Bingo II, pasta dilimi ve renkli sığınak var.
- Her sayfanın adresi ayrıdır. Örneğin `#/bingo-2` doğrudan ikinci Bingo’yu açar.
- Tank seçimi iki küre dersini ve baskın simülasyonunu etkiler. Diğer oyuncuların görevleri basitleştirilmiştir. Bingo’da iki kareyi sen açarsın, kalan kareleri ekip tarar. Renk ayrımında mavi batı, kırmızı doğu olarak kabul edilir.
- Süreler, alan boyutları, kaçış ve blok pencereleri antrenman için yaklaşık belirlenmiştir. DPS, sınıf rotasyonu, sunucu gecikmesi ve gerçek oyuncuların kararları simüle edilmez.

## Kaynaklar

[Onlyou'nun Chanter kaydı](https://www.youtube.com/watch?v=Nd3V3NMU6KA) hareket sırası ve görsel işaretler için referans alındı. Örnekler arasında [ilk Bingo](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=169s), [Zikel](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=224s), [ikinci Bingo](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=297s) ve [son koruma alanları](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=380s) var. Video bağlantıları hazırlık anından başlar. Kayıt ve oyun görselleri uygulamaya dahil edilmedi.

Rol dağılımı, lazer sırası ve küre zamanlaması için [Mobalytics Ludra rehberi](https://mobalytics.gg/gamebase/guides/aion-2-ludra-boss) kullanıldı. [AION 2 Tier List erken erişim rehberi](https://aion2tierlist.com/guides/aion-2-ludra-raid-guide) yalnızca ortak mekaniklerin karşılaştırmasına yardımcı oldu.

## Geliştirme ve GitHub Pages

Node.js 24 veya üzeri ile proje klasöründe çalıştır.

```sh
npm ci
npm test
npm run build
npm run dev
```

- `npm run build` hem statik `dist/` klasörünü hem de tek başına açılabilen `Ludra.html` dosyasını üretir. Lisanslar `dist/NOTICE.txt` ve tek dosyanın içindedir.
- `npm run browser` kurulu Chrome ile tek dosyayı test eder. Web sürümü için `npm run preview` ve ayrı bir terminalde `npm run browser -- http://127.0.0.1:4173/` çalıştırılır. Güncel mekanikleri ve baskın simülasyonunu sınamak için `node test/mechanics.mjs http://127.0.0.1:4173/` çalıştır.
- `node test/pressure.mjs` yeni zorluğu tek dosya üzerinde, `node test/pressure.mjs http://127.0.0.1:4173/` web sürümünde sınar. Tarayıcı testleri varsayılan olarak Chrome kullanır. Farklı Chromium kurulumu için `CHROME_PATH` ile çalıştırılabilir dosyanın yolunu ver.
- GitHub Pages için kaynak olarak GitHub Actions seçilir. `.github/workflows/pages.yml` ana dalda test ve derleme sonrası yalnızca `dist/` içeriğini yayınlar. Alt dizinde göreli yollar ve hash tabanlı sayfalar çalışır.
- Ders metinleri ve video başlangıçları `src/lessons.js`, mekanikler `src/patterns.js` ve `src/raid.js`, zorluk değerleri `src/tempo.js`, çarpışmalar `src/sim.js`, 3B sahne `src/arena.js` ve `src/art.js`, kontroller `src/main.js` içindedir.
