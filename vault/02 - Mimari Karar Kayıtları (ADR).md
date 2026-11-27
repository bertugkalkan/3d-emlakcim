# 🏛️ Mimari Karar Kayıtları (Architecture Decision Records - ADR) - 3D Emlakçım

Bu dokümanda projenin teknik yönünü belirleyen kritik kararlar, gerekçeleri ve sonuçları kayıt altına alınır.

---

### ADR 001: 6 Aşamalı Otonom Harness & Yaşayan İkinci Beyin (Living Memory) Entegrasyonu
* **Tarih:** 2026-11-17
* **Karar:**
  1. `kitabcı` projesinde kanıtlanmış 6 aşamalı otonom boru hattı (`Stage 0 -> Stage 1 -> Stage 2 -> Stage 3 -> Stage 4 -> Stage 5`) projenin omurgası olarak kabul edildi.
  2. Başmimar (`Head`), kullanıcıdan gelen istekleri körlemesine alt ajanlara iletmeden önce **Stage 0 (İstem Denetimi & Sokratik Netleştirme)** filtresinden geçirecek; belirsizliklerde kullanıcıyı mülakata alacaktır.
  3. Proje hafızası konuşma penceresine bağımlı kılınmayıp `vault/` dizinine ve Obsidian masaüstü uygulamasına bağlanmıştır.
* **Gerekçe:** Geliştirme sürecinde bağlam kaybını (context loss) sıfıra indirmek, yanlış varsayımlarla zaman kaybetmemek ve endüstri standardı adversarial testlerle güvenilir teslimat yapmak.

---

### ADR 002: Sinematik Hibrit 3D Deneyim Mimarisi (Pre-rendered Sequences + Interactive Spatial Hotspots)
* **Tarih:** 2026-11-18
* **Karar:**
  1. Ağır, düşük poligonlu ve mobilde VRAM tüketen ham 3D mesh dosyaları yerine; referans videodaki gibi **Fotogerçekçi Sinematik Render Sekansları + Üzerinde Three.js/CSS3D Katmanlı İnteraktif Hotspot Motoru** tercih edildi.
  2. Dış cepheden kata zoom ve odalar arası geçişlerde sinematik animasyonlar kullanılırken; kat seçici slider, kat ışıklandırması, oda etiketleri (`[ Bedroom ]`, `[ Bathroom ]`) ve AI asistanı tamamen canlı DOM & Three.js katmanında çalışır.
* **Gerekçe:**
  - Mobil cihazlarda ve zayıf internet bağlantılarında dahi **60 FPS, sıfır kasma ve 4K mimari görsel kalite** elde etmek.
  - İnşaat firmalarının en çok önem verdiği mimari doku, aydınlatma ve lüks algısını en yüksek kalitede yansıtmak.

---

### ADR 003: 3 Aşamalı Pazar Giriş Stratejisi (Showcase MVP ➔ B2B Agency ➔ SaaS + CRM)
* **Tarih:** 2026-11-18
* **Karar:**
  1. **Faz 1:** Önce 1 adet kusursuz, referans niteliğinde "Showcase MVP" üretilecek (Kule dışı kat seçimi ➔ camdan içeri süzülme ➔ oda hotspotları ➔ AI danışman).
  2. **Faz 2:** Bu vitrin demosu ile firmalara sunum yapılabilecek kurumsal B2B Hizmet & Teklif altyapısı (Ajans Modeli) kurulacak.
  3. **Faz 3:** Satışlar başladıktan sonra ölçeklenme aşamasında Çok Kiracılı SaaS Yönetim Portalı ve dahili Lead/CRM modülü eklenecek.
* **Gerekçe:** Henüz satışı yapılmamış bir ürün için doğrudan karmaşık çok kullanıcılı SaaS ve CRM altyapısı kurarak haftalar kaybetmek yerine; ilk 24-48 saatte karar vericilerin önüne konabilecek büyüleyici bir canlı ürünle sıcak müşteri kazanımına odaklanmak.

---

### ADR 004: Çift Tamponlu Kompozitör, Kayar Pencere Bellek Yönetimi ve B2B VIP Lead Kancası
* **Tarih:** 2026-11-18
* **Karar:**
  1. **Çift Tamponlama (Double Buffering):** Siyah ekran ve FOUC riskini sıfırlamak için görünür Canvas ile arka plan OffscreenCanvas arasında çift tamponlu cross-fade takas mimarisi zorunlu kılındı.
  2. **Kayar Pencereli LRU Önbellek (Sliding Window Cache):** iOS Safari WebKit bellek tavanını korumak için bellekte yalnızca aktif kat $N$ ve $[N-2, N+2]$ aralığındaki dokular tutulacak; pencere dışına çıkan varlıklar bellekten açıkça silinecektir (Heap tavanı < 190 MB).
  3. **Yarış Durumu Kontrolü (AbortController):** Hızlı kat kaydırmalarda (Kat 4'ten 30'a ani geçiş) network kuyruğundaki eski istekler anında iptal edilecek; ekranda yalnızca son kat deterministik olarak belirecektir.
  4. **B2B VIP Lead Gen Entegrasyonu:** Her kat ve oda geçişinde seçili ünite parametreleri (Kat, m², cephe, fiyat) dinamik olarak VIP Concierge modalına ve WhatsApp satış köprüsüne otomatik bağlanacaktır.
