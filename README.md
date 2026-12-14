# Ludra Eğitim Arenası

AION 2 Normal mod son boss mekanikleri için Türkçe, tek oyunculu Three.js alıştırmaları. Oyunun istemcisine veya hesabına bağlanmaz. Özgün 3B figürler ve zemin işaretleri kullanır.

[Tarayıcıda oyna](https://blitzhan.github.io/ludra-egitim/) · [Baskın Simülasyonu](https://blitzhan.github.io/ludra-egitim/#/baskin)

## 16 mekanik ve baskın simülasyonu

- [Zikel çizgileri](https://blitzhan.github.io/ludra-egitim/#/zikel) için önce kalın şeridin dışında dur. İlk yıldırım sönünce paralel lazerlere değmeden şeride gir. [Videoda 03:44](https://www.youtube.com/watch?v=Nd3V3NMU6KA&t=224s) civarında oyuncunun geçişlerini izleyebilirsin.
- [Pasta diliminde](https://blitzhan.github.io/ludra-egitim/#/kanat) ilk kanat darbesini boş dilimde karşıla, sonra karşı dilime koş. İki darbeyi ayrı ayrı bloklayabilirsin.
- [Küre yakalamada](https://blitzhan.github.io/ludra-egitim/#/kule) düşen küreye zıplayarak erken temas edebilirsin. Kırmızı küre için blok gerekir.
- [Arena daralmasında](https://blitzhan.github.io/ludra-egitim/#/daralma) dış sınırdan içeri gir. İnişten ve hortumlardan kaçıp boş kuleyi tut.
- [Süpüren nefeste](https://blitzhan.github.io/ludra-egitim/#/nefes) okları izleyip yeşil kenara koş. Mor perde kalkınca yerdeki dairenin sabitlenmesini bekle ve iki vuruş bitene kadar daireden uzak dur.

**Baskın Simülasyonu** üç canla 60 saniye sürer. Her 20 saniyede bir ejderha yer değiştirir. Küre, çift halka, hortum ve patlama art arda gelir. R aynı düzeni yeniden başlatır. Yeni düzende yönler ve saldırı aralıkları değişebilir.

## Başlangıç

Hazır paketteki **Ludra.html** dosyasını güncel Chrome veya Edge ile aç. İnternet yalnızca video bağlantıları için gerekli. WebGL 2 ve donanım hızlandırma açık olmalı. Sol menüden bir mekanik seç veya **Isınma turu** ile beş farklı mekanik çalış. Hızı 0,5× ile 1,25× arasında değiştirebilirsin. Ayarlardan tank rolünü seçebilir, ipuçlarını kapatabilirsin.

| İşlem | Kontrol |
|---|---|
| Yürü | WASD veya oklar |
| Zıpla | Boşluk |
| Kaç | Shift ve yön tuşu |
| Blok | Q basılı, en fazla 1,5 saniye |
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
- GitHub Pages için kaynak olarak GitHub Actions seçilir. `.github/workflows/pages.yml` ana dalda test ve derleme sonrası yalnızca `dist/` içeriğini yayınlar. Alt dizinde göreli yollar ve hash tabanlı sayfalar çalışır.
- Ders metinleri ve video başlangıçları `src/lessons.js`, mekanikler `src/patterns.js` ve `src/raid.js`, çarpışmalar `src/sim.js`, 3B sahne `src/arena.js` ve `src/art.js`, kontroller `src/main.js` içindedir.
