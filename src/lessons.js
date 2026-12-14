// Seconds refer to Onlyou's Normal clear. Timers are local practice values.
export const lessons = [
 ['halka','Çift halka',17,6.2,'Her mor halka ayağına yaklaşırken bir kez zıpla.','Yerde kal ve halkanın sana yaklaşmasını bekle. Her dalga için bir kez Boşluk tuşuna bas. Blok ve kaçış halkayı durdurmaz.'],
 ['acilis','Kuyruk ve pençe',4,7,'Kuyruktan yana kaç, ardından ön saldırı için arkaya geç.','Önce arkadaki taramadan çık. İkinci vuruş öne gelir. Nefes için arkada kal. Vuruş anında kırmızı alandan uzak dur.'],
 ['kule','Küre yakalama',27,9,'İki küre yakala. İlk küre inince yeni boş kuleye koş.','Diğer oyuncuların durduğu kuleleri bırak. Kırmızı küreyi tank blokla alır. İkinci sette boş kule taraf değiştirir.'],
 ['daralma','Arena daralması',43,7,'İçeri koş, sonra merkezden yayılan hortumların arasından geç.','Dış çember kapanmadan merkeze dön. Hortumların arasındaki boşluğu takip ederek işaretli mavi küreye yetiş.'],
 ['goz','Göz işareti',58,5,'Bakışı ekipten uzağa çevir. Koni sabitlenince yana kaç.','Göz sende. İşaret seni takip ederken takım arkadaşlarını koninin dışında tut. Kilitten önce kaçarsan saldırı seni izler.'],
 ['darbe','Çift darbe',101,6,'Mor alan sabitlenince dışına çık. İkinci vuruşa kadar geri dönme.','İlk iki saniyede arkadaşlarından uzaklaş. İşaret durunca koş veya Shift ile atıl. Aynı alan ikinci kez patlar.'],
 ['patlama','Merkez patlaması',75,6,'Dış çembere çık, patlamadan sonra merkeze dön.','Merkezdeki patlama bitene kadar ince dış kuşakta kal. Sonra dış kuşak kapanırken hemen geri dön.'],
 ['hortum','Hortum takibi',85,10,'Hortumu ekipten uzak tut. Artı şeklindeki saldırılarda çapraza geç.','Hortum seni kovalıyor. Dıştan dönerek takip ettir. Zemin işareti dolduğunda dört kolun arasında kal.'],
 ['bingo','Bingo I',169,15,'İki farklı kare aç, mavi küreyi al ve parlayan kareye sığın.','Daire sabitlenince komşu kareye geç. Eski karede patlama olur. İki kare açtığında ekip kalanları tarar. Orta şeritten kaç ve küreyi aldıktan sonra güvenli kareye gir.'],
 ['zikel','Zikel çizgileri',224,17,'Önce çizginin dışında bekle. Vuruştan sonra aynı şeride gir.','Yatay, çapraz, yatay ve ters çapraz şeritleri izle. Lazerler güney, batı, doğu ve kuzeyden gelir. Şeridin güvenli kalan bölümünü seç.'],
 ['kule-halka','Küre ve halka',243,7,'Kürene yerleş ve iki dalgayı da zıplayarak geç.','Kuleye erken var. Tank rolündeysen ilk zıplayışta Q ile blok aç, küreyi aldıktan sonra bloğu bırakıp tekrar zıpla.'],
 ['renk','Renk ayrımı',258,8,'Maviysen sola, kırmızıysan sağa geç. Karşı renkten uzak dur.','Kamera başlangıç yönündeyken mavi batıda, kırmızı doğuda. Kendi tarafında kalırken iki halkayı da atla.'],
 ['firtina','Hortum ve halka',270,8,'Hortumlardan uzaklaşırken iki halkayı zamanında atla.','Kenar boyunca ilerle. Biri seni izlerken diğeri karşıdan gelir. Halkalar yaklaşınca hareket ederken zıpla.'],
 ['nefes','Süpüren nefes',284,8,'Karşı kenara geç. Nefesten sonra işaretlenince çift darbeden çık.','Parlayan taraf başlangıç yönü. Karşı taraftaki dar boşluğa koş ve süpürme bitene kadar orada kal. Sonra işaret sabitlenince aynı kenar boyunca kaç.'],
 ['bingo-2','Bingo II',297,15,'İlk kareden sonra küreye koş. Halkaları atla ve güvenli kareyi bul.','Küre erken iniyor. Bir kare açıp hemen küreyi al, ardından ikinci kareyi aç. Dalgaları atlarken takımın bulduğu güvenli kareye geç.'],
 ['kanat','Kanat vuruşları',356,6,'Boş dilime geç. İlk vuruş bitince karşı dilime koş.','İki vuruşun güvenli tarafı farklı. Ortaya yakın bekleyerek mesafeyi kısalt. İstersen iki vuruşu da Q ile blokla.'],
 ['koruma','Renkli sığınak',380,8,'Kendi rengindeki boş alana son bir saniyede gir.','Dolu alanları takım arkadaşlarına bırak. Koruma girişte başlar ve 1,5 saniye sürer. Yakında bekle ve süre dolmadan içeri adım at.']
].map(([id,name,video,length,goal,guide],i)=>({id,name,video,length,goal,guide,phase:i<9?1:2,i}))
export const clock = sec => [Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':')
export const videoURL = sec => 'https://www.youtube.com/watch?v=Nd3V3NMU6KA&t='+sec+'s'

export const rehearsal={
 id:'ekip',name:'Ekip provası',phase:1,length:15,
 goal:'Mavi küreni al. Nefesi yana bırak ve ejderha yükselince dışarı koş.',
 guide:'Dokuz sanal oyuncuyla ilk fazı çalış. Kesik çizgili mavi kuleyi tut, göz sendeyken nefesi ekibin uzağına çevir. Koni kilitlenince çık. Ejderha havalanır havalanmaz dış kuşağa koş ve mor ışık söndüğünde geri dön. Kick kaydında 03:34:12 ve 03:39:48 civarını karşılaştır. Bu provada süreler kısaltıldı.',
 source:'https://kick.com/emorzi/videos/01a270a6-0c20-7a0f-bc03-28bd3ae8483e'
}