* **Gerekçe:** `council-critic` ve `council-scout` müzakereleri sonucunda inşaat firması karar vericilerinin kullandığı mobil cihazlarda OOM çöküşlerini engellemek, 60 FPS akıcılığı garantilemek ve yatırım getirisini (ROI) ilk günden kanıtlamak.

---

### ADR 005: Hibrit AI Sanal Sahneleme (Virtual Staging) ve Bellek İzolasyonlu Çift Doku Mimarisi
* **Tarih:** 2026-11-18
* **Karar:**
  1. **Pre-baked AI Staging Varlıkları:** Canlı vitrinde kullanıcıya bekleme süresi yaşatmamak için 3 stil (`Modern Lüks`, `Japandi`, `Traverten Minimalist`) ve 1 Kaba İnşaat (`Shell & Core`) durumu önceden yüksek çözünürlükte işlenmiş, optik ekseni kilitli fotogerçekçi AVIF/WebP dokuları olarak sunulur. Canlı GPU üretimi vitrinden kesinlikle izole edilmiş, gelecekteki B2B SaaS paneli asenkron kuyruğuna (`/api/v1/staging/generate`) devredilmiştir.
  2. **Katı 2-Doku VRAM Tavanı & `texture.dispose()`:** Mobil Safari WebKit çöküşlerini (OOM Crash) engellemek için GPU belleğinde eşzamanlı olarak sadece aktif 2 adet 360 doku (Before dokusu ve seçili After dokusu) tutulur. Stil değiştirildiğinde veya karşılaştırma kapatıldığında pasif kalan doku anında `texture.dispose()` edilerek VRAM'den tahliye edilir.
  3. **Dokunmatik & Jest İzolasyonu (Explore vs Compare Modu):** Karşılaştırma (Before/After Slider) aktifken Three.js kamera kontrolleri dondurulur (`controls.enabled = false`), yatay dokunma jesti tek başına kaydırıcıya tahsis edilir. Serbest gezinti moduna geçildiğinde kamera kontrolleri yeniden aktifleşir.
  4. **Sıfır Mekansal Bükülme (Zero Spatial Warping):** Ham mekan ile döşenmiş mekanın kamera FOV, pitch ve yaw eksenleri 1:1 kilitlidir; mimari kolonlar ve pencereler tam piksel örtüşmesine sahiptir. Bölme çizgisi donanım hızlandırmalı CSS `clip-path` veya WebGL fragment shader ile 60 FPS'te pürüzsüz çalıştırılır.
* **Gerekçe:** 15-20 saniyelik ham AI GPU inferans bekleme sürelerinin lüks gayrimenkul müşterisi üzerindeki iticiliğini sıfırlamak (<200ms anlık lüks tepki), mobil donanım kısıtlarında Safari çökmesini engellemek ve sezgisel, sıfır çakışmalı bir dokunmatik kullanıcı deneyimi sağlamak.

---

### ADR 006: Asimetrik Kule Cephesi Kalibrasyonu ve Stil Değiştirici (Style Switcher) Cross-Fade Mimarisi
* **Tarih:** 2026-11-19
* **Karar:**
  1. **Kaba İnşaat Görselinin Vitrinden İzolasyonu:** Kullanıcı direktifi ve Stage 1 müzakereleri doğrultusunda, lüks gayrimenkul vitrininde kaba inşaat (raw shell) görselinin ana akıştan çıkarılmasına, yalnızca B2B mimari sunumları için opsiyonel bir arşiv/debug bayrağı (`?mode=raw-archive`) arkasında tutulmasına karar verildi.
  2. **Mekanik Split-Slider Yerine Editoryal Stil Değiştirici (Style Switcher):** `Modern Lüks` ve `Japandi` iç mekan tasarımları farklı mimari planlara (pencere açısı, şömine, duvar oranları) sahip olduğundan; mekanik dikey split-slider kaldırılmıştır (aksine iki odayı yırtacağı ve algısal hata yaratacağı tespit edilmiştir). Bunun yerine **300ms GPU hızlandırmalı pürüzsüz Cross-Fade** ile çalışan editoryal stil değiştirici (`[ Modern Lüks ]` ⇄ `[ Japandi ]`) mimarisi benimsenmiştir.
  3. **Asimetrik Kule Cephesi & Pencere Maskeleme Kalibrasyonu:** Gerçek kule renderında bina sol `%41.5` aksında yer almakta, sağ `%58.5` negatif alan oluşturmaktadır. `calculateWindowBounds` ve `FloorLightingMask` mimari hesaplamaları kule gövdesinin bu yeni asimetrik koordinatlarına göre yeniden kalibre edilmiş, 32 katın tamamında %0 kayma garantilenmiştir.
  4. **Perspektif Kilitli Uzamsal Hotspotlar:** Salon içi alt oda navigasyonu için kullanılan 3D hotspot pinleri (`Bedroom`, `Kitchen`, `Bathroom`), her iki iç mekanda da mimari geçiş kapılarına perspektif referanslı olarak kilitlenmiştir.
