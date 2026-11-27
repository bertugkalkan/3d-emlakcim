# ADR-012: Optik Speküler Cam Geçişi (2700K Flare Cross-Dissolve) ve Sınırlandırılmış OrbitControls Mimarisi

* **Durum:** KABUL EDİLDİ (APPROVED)
* **Tarih:** 2026-11-20
* **Yazarlar:** Deliberative Council (council-scout, council-critic, council-planner)
* **Uygulayıcı & Denetçi:** Teamwork Remediation Wave 2 & Forensic Auditor
* **İlgili Dosyalar:** `src/engine/IsometricFloorStage.ts`, `src/main.ts`, `src/styles/main.css`, `tests/e2e_phase3_full_spine.mjs`, `tests/e2e_gate4_matrix.mjs`

---

## 1. Bağlam ve Problem Tanımı

3D Emlakçım Faz 3 mimarisinde kullanıcıların kat kesitini özgürce inceleyebilmesi ve ardından seçilen dairenin salonuna fotogerçekçi bir hisle geçiş yapabilmesi hedeflenmiştir. Ancak ön denetimlerde şu riskler ve teknik problemler izole edilmiştir:

1. **Kat Kesitinde Kamera Kısıtlarının Olmayışı veya Modelin Kaybolması (DEF-11):**
   - Kullanıcıya serbest `OrbitControls` verildiğinde, kameranın zemin altına inmesi (ters dönme), modelin ekran dışına kaybolması (sonsuz pan) veya aşırı zoom ile geometriye girmesi gibi kritik 3D oryantasyon kayıpları yaşanmaktadır.
   - Dokunmatik cihazlarda kamera döndürme hareketi ile daire seçim tıklamasının çakışması (gesture collision) riski mevcuttur.
2. **Kat Kesitinden İç Mekana Geçişte Görsel Kırılma ve Sıçrama (DEF-07):**
   - 3D kat kesitinden salon fotoğrafına geçerken Three.js canvas'ının aniden kapatılıp 2D DOM elementinin aniden açılması görsel bir sıçramaya (visual popping), siyah kare riskine ve mekan algısının kopmasına neden olmaktaydı.
   - Önceki denemelerde optik parlamayı sağlayan `.specular-glass-flare` katmanının `z-index` değeri (12), 3D canvas (`z-index: 15`) altında kaldığı için parlama efekti sahne arkasında gizlenmekteydi.

---

## 2. Alınan Kararlar

### A. Sınırlandırılmış ve Sönümlü OrbitControls Mimarisi (`IsometricFloorStage.ts`)
Three.js resmi açık kaynak `three/examples/jsm/controls/OrbitControls` modülü projeye entegre edilmiş ve katı kinematik sınırlarla donatılmıştır:

1. **Katı Polar ve Mesafe Sınırları:**
   - **Mesafe (Zoom) Sınırı:** $14.0 \le \text{distance} \le 45.0$ (Kullanıcı modeli ne aşırı büyütüp içini boş görebilir ne de minyatürleştirip kaybedebilir).
   - **Polar Açı Sınırı:** $30^\circ \le \theta \le 83^\circ$ ($0.52 \text{ rad} \le \theta \le 1.45 \text{ rad}$). Kamera asla yer seviyesinin altına inemez, kat kesitini alttan göremez ve tepe dik açısından kilitlenemez.
   - **Yatay (Azimuth) Döngü:** $360^\circ$ serbest orbital dönüş.
2. **Pan Sınırlandırması ve Hedef Kilidi:**
   - Kamera hedefi (target vector) X ve Z eksenlerinde $[-12.0, 12.0]$, Y ekseninde $[0.0, 6.0]$ koordinat kutusuna (`target.clamp`) kilitlenmiştir. Model asla ekran dışına kaçırılamaz.
3. **Ataletsel Sönümleme (Inertia Damping):**
   - `enableDamping = true` ve `dampingFactor = 0.05` ile Apple ürünlerindeki fiziksel malzeme ağırlığı hissi kazandırılmıştır.
