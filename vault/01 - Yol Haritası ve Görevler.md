# 📋 Yol Haritası ve Görev Takip Panosu (Roadmap) - 3D Emlakçım

> **Stratejik Hedef:** Türkiye'deki büyük ve butik inşaat firmalarına projelerini yeni nesil 4 kademeli interaktif ve AI destekli tanıtım deneyimi olarak sunmak.
> **Pazar Giriş Stratejisi (GTM):** 1. Kusursuz Vitrin Demosu (Vespera Bosphorus v2) ➔ 2. B2B Hizmet & Çoklu Proje FastAPI ➔ 3. SaaS Portalı & CRM Entegrasyonu

---

## ✨ FAZ 1 v3: Vespera Bosphorus v3 — Retina AVIF, Canlı Video Hero & Sinematik Mekansal Akış [WAVE 1–3 TAMAMLANDI · V3-M4 CANLI QA ONAYI BEKLİYOR]
*Stage 0 Kullanıcı Kararları (D1–D5=A) + Swarm Plan Sentezi + Wave 1–3 Mühendislik Teslimatı (2026-11-24) · Detay: [ADR-016](file:///home/bertug/Desktop/3d-emlakcim/vault/02%20-%20Mimari%20Kararlar%20(ADR)/ADR-016%20-%20Vespera%20v3%20Retina%20AVIF%20Pipeline,%20Canl%C4%B1%20Video%20Hero%20ve%20Mekansal%20Oda%20Portallar%C4%B1.md)*

- [x] **V3-M1 (Retina AVIF Boru Hattı, Yetim Bloat Temizliği & Ortak V3 Kontratları — TAMAMLANDI):** `public/assets/vespera/raw/` (`-6.0 MB`) silindi; `optimize-assets.mjs` (`withoutEnlargement: true`, `lanczos3`, `sharpen(0.5)`, dual-codec AVIF+WebP `w960`/`w1920`/`w2560`, `56` aktif dosya), çift Zod şema (`manifest.schema.ts` + `verify-manifest.mjs`), unified DPR+AVIF+Save-Data `selectResponsiveImageSrc`, uyarlanabilir LRU `ImagePrefetcher` (`3` mobil / `5` masaüstü), `index.html` AVIF LCP preload ve `scripts/build-hero-video.mjs` tamamlandı.
- [x] **V3-M2 (Canlı Video Hero Motoru, Üst Cephe Keskinlik Maskesi & Kat Seçici Kart — TAMAMLANDI):** `AmbientHeroVideo` (`computeSvgMediaRect` `<= 0.5 px` senkron, `prefers-reduced-motion`/`Save-Data` 0-byte gate, WCAG 2.2.2 Pause/Play), `UnifiedSvgStage` D2=A üst cephe `<mask>` (`upperFacadeMaskY: 640`), sağ gökyüzünde 0 çakışmalı `TowerFloorSelectorCard` (dinamik kat sürgüsü + `KATI İNCELE` CTA) ve `TowerStage` Champagne Brass SVG hairline `tower-elevation-leader` tamamlandı (`ambientVideo.enabled: false`, video eklendiğinde 0 kod değişikliğiyle aktive olur).
- [x] **V3-M3 (Sinematik 4 Aşamalı Kamera Koreografisi, İnce Editoryal Chrome & Mekansal Oda Portalları — TAMAMLANDI):** `motionTokens.ts`, `useStageChoreography.ts` (poligon-merkezli origin stack), 2700K opacity-only `SpecularTransitionVeil`, gerçek çift yuvalı (`<= 2 <img>`) `DoubleBufferedRoomViewer`, tipoloji-filtreli `RoomPortalOverlay` (`9` kalibre kapı portalı, `1+1`'de `guest-study` gizli), `52px` şeffaf `TopEditorialBar` (`utility-popover` + bağlamsal `nav-back-btn`), çerçevesiz `ROOM_VIEW` altyazısı + `room-unit-telemetry-toggle` ve yüzer `RoomStyleToolbar` (`layoutId="vespera-active-style"`) entegre edildi (`tsc` 0 hata, `65/65` Vitest PASS, `npm run build` PASS, `manifest:verify` PASS).
- [x] **V3-M4a (E2E QA Script V3 Yükseltmesi & ADR-016 Vault Kaydı — TAMAMLANDI):** `tests/e2e/vespera_qa.mjs` yeni V3 testid/portal/Retina DPR/reduced-motion kontratlarına güncellendi (`node --check` PASS); ADR-016 ve Vault dizinleri güncellendi.
- [ ] **V3-M4b (Canlı Tarayıcı Playwright QA & Görsel Doğrulama Kapısı — AÇIK):** Kullanıcı onayı sonrası `tests/e2e/vespera_qa.mjs` 5 viewport + Retina DPR 2x/3x + `prefers-reduced-motion: reduce` + `@axe-core/playwright` ile canlı koşulacak ve `v3_*.png` ekran görüntüleri görsel olarak onaylanacak.
- [ ] **Faz B 9 Oda Stili 2K Üretimi — AÇIK:** Kalan 9 oda dekorasyon varyantı (`isGenerated: false`) `2K` (`2752×1536`) üretilip `optimize-assets.mjs` ile AVIF+WebP + `w2560` olarak manifeste eklenecek.
- [ ] **Bebek Sahili Canlı Video Hero Aktivasyonu — AÇIK:** Ham Bebek sahili döngü videosu üretildiğinde `node scripts/build-hero-video.mjs --input ... --enable-manifest` ile 4 stream üretilip `ambientVideo.enabled: true` etkinleştirilecek.

---

## 🚀 FAZ 1 v2: Vespera Bosphorus — Saf Archaiflow Hibrit (3A) Sıfırdan Kurulum [TAMAMLANDI — v3'E YÜKSELTİLDİ]
*Stage 0 Mutabakatı + Stage 1–2 Konsey Planı Tamamlandı (2026-11-22) · Detay: [ADR-015](file:///home/bertug/Desktop/3d-emlakcim/vault/02%20-%20Mimari%20Kararlar%20(ADR)/ADR-015%20-%20Vespera%20Bosphorus%20v2%20Saf%20Archaiflow%20Hibrit%20ve%20Unified%20SVG-Native%20Mimarisi.md) · Filo: [FLEET.md](file:///home/bertug/Desktop/3d-emlakcim/.agents/fleet/FLEET.md)*

- [x] **Stage 0:** İstem denetimi & Sokratik mutabakat (Opsiyon 3A, React+TS+Vite+Tailwind+Framer Motion, TR/EN, TRY/USD/EUR, m²/sqft, Daire Rehberi, 22 Archviz görsel).
- [x] **Ekip Kurulumu:** `rmyndharis/antigravity-skills` kataloğundan 21 uzman skill `.agents/skills/` altına kuruldu; 6 uzman subagent tanımlandı.
- [x] **Stage 1–2:** `council-scout`, `council-critic` ve `council-planner` müzakeresi ile Master Blueprint (M1–M5) ve Kabul Kapıları (G1–G5) kilitlendi.
- [x] **M1 (Gate G1):** Proje iskeleti, Quiet Luxury tokenlar, Zod `ProjectManifestV1`, `SpatialFSM`, `urlCodec`, `unitCurrency`, `i18n (TR/EN)`, `IProjectRepository` + Vitest TDD (`35/35` test, `tsc` 0 hata, `build` 0 hata).
- [ ] **M2 (Gate G2 — 13/22 Ana Görsel · 26/44 WebP Canlıda, Kalan 9 Stil Kota Bekliyor):** Kara zeminli 7 katlı `VESPERA` kule + 2 kat kesiti + 3 adet 3D daire planı + 4 boş oda + `living-bosphorus` (Modern Lüks & Minimalist) + `kitchen-dining` (Modern Lüks) = **26 WebP** bütçe içi doğrulandı (`verify-manifest.mjs` Exit 0). Kalan 9 Faz B stili (`isGenerated: false`, 0 404) kota yenilenince (~4s 13dk) veya Gemini Web üzerinden eklenecek.
- [x] **M3 (Gate G3):** Unified SVG-Native 4 Kademeli Sahne Motoru (`TowerStage` adaptif oran + `FloorPlateStage` / `ApartmentIsoStage` sıkı `cropViewBox` + Zoom/Pan `1.0×..2.2×` + `DoubleBufferedRoomViewer` tam kadraj `object-cover` + Predictive Prefetch).
- [x] **M4 (Gate G4):** Daire Rehberi & Filtreleme Çekmecesi (`1+1/2+1/3+1/Penthouse`, Satılık/Rezerve, Kat & m², Direct-Jump, `inert` odak tuzağı, hiyerarşik `page.goBack()`), tek satır `60px` `TopEditorialBar`, katlanabilir `ContextInfoCard`, Mobil `44dvh` Sahne + `MobileQuickStrip` (`>=44×44px`) & WCAG 2.2 AA (`49/49` Vitest, `tsc` 0 hata, `build` 0 hata).
- [x] **M5 (Gate G5 — Çoklu Ekran Responsive QA & Stage 5 Teslimat) [GREEN — SIGNED OFF 2026-11-24]:** `qa-browser-tester` 5 ekran boyutunda (`1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`) canlı Playwright E2E **54/54 PASS** (`0 force:true`), 3 stil SHA-256 piksel kanıtı, `@axe-core/playwright` **9/9 sahne 0 ihlal**, `0 console.error`, `0 pageerror`, `0 HTTP 4xx/5xx`, Masaüstü–Mobil poligon sapması `0.00000`. Rapor: [Gate G5 Sign-Off](file:///home/bertug/Desktop/3d-emlakcim/vault/04%20-%20G%C3%BCnl%C3%BCkler%20ve%20Denetim/2026-11-24%20-%20Gate%20G5%20Adversarial%20QA%20ve%20Stage%205%20Teslimat%20Raporu%20(Vespera%20Bosphorus%20v2).md).

---

## 🎯 FAZ 1 (Arşiv — Marina Horizon v1 Referans Hafızası)
*Hedef: İnşaat firması CEO'larına ve pazarlama direktörlerine sunulduğunda "Bizim projemize de hemen bunu yapın" dedirtecek kalitede, mobilde 60 FPS çalışan ve satış ofisine sıcak lead akıtan bir referans vitrin üretmek.*

### 🧱 Aşama 1: Çekirdek Motor, Kaynak Yönetimi & Çift Tamponlama (Double Buffering) [TAMAMLANDI & SIGNED OFF]
- [x] `DoubleBufferedCompositor`: Görünür Canvas ile arka plan OffscreenCanvas arasında cross-fade swap yönetimi (Sıfır FOUC / Sıfır siyah ekran).
- [x] `SlidingWindowCache`: Aktif kat $N$ için sadece $[N-2, N+2]$ aralığındaki varlıkları bellekte tutan LRU önbellek (Safari RAM tavanı < 190 MB).
- [x] `AssetLoader`: Hızlı kat kaydırmalarda (Kat 4 -> 30) eski istekleri kesen `AbortController` zinciri ve debounce.
- [x] `src/types/tower.ts`: Kule, kat, daire, cephe ve koordinat tip tanımları.
- **🛑 KABUL KAPISI 1 (Gate 1) [GEÇTİ]:** 100 ardışık hızlı kat değiştirme simülasyonunda 0 siyah kare; JS Heap < 190 MB; son seçilen kat %100 deterministik ekranda. Playwright Canlı E2E ve Adversarial stres testleri 0 hata ile onaylandı.

### 🧱 Aşama 2: Dış Cephe Kulesi, Dinamik Slider & 2700K Pencere Maskeleme [TAMAMLANDI & SIGNED OFF]
- [x] `TowerStage`: Dış cephe kulesi konteyneri (Dusk/Blue Hour Marina Horizon kulesi, responsive 16:9 / 9:16 en-boy oranı).
- [x] `marina_horizon_facade.jpg`: 16:9 8K ultra-yüksek çözünürlüklü fotogerçekçi kule dış cephesi canlı motora entegre edildi.
- [x] `FloorSlider`: Level 4..32 dokunmatik ve pointer event mimari kaydırıcı (<30ms gecikme, haptic feedback, WCAG klavye desteği).
- [x] `FloorLightingMask`: 2700K şampanya/amber pencere aydınlatma maskesi (`mix-blend-mode: screen`, radial bloom, mimari mullion ızgarası, 32 katın tamamında %0 koordinat kayması).
- [x] `FloorBadge`: Kule gövdesi hizasında yüzen `— 14` rozeti ve yarı saydam editoryal cam kart ("Choose your floor").
- [x] `UnitSwitcher`: Üst bar minimalist birim anahtarı (`m²` ⇄ `sq ft` ve `TRY` ⇄ `AED` ⇄ `USD`).
- [x] `towerMetadata.ts`: 32 katın tamamı için m², oda sayısı, fiyatlar (TRY/USD/AED), cephe ve matematiksel pencere sınırları modeli.
- **🛑 KABUL KAPISI 2 (Gate 2) [GEÇTİ]:** Kat seçimi input-to-render gecikmesi ortalama 3.8ms (<30ms tavanı); 32 katın tamamında pencere maskesi %0 kayma ile doğrulandı; gerçek kule görseliyle 0 siyah kare; sessiz lüks renk kontrastı WCAG AAA; Playwright E2E canlı masaüstü ve mobil testleri 0 hata ile onaylandı.

### 🧱 Aşama 3: Asimetrik Kule Kalibrasyonu, Camdan Süzülme (Zoom-Through-Glass), Salon Merkezi & Stil Değiştirici (Style Switcher) [TAMAMLANDI & SIGNED OFF]
- [x] `TowerStageAsymmetryCalibration`: Gerçek fotogerçekçi kule cephesine göre pencere koordinatlarının kalibrasyonu (Sol kule %41.5, Sağ negatif alan %58.5; `calculateWindowBounds` ve `FloorLightingMask` %0 kayma kilitlenmesi).
- [x] `GlassZoomTransition`: Dış cephe seçili kat penceresinden salon içine 850ms süren kesintisiz cubic-bezier (`cubic-bezier(0.16, 1, 0.3, 1)`) camdan içeri süzülme animasyonu ve scale/opacity geçişi.
- [x] `LivingRoomHub`: Yüksek dinamik aralıklı optimize salon sahneleri (`livingroom_modern_luxury.jpg` & `livingroom_japandi.jpg`) ve responsive kompozitör konteyneri.
- [x] `StyleSwitcher`: Sessiz lüks editoryal iç mimari stil seçici (`[ ✦ Modern Lüks ]` ⇄ `[ 🌿 Japandi ]`), 300ms GPU hızlandırmalı pürüzsüz cross-fade (Farklı planlar nedeniyle mekanik split-slider iptal edilmiş; optik yırtılma riski sıfırlanmıştır).
- [x] `SpatialHotspotLayer`: Perspektife oturan uzamsal etiketler (`[ Bedroom • ]`, `[ Kitchen • ]`, `[ Bathroom • ]`) ve mikro-etkileşimli lüks önizleme pilleri.
- [x] `ArchivalRawShellMode`: Kaba inşaat görseli ana vitrinden çıkarılmış olup, mimari B2B sunumları için opsiyonel URL/debug bayrağı (`?mode=raw-archive`) arkasına alınmıştır.
- [x] `VRAMTextureManager`: Çift stil arasında geçişte pasif kalan dokunun VRAM'den kontrollü yönetimi ve Safari WebKit bellek tavanının (< 190 MB) korunması.
- **🛑 KABUL KAPISI 3 (Gate 3) [GEÇTİ]:** 
  1. Asimetrik Pencere Maskesi: Sol aks %41.5'e kilitlendi (%0 sapma).
  2. Camdan Süzülme: 850ms cubic-bezier ile 0 FOUC, 0 jank geçişi.
  3. Stil Değiştirici: Modern Lüks ⇄ Japandi arasında 300ms GPU cross-fade; yırtılmasız mimari süreklilik.
  4. Uzamsal Hotspotlar: 3 adet perspektif-kilitli interaktif pin.
  5. Playwright E2E Doğrulama: Masaüstü (1920x1080) ve Mobil (390x844) testlerinde 0 konsol hatası, 0 kırık görsel, 0 yatay taşma ile tam onaylandı.

### 🧱 Aşama 3.5: Optik Camdan Süzülme (1.38x & 2700K Flare), Hacimsel Pencere Işığı ve 3 Segmentli Prestijli Kat Seçici [TAMAMLANDI & SIGNED OFF]
- [x] `GlassTransitionOpticalRestoration`: Scale tavanının 1.38x ile sınırlandırılması, 2700K specular glass flare katmanı (`.specular-glass-flare`) ve yumuşak cross-dissolve illüzyonu (0 pikselleşme, mobil 60 FPS).
- [x] `VolumetricWindowLighting`: Kat penceresi dikey açıklığının %4.5'e kalibre edilmesi, tavan ve zemin sızıntılı dikey ışık gradyanı (`linear-gradient`) ve mimari mullion ızgarası derinliği.
- [x] `FloatingDarkGlassVIPPill`: Kule üzerinde kat hizasında yüzen koyu füme cam VIP kapsülü (`LEVEL 14 | SKY RESIDENCE`, `backdrop-filter: blur(12px)`, pirinç aksan `|`).
- [x] `ArchitecturalCollectionSegments`: 3 koleksiyon segmentinin (`Garden Residence: 4-10`, `Sky Residence: 11-22`, `Penthouse Collection: 23-32`) veri modeline ve editoryal cam karta entegrasyonu.
- [x] `ArchitecturalFloorSliderTicks`: Kat kaydırıcı üzerinde 3 segmenti ayıran mimari pirinç kademe işaretleri ve mikro etiketler.
- **🛑 KABUL KAPISI 3.5 (Gate 3.5 / Gate-Volume-Polish) [GEÇTİ]:**
  1. **Optik Süzülme Kalitesi:** Scale 1.38x tavanına kilitlendi; kule görselinde 0 pikselleşme; 2700K specular flare ve cross-dissolve illüzyonu tam doğrulandı; mobilde sabit 60 FPS.
  2. **Hacimsel Pencere Açıklığı:** Pencere dikey açıklığı %4.50 kalibre edildi; tavan ve zemin sızıntılı dikey ışık gradyanı kuleye tam oturdu.
  3. **Koyu Cam VIP Kapsülü:** Seçili kat hizasında `LEVEL {N} | {COLLECTION}` metnini içeren füme cam kapsülün dikey kilitlenmesi ve lüks tipografi kontrastı doğrulandı.
  4. **3 Segment Kademe Cetveli:** Slider altında Garden (4-10), Sky (11-22) ve Penthouse (23-32) koleksiyon sınırları pirinç çizgilerle işaretlendi; tıklama ve sürükleme senkronizasyonu onaylandı.
  5. **Sıfır Konsol Hatası & Regresyon:** Tüm tarayıcılarda 0 `console.error`, 0 `console.warn`, 0 FOUC. Gate 3.5 birim testleri (6/6) ve tüm testler (25/25) %100 geçti.

### 🧱 Aşama 4: İnteraktif Kule Gridi, Zero-glTF 3D Kuşbakışı Kat Kesiti (Isometric Floor Plate) & 3 Kademeli Gezinti [TAMAMLANDI - 2026-11-19]
- [x] `TowerInteractiveGrid`: Kule gövdesi üzerinde 29 konut katı (Level 4..32) için bina slot etkileşim ızgarası. Masaüstünde hover/click; mobilde touch scrubbing ve mimari bildirim.
- [x] `IsometricFloorStage`: Three.js ile yerel Zero-glTF prosedürel 3D mimari kat kesiti motoru:
  - Traverten ve meşe parke zemin döşemesi
  - Kavisli marina cephe terası
  - 1.2m kesit duvarları (archviz section cut)
  - Şeffaf cam korkuluklar ve mimari gölgelendirme
  - 4 fonksiyonel yaşam alanı (Living Room, Master Suite, Gourmet Kitchen, Terrace)
- [x] `SpatialFloorPlateHotspots`: Kat kesiti üzerinde uzamsal 3D `[ Living Room • 68 m² ➔ ]` etkileşim rozeti ve doğrudan salona geçiş tetikleyicisi.
- [x] `MacroNavigationStateMachine`: Deterministik 3 adımlı durum makinesi (`MacroState: TOWER ⇄ FLOOR_PLATE ⇄ INTERIOR`).
- [x] `BreadcrumbBar` & Browser `History API`: Sol üstte editoryal navigasyon (`Marina Horizon > Kat 14 > Kat Kesiti > Salon`) ve `popstate` ile donanım geri tuşunda hiyerarşik geri dönüş (`INTERIOR -> FLOOR_PLATE -> TOWER`).
- **🛑 KABUL KAPISI 4 (Gate 4.0) [GEÇTİ]:** 31/31 test %100 onaylandı.

### 🧱 Aşama 4.5 (Faz 3): Çoklu-Ünite 3D Kat Planı, OrbitControls, Mobil Katlanabilir Çekmece & 4 Kademeli Omurga [TAMAMLANDI & SIGNED OFF - 2026-11-20]
- [x] `Prosedürel 3D Çoklu Ünite Mimarisi`: Merkezi servis çekirdeği (çift asansör, yangın merdiveni koridoru) ve 3 dinamik kat tipolojisi (Garden Suites: 3 ünite, Sky Residences: 2 ünite, Penthouse: tam kat/dubleks).
- [x] `Bounded OrbitControls Kinematiği`: Mesafe [14..45], polar açı [30°..83°], pan [-12..12], >6px jest izolasyonu ile modeli kaybetme veya yer altına girme riski %0.
- [x] `UnitBriefingCard` (UNIT_SELECT Durumu): Daire tıklandığında beliren editoryal cam kart; alan kırılımları (Master Suite, Living, Terrace), para birimi dönüşümü ve "ENTER RESIDENCE" geçişi.
- [x] `DEFECT-NAV-01 Çözümü`: Deterministik 4 kademeli durum makinesi (`TOWER ⇄ FLOOR_PLATE ⇄ UNIT_SELECT ⇄ INTERIOR`); iç mekandan geri tuşunda kuleye atlama hatası kalıcı olarak giderildi.
- [x] `DEFECT-MOB-01 Çözümü`: Mobil katlanabilir alt çekmece (`#bottom-sheet-handle`, peek 48px, genişletilmiş 78vh); kule cephesine %90+ dokunmatik açıklık kazandırıldı (0 occlusion).
- [x] `DEFECT-MOB-02 Çözümü`: Mobil üst bar (#btn-register-interest) taşması giderildi; tüm mobil kontroller minimum 44x44px Apple HIG standardına bağlandı.
- **🛑 KABUL KAPISI 4.5 (Gate-Phase3 Sign-Off) [GEÇTİ]:**
  1. Vitest Test Paketi: 7 test dosyası, 40/40 test %100 geçti.
  2. Playwright E2E Doğrulama: `e2e_phase3_full_spine.mjs`, `e2e_gate4_matrix.mjs` ve `e2e_live_qa.mjs` canlı testlerinde 0 konsol hatası, 0 kırık varlık (404/500), 0 yatay taşma ile tam onaylandı.
  3. Dokümantasyon: ADR 010 ve ADR 011 eksiksiz kaydedildi.

### 🧱 Aşama 4.8: Kule Kavisli Mimari Katmanlama (Curved Balcony Clip-Path & Cove Glow) ve Kesintisiz 4 Adımlı Omurga [TAMAMLANDI & SIGNED OFF - 2026-11-21]
- [x] `CurvedBalconyLayering`: Kule aydınlatma maskesinin kavisli balkon geometrisine (`x: 0% - 41.5%`) uyarlanması, düz sarı kutunun kaldırılması, `clip-path` ve 2700K tavan gizli koy parıltısı (Cove Glow).
- [x] `ZeroBypassSpineEnforcement`: `src/main.ts` içindeki `onEnterClicked` dinleyicisinin doğrudan `FLOOR_PLATE` durumuna yönlendirilmesi; kule üzerinden doğrudan salona (INTERIOR) süzülme bypass'ının tamamen iptal edilmesi.
- [x] `UnitSelectCardRefinement`: Kat kesiti üzerinde daire seçildiğinde `UnitBriefingCard` açılışı ve oradaki "ENTER RESIDENCE" ile salona süzülüşün kilitlenmesi.
- [x] `E2EFourStageVerification`: `http://localhost:5173/` üzerinde TOWER -> FLOOR_PLATE -> UNIT_SELECT -> INTERIOR 4 adımını ve sıralı geri dönüşü test eden kapsamlı Playwright testi (`tests/e2e_adr013_macro_flow.mjs`).
- **🛑 KABUL KAPISI 4.8 (Gate 4.8 Kriterleri) [GEÇTİ]:**
  1. **Kavisli Balkon & Cove Glow Kalitesi:** Kule pencere/balkon aydınlatması düz kutu gibi değil, binanın kavisli balkon profiline (`x: 0% - 41.5%`) oturan organik Cove Glow ve mimari parapet derinliği sergiliyor; `screen` blend mode ile cephe dokusunu kapatmıyor.
  2. **Tavizsiz 4 Adımlı Omurga:** Kuleden "ENTER" veya kat slotu tıklandığında KESİNLİKLE doğrudan `INTERIOR` açılmıyor; önce `FLOOR_PLATE` açılıyor; daire seçilince `UNIT_SELECT` oluyor; "ENTER RESIDENCE" tıklanınca `INTERIOR`'a geçiyor.
  3. **Deterministik Geri Dönüş:** `INTERIOR -> UNIT_SELECT / FLOOR_PLATE -> TOWER` sıralı geri adımları, mobil geri tuşu ve Escape tuşu 0 senkron hatası ile çalışıyor.
  4. **Canlı E2E Doğrulama:** `http://localhost:5173/` üzerinde Playwright testi 0 `console.error`, 0 kırık asset ile tam yeşil yandı, kanıt ekran görüntüleri kaydedildi.

### 🧱 Aşama 5: Archaiflow Dizin Mekanikleri, 3D Uzamsal Daire Pinleri ve VIP Concierge Kancası [TAMAMLANDI & SIGNED OFF - 2026-11-21]
- [x] `HomeDirectoryDrawer`: Archaiflow "Select your home" dizin çekmecesi (koleksiyon sekmeleri Garden/Sky/Penthouse, daire listesi, m²/sqft ve kur senkronizasyonu, kule hover/seçim entegrasyonu).
- [x] `SpatialUnitPinsLayer`: 3D kat planı üzerinde numaralı daire pinleri (`1401`, `1402`), OrbitControls ile 60 FPS projeksiyon, camera-facing dot product culling, 6px touch threshold.
- [x] `ArchaiflowActionBar`: Kat kesitinde seçili daire için altta beliren editoryal bar: `← ALL HOMES`, daire künyesi, `[ WALK INSIDE ➔ ]` ve `[ BOOK A CALL ]`.
- [x] `PhotorealisticFloorPlate`: 16:9 Architectural Digest düzeyinde mobilyalı, teraslı, marinalı fotogerçekçi mimari kat kesiti görseli (`/assets/floorplate/marina_horizon_isometric_floorplan.jpg`) ve Three.js transparan WebGL raycasting hibrit altyapısı.
- [x] `VipConciergeModal`: Aşama 5 VIP randevu ve WhatsApp satış köprüsü modalı; modal açıkken Three.js/kule render döngüsünü durdurma (Sleep Mode).
- [x] `tests/e2e_gate5_adversarial_full.mjs`: Canlı Playwright testi (4 adım + pinler + modal + WhatsApp URL + 0 console.error).
- **🛑 KABUL KAPISI 5 (Gate 5 Kriterleri) [GEÇTİ]:**
  1. **Home Directory Drawer:** Dizin çekmecesi açıldığında 4 koleksiyon sekmesi listeleniyor (ALL 62, PENTHOUSE 17, SKY 24, GARDEN 21); daire tıklandığında kule ve 3D kat kesiti anında o daireye odaklanıyor; m²/sqft ve kur değişimleri anında yansıyor.
  2. **3D Spatial Unit Pins:** Kat planındaki numaralı pinler (`1401`, `1402`) 60 FPS'te kamera ile senkronize; arkada kalanlar görünmez (dot product culling); döndürme sırasında (>6px) pin tıklaması tetiklenmiyor; statik tıklamada `UNIT_SELECT` tetikleniyor.
  3. **Archaiflow Action Bar:** Seçili daire için alt bar beliriyor; `← ALL HOMES` çekmeceye dönüyor; `[ WALK INSIDE ➔ ]` 2700K flare ile salona süzülüyor; `[ BOOK A CALL ]` VIP modalı açıyor.
  4. **VIP Concierge & Sleep Mode:** Modal açıldığında seçili daire parametreleri (Kat, daire no, tipoloji, fiyat) formda ön-dolduruluyor; WhatsApp linki geçerli uluslararası URL üretiyor; modal açıkken render döngüsü duruyor (CPU/GPU tasarrufu); kapandığında uyanıyor.
  5. **Canlı E2E & Sıfır Hata:** Tüm E2E testleri (`e2e_gate5_adversarial_full.mjs`, `e2e_adr013_macro_flow.mjs`, `e2e_phase3_full_spine.mjs`, `e2e_gate5_live_qa.mjs`) 0 `console.error`, 0 kırık asset ile tam geçti.

### 🛑 FAZ 1 NİHAİ ENTEGRASYON VE CANLIYA ÇIKIŞ KAPISI
- [ ] Playwright E2E otomasyon zinciri (Siyah ekran piksel testi + WebKit RAM testi + 60 FPS jank testi).
- [ ] Vercel canlı dağıtımı (`3d-emlakcim.vercel.app` / custom domain).
- [ ] Canlı ortamda mobil cihazlarda (iPhone/iPad/Android) kusursuz çalışma teyidi.

---

## 🏢 FAZ 2: B2B Hizmet & Ajans Modeli (Agency & Pitch Kit)
*Hedef: Firmalara yapılacak kurumsal sunumlar, teklif şablonları ve B2B landing page.*
- [ ] B2B Kurumsal Landing Page ("3D Emlakçım - Konut Projeleri İçin Geleceğin Satış Deneyimi").
- [ ] Örnek Teklif & ROI Şablonu (Geleneksel maket/katalog maliyeti vs. 3D Emlakçım dijital dönüşüm getirisi).
- [ ] Satış ofisleri için dokunmatik ekran / iPad showroom modu.

---

## ☁️ FAZ 3: Çok Kiracılı SaaS Yönetim Portalı & CRM Entegrasyonu
*Hedef: Firmaların projelerini kendilerinin yönetebileceği ölçeklenebilir altyapı.*
- [ ] Firma Girişi & Çok Kiracılı (Multi-tenant) Mimari.
- [ ] Daire Satış Durumu Yönetimi ("Satıldı / Rezerve / Satışta" canlı renk güncellemeleri).
- [ ] Dahili CRM & Lead Yönetimi: 3D turdan gelen müşteri taleplerinin satış temsilcilerine atanması, WhatsApp/SMS entegrasyonu.


---

## Sonraki Oturum — Kullanıcı Geri Bildirimi & Gate G6 Durumu (2026-11-27)

- [x] **V3-M5 — Landing Page (`TOWER`) Editoryal Zenginleştirme & Mimari Navbar (`ADR-017`):** `56px` füme cam mimari navbar (`Kule`, `Kat Planları`, `Mimarî`, `Konum`, canlı müsait sayaclı `ENVANTER · 17`, `RANDEVU`), sol-alt `TowerEditorialPlaque` (masaüstü `0 px²` poligon çakışması, tablet/mobilde sahne altı şerit) ve 3 sekmeli `ProjectDossierModal` tamamlanıp canlı QA'da doğrulandı.
- [x] **V3-M4b — Canlı Çoklu-Cihaz Playwright QA (`Gate G6`):** `node tests/e2e/vespera_qa.mjs` 5 viewport + Retina DPR 2x/3x + `prefers-reduced-motion` + `10/10` `@axe-core/playwright` WCAG 2.2 AA üzerinde **63/63 PASS** (`0 console.error`, `0 HTTP 4xx/5xx`, `0 { force: true }`, `14` görsel onaylı `v3_*.png`).
- [ ] **Faz B — Kalan 6 Oda Stili (`16/22` Master Aktif, `68` WebP+AVIF Doğrulandı):** `living-bosphorus` (4/4) ve `kitchen-dining` (4/4) %100 tamamlandı; kalan 6 stil (`master-suite` × 3 ve `guest-study` × 3) 5 saatlik görsel kotası (`HTTP 429`) yenilendiğinde üretilip `optimize-assets.mjs` ile aktive edilecek (`isGenerated: false`, 0 404).
- [ ] **V3-M2 Video Aktivasyonu:** `AmbientHeroVideo.tsx`, `2560w` AVIF üst cephe keskinlik maskesi ve `scripts/build-hero-video.mjs` hazır; faturalı Gemini API anahtarı veya `assets-raw/video/tower-hero-source.mp4` eklendiğinde `--enable-manifest` ile 0 satır kod değişikliğiyle canlıya alınacak.