* **Gerekçe:** Kullanıcı geri bildirimi ve `council-critic` analizleri sonucunda lüks algısını zedeleyen optik uyumsuzlukların (farklı odaları split-slider ile bölme hatası) engellenmesi, gerçek mimari cepheyle pencere aydınlatmasının piksel piksel örtüşmesi ve sessiz lüks editoryal deneyimin en yüksek standartta tutulması.

---

### ADR 007: Deterministik Kapsamlı Çoklu Cihaz Canlı Tarayıcı Test Mimarisi ve Adversarial Kabul Kapıları
* **Tarih:** 2026-11-19
* **Karar:**
  1. **Çoklu Cihaz Matrisi Doğrulaması:** Kule vitrini ve iç mekan deneyimi yalnızca masaüstünde değil; Masaüstü (1920x1080), Tablet (iPad 768x1024) ve Mobil (iPhone 14 / 390x844) viewport'larında otomatik Playwright senaryolarıyla canlı olarak sınanacaktır.
  2. **Adversarial Dayanıklılık Kriterleri:**
     - **Interrupted Zoom Koruması:** 850ms geçişin ortasında tetiklenen kullanıcı etkileşimlerinde (Back spam, re-enter) durum makinesinin kilitlenmesi veya FOUC engellenecektir.
     - **Rapid Style Switch Spam:** 50ms aralıklarla yapılan stil değiştirme taarruzlarında yarış durumları engellenecek, bellek sızıntısı 0 KB tutulacaktır.
     - **Lüminesans ve Boş Ekran Doğrulaması:** DOM görünürlüğü ile yetinilmeyip canvas ve görsel piksellerinin lüminesansı ölçülerek sahte pozitif (false positive / siyah ekran) riski sıfırlanacaktır.
  3. **Tavizsiz Kapı Kuralı:** Konsolda tek bir `console.error` veya `console.warn` bulunması durumunda sürüm kesinlikle reddedilecek ve bir üst aşamaya geçilmeyecektir.
* **Gerekçe:** Kullanıcı talimatı ve konsey sentezi doğrultusunda "çalışıyor görünüyor" yanılgısını ortadan kaldırmak, mobil ve tablet donanım kısıtlarında sıfır hata ile üretim kalitesini garanti altına almak.

---

### ADR 008: Optik Camdan Süzülme (1.38x Limit & 2700K Flare), Hacimsel Pencere Işığı ve 3 Segmentli Prestijli Kat Seçici
* **Tarih:** 2026-11-19
* **Karar:**
  1. **Camdan Süzülmede Scale Tavanı (Maksimum 1.38x & Sıfır Pikselleşme):** Önceki 4.2x büyütme kule cephe görselini yırtıp pikselleştirdiği için kaldırıldı. Yeni mimaride kule ölçeklemesi **1.38x** ile sınırlandırılmıştır.
  2. **2700K Specular Glass Flare & Reflection Wipe:** Sinematik derinlik hissi kaba zoom yerine; seçili pencereye yaklaşıldıkça devreye giren 2700K specular cam parlaması (glass flare), radial ışık patlaması ve 850ms `cubic-bezier(0.16, 1, 0.3, 1)` eğrisi ile sağlanan yumuşak cross-dissolve illüzyonu ile verilir.
  3. **Hacimsel Pencere Hacmi (%4.5 Dikey Açıklık & Tavan/Zemin Işık Sızıntısı):** Düz 2D sarı kutu maske yerine; kat pencere açıklığı dikeyde **%4.5** oranına genişletilmiş; tavan ve zemin pervazlarına sızan dikey ışık gradyanı (`linear-gradient`) ve mimari mullion (cam bölme) ızgarası ile 3D hacimsel mimari aydınlatma oluşturulmuştur.
  4. **Koyu Cam VIP Kapsülü (Floating Dark Glass Pill):** Kule üzerinde kat hizasında yüzen basit rozet yerine; minimalist koyu füme cam (`rgba(10, 16, 26, 0.75)`, `backdrop-filter: blur(12px)`), pirinç aksan ve koleksiyon adı içeren lüks VIP kapsülü (`LEVEL 14 | SKY RESIDENCE`) entegre edilmiştir.
  5. **3 Koleksiyon Segmenti & Mimari Kademe Cetveli:** Kule katları 3 prestijli koleksiyona ayrılmıştır:
     - `Kat 4 - 10: Garden Residence`
     - `Kat 11 - 22: Sky Residence`
     - `Kat 23 - 32: Penthouse Collection`
     Kat kaydırıcı cetveli mimari altın/bronz segment kademe işaretleriyle zenginleştirilmiştir.