4. **Jest İzolasyonu (Drag vs Click):**
   - Pointer basıldığında başlangıç koordinatı kaydedilir; eğer imleç hareketi `>6px` ise bu hareket orbital döndürme/kaydırma olarak sınıflandırılır ve Raycast daire seçimi bastırılır. Statik tıklamalar ise daire seçimi olarak işlenir.

### B. 2700K Specular Glass Flare Cross-Dissolve Geçiş Mimarisi
1. **Z-Index Yığın Düzeni (Stacking Context Isolation):**
   - `.specular-glass-flare` katmanının `z-index` değeri **20** olarak belirlenmiştir.
   - Hiyerarşik katman düzeni:
     $$\text{zFlare (20)} > \text{zStage (15)} > \text{zHub (10)} > \text{zCompositor (1)}$$
   - Bu sayede optik parlama hem 3D Three.js canvas'ının hem de iç mekan salonunun üzerinde kusursuz bir optik perde vazifesi görür.
2. **Kamera Süzülüşü (Dolly) ile Aşamalı Optik Aydınlanma:**
   - `transitionToInterior(unitId)` fonksiyonu 750ms süreyle Three.js kamerasını ilgili dairenin salon penceresine doğru yumuşakça yaklaştırır (`Vector3.lerp`).
   - Kamera hareketi sürerken her karede normalize edilmiş ilerleme (`progress = elapsed / duration`) dışarıya yayınlanır.
   - İlerleme son 350ms'ye (`progress >= 0.53`) ulaştığında `.specular-glass-flare` opaklığı donanım hızlandırmalı CSS geçişiyle `0.85` seviyesine çıkarılır.
3. **Parlama Zirvesinde Sahne Takası ve Yumuşak Açılış (Dissolve):**
   - Parlamanın zirveye ulaştığı (opaklık 0.85) anda camın arkasında sahne takası gerçekleşir:
     - `livingRoomHub.open(this.currentFloor)` salon 360 panoramasını hazırlar.
     - `isometricFloorStage.setVisible(false)` 3D sahneyi gizler.
   - Hemen ardından `.specular-glass-flare` opaklığı 350ms içinde `0.00` değerine indirilir.
   - Kullanıcı için bu geçiş; camın güneşte parlaması, içeriye dolan sıcak 2700K altın ışık huzmesi ve ışığın dağılmasıyla birlikte salonun içinde beliriş şeklinde sinematik ve kesintisiz bir deneyim sunar.

---

## 3. Sonuçlar ve Doğrulama

1. **Kazanımlar:**
   - 3D oryantasyon kaybı riski tamamen bertaraf edilmiştir; model her an kararlı ve şık bir izometrik perspektifte kalır.
   - 3D sahneden iç mekan salonuna geçişteki tüm sıçramalar, siyah kareler ve görsel uyumsuzluklar ortadan kaldırılmış; mimari sinematik süreklilik sağlanmıştır.
2. **Doğrulama Kanıtları:**
   - Playwright canlı GPU kare telemetrisi (`teamwork_challenger_iter2_2`):
     - Parlama zirve opaklığı: `0.850` (tam örtüşme).
     - Parlama bitiş opaklığı: `0.000` (temiz açılış).
     - Sahne takas anı: Parlamanın tam 0.85 olduğu karede gerçekleştiği ve 0 siyah kare oluştuğu kanıtlanmıştır.
   - `node tests/e2e_gate4_matrix.mjs`: Kat 20 seçimi, 3D kat kesiti ve salona geçiş 0 konsol hatası ile doğrulanmıştır.

---

## 4. Referanslar
- `AGENTS.md` - Kural 1 (Sıfır AI-Vibe & Sessiz Lüks) & Kural 5 (4 Adımlı Referans Akışı)
- `vault/04 - Günlükler ve Denetim/2026-11-20 - Teamwork Kapsamlı Teşhis ve Denetim Raporu.md` (DEF-07, DEF-11)
- `vault/02 - Mimari Karar Kayıtları (ADR).md` (ADR 002, ADR 008, ADR 010)
