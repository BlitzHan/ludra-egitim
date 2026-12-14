# Ludra Eğitim Arenası

AION 2 Normal mod son boss mekanikleri için Türkçe, tek oyunculu Three.js alıştırmaları. Oyunun istemcisine veya hesabına bağlanmaz. Özgün 3B figürler ve zemin işaretleri kullanır.

[Tarayıcıda oyna](https://blitzhan.github.io/ludra-egitim/) · [Kick provası](https://blitzhan.github.io/ludra-egitim/#/kick) · [Baskın provası](https://blitzhan.github.io/ludra-egitim/#/baskin)

## Kick provası

[Emorzi yayınında](https://kick.com/emorzi/videos/01a270a6-0c20-7a0f-bc03-28bd3ae8483e) 03:34 ve 03:39 civarındaki denemelerden uyarlanan 29 saniyelik akışta dokuz sanal ekip arkadaşıyla çalışırsın. Hata yaptığında doğrudan o bölüme geçebilirsin.

| Bölüm | Yayındaki yaklaşık başlangıç | Ne çalışacaksın? |
|---|---|---|
| [Perfect dodge](https://blitzhan.github.io/ludra-egitim/#/kick-kacis) | 03:39:39 | Dairen mor olana kadar kaçış payı bırak. Kendi alanından çıkarken diğer oyuncuların yıldırımlarına dikkat et. |
| [Küre ve göz](https://blitzhan.github.io/ludra-egitim/#/kick-kure) | 03:39:44 | İnişten kaç, boş mavi küreyi al. Bakışı ekipten uzağa çevir ve sabitlenince koniden çık. |
| [Arkadan çıkış](https://blitzhan.github.io/ludra-egitim/#/kick-cikis) | 03:39:54 | Mor sınır kalkınca yaklaşık 2,4 saniyen var. Kırmızının dışına çık ve merkezdeki ışık sönünce geri dön. |

**Baskın provası** üç canla 60 saniye sürer. Her 20 saniyede bir ejderha yer değiştirir. Küre, çift halka, hortum ve patlama art arda gelir. R aynı düzeni yeniden başlatır. Yeni düzende yönler ve saldırı aralıkları değişebilir.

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

- İlk fazda çift halka, kuyruk ve pençe, küre yakalama, arena daralması, göz işareti, çift darbe, merkez patlaması, hortum takibi ve Bingo I var.
- İkinci fazda Zikel çizgileri, küre ve halka, renk ayrımı, hortum ve halka, süpüren nefes, Bingo II, kanat vuruşları ve renkli sığınak var.
- Her sayfanın adresi ayrıdır. Örneğin `#/bingo-2` doğrudan ikinci Bingo’yu açar.
- Tank seçimi iki küre dersini ve baskın provasını etkiler. Diğer oyuncuların görevleri basitleştirilmiştir. Bingo’da iki kareyi sen açarsın, kalan kareleri ekip tarar. Renk ayrımında mavi batı, kırmızı doğu olarak kabul edilir.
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
- `npm run browser` kurulu Chrome ile tek dosyayı test eder. Web sürümü için `npm run preview` ve ayrı bir terminalde `npm run browser -- http://127.0.0.1:4173/` çalıştırılır. Kick ve baskın provalarını da sınamak için `node test/kick.mjs http://127.0.0.1:4173/` çalıştır.
- GitHub Pages için kaynak olarak GitHub Actions seçilir. `.github/workflows/pages.yml` ana dalda test ve derleme sonrası yalnızca `dist/` içeriğini yayınlar. Alt dizinde göreli yollar ve hash tabanlı sayfalar çalışır.
- Ders metinleri ve video başlangıçları `src/lessons.js`, Kick ve baskın akışları `src/kick.js` ve `src/raid.js`, çarpışmalar `src/sim.js`, 3B sahne `src/arena.js` ve `src/art.js`, kontroller `src/main.js` içindedir.

## Ekip provası ve görüntü

Sol menüdeki **Ekip provası** (`#/ekip`) 17 tekli dersin yanında 15 saniyelik bir birleşik antrenman sunar. Dokuz sanal oyuncu yanında mavi küreyi al, göz sende olduğunda koniyi gruptan uzağa çevir ve patlamadan önce dışarı çık. Sonra içeri dön. Rol bu turda sabittir.

[Emorzi yayınının](https://kick.com/emorzi/videos/01a270a6-0c20-7a0f-bc03-28bd3ae8483e) 03:00:00 sonrasındaki denemeler örnek alındı. Özellikle 03:34:12–03:34:23 ve 03:39:48–03:40:01 aralıklarını karşılaştır. Zamanlar yaklaşık. Tek oyuncu kamerası ölüm sebeplerini kesinleştirmeye yetmez. Prova, farklı denemelerdeki işaretleri birleştirir.

Ayarlar menüsünde karakter takibi açılıp kapatılabilir. Ekip provası, renkli sığınak, Bingo ve Zikel için geniş açı korunur. Animasyonlar ve modeller `src/actors.js`, ışık ve alan efektleri `src/magic.js` içinde. Örnek yayınlardan alınan görüntü ya da ses dosyaları pakette yer almaz.