* **Gerekçe:** Aşırı zoom kaynaklı piksel bozulmalarını sıfırlamak, Apple standartlarında editoryal sessiz lüks algısını kule üzerinde hissettirmek ve üst düzey gayrimenkul karar vericilerine (CEO / Yatırımcı) hitap eden prestijli koleksiyon hiyerarşisi sunmak.

---

### ADR 009: İnteraktif Bina Slot Gridi, Zero-glTF 3D Kuşbakışı Kat Kesiti (Isometric Floor Plate) ve 3 Kademeli Durum Makinesi
* **Tarih:** 2026-11-19
* **Karar:**
  1. **İnteraktif Kule Gridi (`TowerInteractiveGrid.ts`):** 
     - Yalnızca harici cetvelden değil; doğrudan binanın fotogerçekçi cephesi üzerinden kat seçimi sağlanmıştır. Kule gövdesi üzerinde 29 konut katı (Level 4..32) için görünmez/yarı saydam etkileşim slot ızgarası kurulmuştur.
     - Masaüstünde kat üzerine gelindiğinde (hover) kule penceresi yumuşakça ışıldar, tıklandığında kamera ve ışık o kata odaklanır.
     - Mobilde dikey dokunmatik sürükleme (touch scrubbing) esnasında parmağın altında kalmayan +60px ofsetli mimari "Magnifier HUD Kapsülü" ile anlık kat seçimi sağlanır.
  2. **Zero-glTF 3D Prosedürel Kuşbakışı Kat Kesiti (`IsometricFloorStage.ts`):**
     - Dışarıdan ağır 30-50 MB glTF/OBJ dosya indirme gecikmesini ve CDN maliyetini sıfırlamak için Three.js ile yerel, sıfır-gecikmeli prosedürel 3D mimari kat kesiti motoru kurulmuştur.
     - Geometri bileşenleri: Parke/traverten zemin döşemesi, kavisli marina cephe terası, 1.2m yükseklikte kesit duvarları (architectural section cut), şeffaf cam korkuluklar ve 4 ana fonksiyonel yaşam alanı (Living Room, Master Suite, Gourmet Kitchen, Terrace).
     - Kat kesiti üzerinde uzamsal 3D `[ Living Room • 68 m² ]` etkileşim hotspot'u konumlandırılır. Tıklandığında camdan süzülme ile doğrudan salon içine geçiş yapılır.
  3. **Deterministik 3 Adımlı Durum Makinesi (`MacroState: TOWER ⇄ FLOOR_PLATE ⇄ INTERIOR`):**
     - Uygulama durum hiyerarşisi 3 değişmez makro faza bağlanmıştır:
       - `TOWER`: Dış cephe kulesi, bina gridi, kat seçici cetvel.
       - `FLOOR_PLATE`: Kuşbakışı izometrik 3D kat kesiti, alan bölüntüleri, oda hotspot'u.
       - `INTERIOR`: Salon merkezi, 360 fotogerçekçi tur, stil değiştirici (`Modern Lüks ⇄ Japandi`).
     - Browser `History API` (`pushState` ve `window.onpopstate`) entegre edilerek mobil geri tuşuna basıldığında siteden çıkmadan `INTERIOR -> FLOOR_PLATE -> TOWER` sıralı geri dönüşü garanti altına alınmıştır.
* **Gerekçe:** `AGENTS.md` Madde 5'te tanımlanan 4 adımlı kurumsal omurgayı (İnteraktif Kule ➔ Kuşbakışı Kat Kesiti ➔ Daire/Oda Seçimi ➔ İç Mekan Turu) hayata geçirmek, glTF indirme beklemesini sıfırlayarak anlık 60 FPS 3D deneyim sunmak ve üst düzey gayrimenkul yatırımcılarına projenin mimari hacmini hissettirmek.

---

### ADR 010: Deterministik 4 Aşamalı Makro Navigasyon ve Mobil Katlanabilir Alt Çekmece (Bottom Sheet) Mimarisi
* **Tarih:** 2026-11-20
* **Ayrıntılı Doküman:** `vault/02 - Mimari Kararlar (ADR)/ADR-010 - Deterministik 4 Asamali Makro Navigasyon ve Mobil Bottom Sheet Mimarisi.md`
* **Karar:**
  1. **Deterministik 4 Kademeli Durum Makinesi (`TOWER ⇄ FLOOR_PLATE ⇄ UNIT_SELECT ⇄ INTERIOR`):** Navigasyon durum makinesi 4 kademeye genişletilmiş; `src/main.ts` ve `MacroNavigationController.ts` içindeki durum kirliliği giderilerek (`DEFECT-NAV-01`), geri tuşuna basıldığında salondan kuleye atlama hatası kalıcı olarak engellenmiştir.
  2. **Doğrudan Giriş ve Geri Navigasyon Eşitlemesi:** `enterSuiteInterior()` doğrudan kule üzerinden çağrıldığında `previousMacroState = 'TOWER'` olarak kaydedilir; `#btn-back-nav` ve `Escape` hiyerarşisi hem buton etiketinde hem de durum geçişinde daima %100 simetrik çalışır.
  3. **Yazım ve Boyut Duyarsız URL Çözümleme:** `?view=INTERIOR`, `?view=FLOOR_PLATE`, `?view=UNIT_SELECT` gibi büyük/küçük harf veya tire/alt çizgi ile gelen tüm parametreler normalize edilir.
  4. **Katlanabilir Alt Çekmece Mimarisi (`.choose-floor-panel.sheet-collapsed` / `.sheet-expanded`):** 375x812 mobil ekranlarda ekranın %71'ini kaplayıp Kat 4-26 aralığındaki kuleyi bloke eden sabit kart yerine, kapalıyken 48px peek tutamaç ile %90'ın üzerinde dokunmatik açıklık sağlayan ve tıklandığında 78vh'ye açılan alt çekmece mimarisi getirilmiştir.
  5. **Duyarlı Başlık ve 44x44px Dokunma Hedefleri:** `#btn-register-interest` butonu mobil ekrana hapsedilmiş ($x + \text{width} \le 375\text{px}$) ve tüm butonlar minimum 44x44px dokunma alanına kilitlenmiştir.
* **Gerekçe:** Salondan geri dönüşte kat planını atlama hatasını (DEFECT-NAV-01) çözmek, mobil cihazlarda kule katlarının seçilebilmesini garantiye almak ve Apple standartlarında editoryal lüks deneyim sunmak.

---

### ADR 011: Faz 3 Çok Birimli Prosedürel Kat Planı, Merkezi Çekirdek ve Tipoloji Mimarisi
* **Tarih:** 2026-11-20
* **Ayrıntılı Doküman:** `vault/02 - Mimari Kararlar (ADR)/ADR-011 - Faz 3 Cok Birimli Prosedurel Kat Plani Cekirdek ve Tipoloji Mimarisi.md`
* **Karar:**
  1. **Prosedürel Mimari Çekirdek & Çoklu Daire Tipolojisi (`IsometricFloorStage.ts`):** 
     - Dışarıdan ağır 30-50 MB glTF dosya yükü olmaksızın, Three.js ile yerel prosedürel çekirdek altyapısı (fırçalanmış bronz asansör şaftları, yangın merdiveni koridoru, taş döşeme sirkülasyon koridoru) kurulmuştur.
     - Kat seviyesine göre 3 dinamik tipoloji mimarisi tanımlanmıştır:
       * `Garden Suites (Kat 4-10)`: 3 bağımsız rezidans (145-185 m²), peyzajlı teraslar, botanik saksılıklar.
       * `Sky Residences (Kat 11-22)`: 2 geniş panoramik rezidans (215-260 m²), boydan boya cam cepheler.
       * `Penthouse Collection (Kat 23-32)`: Kat 23-29 dubleks gökyüzü villaları (340-380 m²), Kat 30-32 tam kat ultra-lüks malikane (620 m², özel asansör holü, çatı sonsuzluk havuzu).
  2. **Raycasting ile Daire İnceleme ve Şampanya Işıltısı:** Daire zeminleri üzerine gelindiğinde `#e8c97e` (yoğunluk 0.35) şampanya ışıltısı yanar; imleç ayrıldığında `#000000` değerine milisaniyesinde ve kalıntısız geri döner.
  3. **Daire Bilgilendirme Kartı (`UnitBriefingCard.ts` - UNIT_SELECT Durumu):** Daire tıklandığında sağ altta sessiz lüks editoryal cam kart belirir: Bağımsız bölüm adı, m² / sq ft, oda kırılımları, güncel para birimi (AED/USD) ve iç mekana geçişi başlatan `[ ENTER RESIDENCE ➔ ]` butonu.
* **Gerekçe:** Kat boyunca aynı kalan 1 odalı örnek daire kusurunu (DEF-03) ortadan kaldırmak, yatırımcılara gerçek kat planı bölüntülerini ve çekirdek mimarisini 60 FPS hızla ve sıfır dosya indirme beklemesiyle sunmak.

---

### ADR 012: Optik Speküler Cam Geçişi (2700K Flare Cross-Dissolve) ve Sınırlandırılmış OrbitControls Mimarisi
* **Tarih:** 2026-11-20
* **Ayrıntılı Doküman:** `vault/02 - Mimari Kararlar (ADR)/ADR-012 - Optik Spekuler Gecis ve OrbitControls Kisit Mimarisi.md`
* **Karar:**
  1. **Açık Kaynak `three/examples/jsm/controls/OrbitControls` Entegrasyonu & Sınırlandırılmış Kinematik:**
     - Kullanıcının modeli kaybetmesini veya zemin altına inmesini engellemek için katı kısıtlar getirilmiştir: Mesafe `[14..45]`, polar açı `[30°..83°]` (asla yer altına inmez), pan eksen kilidi `[-12..12]` (X/Z) ve `[0..6]` (Y), yumuşak sönümleme (`dampingFactor = 0.05`).
     - Jest izolasyonu: `>6px` imleç/dokunma hareketi kamera döndürme olarak işlenirken; statik tıklamalar Three.js `Raycaster` ile daire seçimine tahsis edilir.
  2. **2700K Specular Glass Flare Cross-Dissolve Geçişi:**
     - Katman sıralaması (`z-index`) kilitlenmiştir: `.specular-glass-flare` (`z-index: 20`) > `.isometric-floor-stage` (`z-index: 15`) > `.living-room-hub` (`z-index: 10`).
     - 750ms kamera süzülüşünün son 350ms'sinde (`progress >= 0.53`) parlama opaklığı `0.85` seviyesine çıkarılır.
     - Parlamanın zirve yaptığı anda 3D sahne kapatılıp salon açılır; ardından parlama 350ms içinde `0.00` seviyesine sönümlenerek sıfır görsel sıçrama (zero visual pop) ile kesintisiz bir mimari geçiş sağlanır.
* **Gerekçe:** 3D kat kesitinde oryantasyon kaybını sıfırlamak, salon geçişindeki görsel kırılma ve siyah kare risklerini ortadan kaldırmak, ve fotogerçekçi sinematik derinliği garanti altına almak.

---

### ADR 013: Kule Kavisli Mimari Katmanlama (Curved Balcony Clip-Path & Cove Glow) ve Zorunlu 4 Adımlı Kesintisiz Omurga İcrası
* **Tarih:** 2026-11-21
* **Karar:**
  1. **Kule Kavisli Mimari Katmanlama (Curved Balcony Clip-Path & Cove Glow):**
     - Düz dikdörtgen sarı ışık kutusu ve binayı perdeleyen hantal kart yapıları tamamen terk edilmiştir.
     - Kule cephesinin Marina Horizon kavisli balkon geometrisi (`x: 0% - 41.5%`) matematiksel ve CSS `clip-path: polygon(...)` / eğrisel maske katmanına dönüştürülmüştür.
     - Aydınlatma mimarisi: Parapet arkasından ve kavisli balkon tavanından süzülen 2700K gizli koy aydınlatması (Cove Glow / Linear Warm Wash) ile organik mimari derinlik kazandırılmıştır.
  2. **Zorunlu 4 Adımlı Kesintisiz Omurga İcrası (Zero-Bypass Architecture):**
     - Kule kat seçiminden doğrudan iç mekana atlayan tüm kestirmeler (INTERIOR bypass) iptal edilmiştir (`src/main.ts` içindeki `onEnterClicked` doğrudan `FLOOR_PLATE` durumunu tetikler).
     - Değişmez Makro Akış:
       - **1. TOWER (Kule):** Kat seçimi (Bina slot tıklaması veya kademe cetveli).
       - **2. FLOOR_PLATE (3D Kat Kesiti):** "ENTER" veya "EXPLORE 3D FLOOR PLATE" tıklandığında açılan 3D aksonometrik kat planı.
       - **3. UNIT_SELECT (Daire Seçimi):** Kat kesiti üzerinde bağımsız bölüme tıklama ve `UnitBriefingCard` açılışı.
       - **4. INTERIOR (İç Mekan Turu):** `UnitBriefingCard` içindeki "ENTER RESIDENCE" ile fotogerçekçi salona süzülüş.
     - Geri Navigasyon: `INTERIOR -> UNIT_SELECT / FLOOR_PLATE -> TOWER` sıralı geri dönüş ve History API (`popstate` / Escape) tam uyumluluğu.
* **Gerekçe:** Mimari gerçekçiliği bozan "yapay sarı kutu" etkisini yok etmek, `AGENTS.md` Madde 5'te tanımlanan 4 adımlı makro omurgayı tavizsiz uygulamak ve kullanıcıyı daire seçmeden salona sokan mantıksal hataları kalıcı olarak ortadan kaldırmak.

---

### ADR 014: Archaiflow Mimarisi (Home Directory Drawer, 3D Spatial Unit Pins & Sleep-Mode VIP Concierge)
* **Tarih:** 2026-11-21
* **Karar:**
  1. **Archaiflow Daire Dizin Çekmecesi (`HomeDirectoryDrawer.ts`):**
     - Kullanıcının doğrudan ünite arayabileceği "Select your home" editoryal dizin çekmecesi kurulmuştur.
     - 3 koleksiyon sekmesi (`Garden Suites`, `Sky Residences`, `Penthouse Collection`), dinamik daire kartları (m², sq ft, oda, cephe, fiyat), para/ölçü birimi senkronizasyonu ve kule/kat iki yönlü hover-select entegrasyonu sağlanmıştır.
  2. **3D Uzamsal Numaralı Daire Pinleri (`SpatialUnitPinsLayer.ts`):**
     - Kat planındaki daireler üzerine 3D dünya koordinatlarından ekran pikseline yansıtılan (`vector.project(camera)`) interaktif numaralı pinler (`1401`, `1402`) yerleştirilmiştir.
     - Kinematik & Culling kuralları: Kamera arkasında veya dik açılarda kalan pinler dot product hesabı ile elenir (`camera-facing culling`), `>6px` imleç hareketi kamera döndürme olarak izole edilir. Tıklanan pin daireyi seçer ve `UNIT_SELECT` durumunu tetikler.
  3. **Archaiflow Alt Aksiyon Çubuğu (`ArchaiflowActionBar.ts`):**
     - Kat kesitinde seçili daire için altta beliren minimalist editoryal bar: `← ALL HOMES` (tüm kata dönüş), daire künyesi, `[ WALK INSIDE ➔ ]` (iç mekana süzülme) ve `[ BOOK A CALL ]` (VIP Concierge tetikleme).
  4. **Performans Koruyucu Sleep-Mode VIP Concierge Modal (`VipConciergeModal.ts`):**
     - Traverten dokulu lüks randevu formu ve ön-doldurulmuş WhatsApp satış köprüsü (`https://wa.me/...`).
     - Pil ve VRAM optimizasyonu: Modal açıkken Three.js ve kule render döngüsü tamamen uyku moduna (`isRenderingPaused = true`) alınır, CPU/GPU kullanımı sıfırlanır; modal kapandığında döngü uyanır.
* **Gerekçe:** Archaiflow referans standardında kusursuz daire seçimi ve gezinme deneyimi sağlamak, 3D kat planındaki daireleri anında erişilebilir kılmak ve yatırımcı adaylarını sıcak WhatsApp lead'ine dönüştürürken donanım kaynaklarını korumak.

---

### ADR 015: Vespera Bosphorus v2 — Saf Archaiflow Hibrit (3A), Unified SVG-Native Sahne, Anchor-First AI Görsel Kanonu & Hexagonal Manifest Mimarisi
* **Tarih:** 2026-11-22
* **Ayrıntılı Doküman:** `vault/02 - Mimari Kararlar (ADR)/ADR-015 - Vespera Bosphorus v2 Saf Archaiflow Hibrit ve Unified SVG-Native Mimarisi.md`
* **Karar:**
  1. **React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion + Zod** modern bileşen mimarisi ile sıfırdan temiz kurulum.
  2. **Unified SVG-Native Sahne (`<svg viewBox="0 0 1600 900">`):** `<image>` ve `<polygon>` tek koordinat uzayında birleştirilerek tüm viewport'larda `0.0 px` kayma garantisi.
  3. **22 Görsellik Visual Canon & Anchor-First Img2Img:** 1 Kule (%34 merkez safe-zone) + 2 Kat Kesiti + 3 İzometrik Daire Planı + 4 İmza Oda × (1 Empty Master Plate + referanslı 3 stil: Modern Lüks / Minimalist / Japandi). Tüm görseller `1920w`/`960w` WebP; poligonlar üretim sonrası ızgara kalibrasyonuyla kilitlenir.
  4. **Hexagonal `IProjectRepository` + `ProjectManifestV1`:** Faz 1 Statik JSON'dan Faz 2 FastAPI + Çoklu Proje/Butik Apartman yapısına 0 satır UI değişikliğiyle geçiş.
  5. **Double-Buffered `img.decode()` & Query-Canonical History API:** Stil/boş-eşyalı geçişlerinde 0 siyah kare, hiyerarşik tarayıcı geri tuşu, TR/EN, TRY/USD/EUR, m²/sq ft, Daire Rehberi Direct-Jump ve WCAG 2.2 AA.
* **Gerekçe:** Dergi kapağı görsel gerçekçiliği, mobilde 60 FPS / <50 MB RAM disiplini, sıfır perspektif zıplaması ve hem büyük kule hem butik inşaat projelerine hızla uyarlanabilir ticari ölçeklenebilirlik sağlamak.

---

### ADR 016: Vespera Bosphorus v3 — Retina AVIF Boru Hattı, Canlı Video Hero (Üst Cephe Keskinlik Maskesi), Sinematik Kamera Koreografisi ve Mekansal Oda Portalları
* **Tarih:** 2026-11-24
* **Ayrıntılı Doküman:** `vault/02 - Mimari Kararlar (ADR)/ADR-016 - Vespera v3 Retina AVIF Pipeline, Canlı Video Hero ve Mekansal Oda Portalları.md`
* **Karar:**
  1. **Retina AVIF + WebP Medya Boru Hattı (`D1=A`):** `withoutEnlargement: true`, `lanczos3`, hafif mimari `sharpen(0.5)` ve 3 katmanlı (`w960` / `w1920` / 2K kaynaklarda `w2560`) dual-codec AVIF+WebP üretimi; yetim `public/assets/vespera/raw/` (`-6.0 MB`) temizlendi; tek unified DPR+AVIF+Save-Data seçici (`selectResponsiveImageSrc`) ve uyarlanabilir LRU (`3` mobil / `5` masaüstü) devreye alındı.
  2. **Canlı Video Hero & Üst Cephe Keskinlik Maskesi (`D2=A`):** `AmbientHeroVideo` (`<foreignObject>` yasak, `computeSvgMediaRect` ile `<= 0.5 px` senkron) + SVG üst cephe `<mask>` (`upperFacadeMaskY: 640`) ile `w2560` AVIF bina cephesi jilet keskinliğinde korunurken alt Bebek sahili yayaları/Boğaz suyu `1080p`/`720p` döngüden akar; `enabled: false` iken `0 byte` yük, `build-hero-video.mjs --enable-manifest` ile 0 kod değişikliğiyle aktive edilir.
  3. **İnce Yüzer Chrome, Sağ Kat Seçici Kart & Çerçevesiz Oda Altyazısı (`D3=A`, `D4=A`, `D5=A`):** `52px` şeffaf üst bar (`utility-popover-trigger` tek kapsülde 7 tercih + bağlamsal `nav-back-btn`), sağ gökyüzünde poligonlarla çakışmayan `TowerFloorSelectorCard` + SVG `tower-elevation-leader`, `ROOM_VIEW`'da çerçevesiz scrim altyazısı + `room-unit-telemetry-toggle` ve yüzer `RoomStyleToolbar` (`layoutId="vespera-active-style"`).
  4. **Poligon-Merkezli 4 Aşamalı Kamera Koreografisi & Mekansal Oda Portalları:** `AGENTS.md` Madde 5 (4 adımlı omurga) korunarak poligon-merkezli `drill-in`/`pull-out`, 2700K opacity-only `SpecularTransitionVeil`, çift yuvalı (`<= 2 <img>`) `DoubleBufferedRoomViewer` ve tipoloji-filtreli (`1+1`'de `guest-study` gizli) `RoomPortalOverlay` (`9` kalibre kapı portalı) entegre edildi.
* **Gerekçe:** Retina/4K ekranlardaki 7 görsel yumuşaklık kök nedenini (`RC-1`..`RC-7`) kalıcı olarak gidermek, referans sinematik video akışkanlığını Quiet Luxury + WCAG 2.2 AA + Safari `< 90 MB` medya RAM disipliniyle birleştirmek.


---

### ADR 017: Vespera Bosphorus v3-M5 — Landing Page Mimari Cam Navbar, Sol-Alt Editoryal Plak ve Proje Dosyası Modalı
* **Tarih:** 2026-11-27
* **Ayrıntılı Doküman:** `vault/02 - Mimari Kararlar (ADR)/ADR-017 - Vespera v3-M5 Landing Page Mimari Navbar, Editoryal Plak ve Proje Dosyası.md`
* **Karar:**
  1. **56px Mimari Füme Cam Navbar (`TopEditorialBar.tsx`):** `TOWER` aşamasında Vespera monogramı, `BEBEK · 41°04'N`, 4 işlevsel sekme (`Kule`, `Kat Planları`, `Mimarî`, `Konum`), `[ TR · ₺ · m² ]` popover, canlı müsait sayaclı `[ ENVANTER · N ]` ve `[ RANDEVU ]` eklendi.
  2. **Sol-Alt Editoryal Kule Plağı (`TowerEditorialPlaque.tsx`):** Masaüstünde (`lg+`) 7 kat poligonuyla `0 px²` çakışmayla sol-alt negatif alanda proje başlığı, dinamik metrikler ve eylem düğmeleri; tablet/mobilde kuleyi %100 açık bırakan sahne altı şerit.
  3. **Mimari Proje Dosyası Modalı (`ProjectDossierModal.tsx`):** `Mimarî & Malzeme`, `Bebek & Konum` ve `Özel Randevu` sekmeleri (WCAG 2.2 AA `role="dialog"`, odak tuzağı, Escape kapanışı).
* **Gerekçe:** Kullanıcının açılış ekranındaki aşırı sadelik geri bildirimini Quiet Luxury çizgisini ve 4 adımlı omurgayı bozmadan kurumsal vitrin seviyesine taşımak (`63/63` canlı Playwright QA PASS).
