# ADR-016: Vespera Bosphorus v3 — Retina AVIF Boru Hattı, Canlı Video Hero (Üst Cephe Keskinlik Maskesi), Sinematik Kamera Koreografisi ve Mekansal Oda Portalları

## Status
Accepted (2026-11-24 — Stage 0 Kullanıcı Onayı: D1=A, D2=A, D3=A, D4=A, D5=A; Wave 1–2 Mühendislik Uygulaması Tamamlandı)

## Context
Vespera Bosphorus v2 (ADR-015) üzerinde 4 kademeli omurga (`TOWER → FLOOR_PLATE → APARTMENT_3D → ROOM_VIEW`) 54/54 Gate G5 başarısıyla teslim edilmişti. Ancak kullanıcı geri bildirimi ve referans sinematik video analizi (`VID_michonmotion_20261117_130900_991.mp4`) sonucunda iki temel iyileştirme ihtiyacı doğdu:
1. **Görsel Netlik ve Retina Kalitesi:** Masaüstü Retina (DPR 2), mobil Retina (DPR 3) ve 4K ekranlarda görsellerin yumuşak görünmesinin altında yatan **7 kök neden** ampirik olarak teşhis edildi (`RC-1`..`RC-7`).
2. **Sinematik Akışkanlık ve Editoryal Ferahlık:** Mimari sahne oranını `%90+` seviyesine çıkarmak, açılışta Bebek Boğaz sahilini yaşatan `0.00 px` poligon senkronlu ortam videosu altyapısı kurmak, 4 aşama boyunca poligon-merkezli kamera süzülüşü ve oda içi kapı portallarıyla (`Living ↔ Kitchen ↔ Master ↔ Study`) kesintisiz oda-oda geçişi sağlamak — ancak `AGENTS.md` Madde 5 (4 adımlı omurga) ve Sıfır AI-Vibe (Quiet Luxury) prensiplerinden taviz vermemek.

## Decision Drivers & Root-Cause Diagnosis (`RC-1`..`RC-7`)
1. **RC-1 (Sahte 1K Büyütme):** `optimize-assets.mjs` içindeki `withoutEnlargement: false` ayarı 11 adet `1376×768` ham kaynağı keskinleştirme olmadan `1920×1072`'ye uzatıp bulanıklık gömüyor, 2 adet native 2K (`2752×1536`) kaynağı ise `%51.3` piksel kaybıyla küçültüyordu.
2. **RC-2 (Aşırı Sıkı Bütçe & Kalite Tavanı):** `300 KB` sert sınırı flagship `tower-hero`'yu `q=80`'e düşürüyor, `QUALITY_STEPS` `q=86`'da tavan yapıyordu; 4:2:0 kromatik alt örnekleme sıcak pirinç/traverten çizgilerini yumuşatıyordu.
3. **RC-3 (DPR Körlüğü):** `useViewportImageSrc` ve `useSpatialNavigation` içindeki kopya seçici yalnızca CSS `innerWidth <= 960` bakıyor; iPhone DPR 3 (`1170 px`) ve iPad DPR 2 (`1668 px`) cihazlara `960w`, MacBook Retina ekranlara `1920w` veriyordu.
4. **RC-4 (Bileşik Kırpma + Yakınlaştırma):** Mobil kule kırpması (`%61.25` genişlik) `w960` üzerinde `588 px` kaynak bırakıyor; izometrik `2.2×` zoom altında `5.85×` uzama oluşuyordu.
5. **RC-5 (SVG `<image>` & `43:24 → 16:9` Germe):** Kalibre poligonları korumak için mevcut `1600×900` çerçeve geometrisi korunmalı ancak DPR + format seçimi ortak JS motoruna alınmalıdır.
6. **RC-6 (AVIF Eksikliği & Tek Katman Swap Çökmesi):** AVIF kullanılmaması `%31–42` bit hızı verimini masada bırakıyor; `DoubleBufferedRoomViewer` tek `<img>` üzerinde `opacity-90` titremesi üretiyordu.
7. **RC-7 (LCP Şelalesi):** `index.html` içinde `tower-hero` preload bildirimi yoktu (`+400–900 ms` LCP gecikmesi).
8. **Yetim Derleme Şişkinliği:** `public/assets/vespera/raw/` altında referanssız 10 adet `1376×768` ham JPG (`6.0 MB`) her `vite build`'de `dist/` içine kopyalanıyordu.

## Considered Options & Approved User Decisions (D1–D5 = Option A)
- **D1 = A (2K Ham Varlık Stratejisi):** Mevcut 13 aktif görsel V3 AVIF+WebP boru hattıyla yeniden işlendi (`tower-hero` ve `living-bosphorus-modern-luxury` anında `w2560` Retina kazandı; 11 adet `1376w` kaynak sıfır fake-upscale ile doğal keskin `1376w` AVIF/WebP olarak korundu). Kalan 9 Faz B oda stili `2K` (`2752×1536`) olarak üretilmeye hazır bırakıldı (`isGenerated: false`, 0 404).
- **D2 = A (Canlı Video Hero Üst Cephe Keskinlik Maskesi):** `AmbientHeroVideo` (`z-0`) üzerine binen `<svg>` (`z-1`) katmanında `y = 0..upperFacadeMaskY` (`640`, yumuşak geçiş `620..680`) SVG `<mask>` tanımlandı. Böylece 7 katlı traverten kule cephesi Retina ekranlarda `w2560` AVIF keskinliğini korurken, alt Bebek sahili yayaları/ağaçlar/Boğaz suyu `1080p`/`720p` videodan akar ve poligon sapması matematiksel olarak `0.00 px` kalır.
- **D3 = A (İnce Yüzer Üst Bar & Yardımcı Popover):** `TopEditorialBar` `52px` şeffaf yüzer editoryal şeride (`--scrim-top-edge`, `>= 4.5:1` kontrast) dönüştürüldü; 7 yardımcı düğme (`TR/EN`, `TRY/USD/EUR`, `m²/ft²`) tek `[ TR · ₺ · m² ]` füme cam popover kapsülünde (`utility-popover-trigger` → `utility-popover`) toplandı.
- **D4 = A (Sağ Gökyüzünde Yüzer Kat Seçici Kart & Yükseklik Çizgisi):** `TOWER` aşamasında masaüstü sağ gökyüzü negatif alanında (`x > 1190`, poligonlarla `0` çakışma) `TowerFloorSelectorCard` (dinamik `manifest.floors` sürgüsü + mat Champagne Brass `KATI İNCELE` CTA) ve kule sağ kenarına bağlı Champagne Brass SVG hairline yükseklik göstergesi (`tower-elevation-leader`, `— 07`) eklendi.
- **D5 = A (Çerçevesiz Oda Altyazısı + Yüzer Stil Rayı):** `ROOM_VIEW` aşamasında opak kutu yerine sol-altta `--scrim-editorial-bl` destekli çerçevesiz Cormorant Garamond oda başlığı + 2 satır anlatım + isteğe bağlı `[ Daire Bilgisi ]` (`room-unit-telemetry-toggle`) kapsülü; sağ-altta `layoutId="vespera-active-style"` pirinç alt çizgili yüzer `RoomStyleToolbar` ortak çakışmasız flex dock'a yerleştirildi.

## Adversarial Cross-Audit Resolutions (8 Caught Conflicts)
1. **Dinamik Kat Aralığı:** Referans videodaki `1–14` / `4–32` sabit aralığı reddedildi; `TowerFloorSelectorCard` tamamen `manifest.floors` uzunluğundan beslenir (`1..7` Vespera, ileride `1..N` B2B kuleler).
2. **Mobil Video Çözünürlüğü (`720p` vs `540p`):** Mobil kule kırpmasında `540p` bulanıklık yarattığı için mobil katman **`1280×720` (`<= 1.6 MB` MP4 / `<= 1.2 MB` WebM)** standardına yükseltildi; masaüstü `1920×1080` (`<= 3.5 MB` MP4 / `<= 2.5 MB` WebM) non-cropped Lanczos pre-scale ile `<image preserveAspectRatio="none">` geometrisine `0.00 px` kilitlendi.
3. **Retina Cephe Yumuşamasının Önlenmesi:** D2=A SVG üst cephe `<mask>` ile `1080p` video açıldığında bile `w2560` AVIF bina cephesi keskin kalır.
4. **Çift İndirme Tuzağının Önlenmesi:** `<picture srcSet>` ile JS `Image.decode()` çakışmasını engellemek için tüm sahneler, oda görüntüleyici ve prefetcher tek `selectResponsiveImageSrc` + önbellekli `initAvifSupport()` kontratını paylaşır.
5. **Deterministik 4 Adımlı Geri Dönüş (`AGENTS.md` Madde 5):** Sol-üst `nav-back-btn` bağlamsal etiketler (`← Kuleye Dön`, `← Kat Planına Dön`, `← Daire Planına Dön`) taşır ancak daima `ROOM_VIEW → APARTMENT_3D → FLOOR_PLATE → TOWER` hiyerarşisini geri sarar; odalar arası dönüşler kapı portalları (`room-portal-*`) ve tarayıcı History `popstate` üzerinden çalışır.
6. **Yüzer Üst Bar Çakışma Önlemi:** `stage-zoom-controls` ve `room-fit-toggle-btn` `top-16 right-4` konumuna çekildi; `ROOM_VIEW` alt bileşenleri tek `flex-col md:flex-row md:justify-between` dock içine alındı.
7. **Uyarlanabilir Safari RAM Tavanı:** `ImagePrefetcher` mobil/coarse-pointer/`<= 4 GB` cihazlarda `maxEntries = 3` (`~55 MB` tepe medya RAM), masaüstünde `5` (`~101 MB`) sınırına kilitlendi (`<< 190 MB` ADR-004 tavanı); `TOWER` terk edildiğinde `<video>` `pause(); removeAttribute('src'); load()` ile decoder buffer sıfırlanır.
8. **Çift Zod Şema Senkronu:** `src/domain/schema/manifest.schema.ts` ve `scripts/verify-manifest.mjs` tek kontratta eşitlendi (`ResponsiveImageRefSchema`, `AmbientVideoRefSchema`, `RoomSpatialPortalSchema`, yeni AVIF/WebP/Video bütçeleri).

## Decision — Concrete Architecture & Zero-Code-Change Video Activation
1. **Retina AVIF + WebP Pipeline (`scripts/optimize-assets.mjs`):** `withoutEnlargement: true`, `lanczos3`, `sharpen({ sigma: 0.5, m1: 0.6, m2: 1.2 })`, 3 katmanlı (`w960`, `w1920`, `w2560` yalnızca ham `>= 2400px`) dual-codec çıktı. Yetim `public/assets/vespera/raw/` (`-6.0 MB`) silindi; `56` aktif dosya (`28 WebP + 28 AVIF`) üretildi ve `index.html`'e `tower-hero` AVIF `fetchpriority="high"` preload eklendi.
2. **Zero-Drift Canlı Video Hero (`AmbientHeroVideo.tsx` + `UnifiedSvgStage.tsx` + `scripts/build-hero-video.mjs`):**
   - `<foreignObject>` kesinlikle yasaktır; kardeş DOM `<video>` elemanı `computeSvgMediaRect()` ile `translate3d` üzerinden `<= 0.5 px` senkronlanır.
   - `prefers-reduced-motion: reduce`, `Save-Data`, `2g/slow-2g` veya `ambientVideo.enabled === false` durumlarında DOM'a `<video>` bağlanmaz (**0 byte**, **0 hata**).
   - **0 Satır Kod Değişikliğiyle Aktivasyon Akışı:**
     1. Ham Bebek sahili videosu üretildiğinde veya sağlandığında `node scripts/build-hero-video.mjs --input assets-raw/video/tower-hero-source.mp4 --enable-manifest` (veya `--generate --enable-manifest`) çalıştırılır.
     2. Script otomatik olarak `1920×1080` Lanczos keyframe referansıyla bina ROI SSIM (`>= 0.985`, düşükse otomatik üst cephe maske kompoziti) uygular, `trim=end_frame=191` ile kusursuz döngü keser, 4 sessiz `+faststart` dosyayı (`public/assets/tower/tower-hero-{1080p,720p}.{webm,mp4}`) bütçe içinde üretir ve `public/data/vespera-bosphorus.v1.json` içinde `exteriorStage.ambientVideo.enabled: true` yapar.
     3. `npm run manifest:verify` video varlığını ve boyut tavanlarını doğrular; frontend sıfır kod değişikliğiyle canlı videoyu + D2=A üst cephe keskinlik maskesini + WCAG 2.2.2 Duraklat/Oynat (`hero-video-toggle`) düğmesini etkinleştirir.
3. **Sinematik Kamera Koreografisi & Mekansal Oda Portalları (`src/presentation/motion/*`, `RoomPortalOverlay.tsx`, `DoubleBufferedRoomViewer.tsx`):**
   - `STAGE_EASE = [0.22, 1, 0.36, 1]`, poligon-merkezli `drill-in` (`500ms`) / `pull-out` (`420ms`) yığını, `110ms` pre-motion declutter, GPU opacity-only 2700K `SpecularTransitionVeil`.
   - `DoubleBufferedRoomViewer` gerçek çift yuvalı (`activeFrame` + `outgoingFrame`, maks `2` DOM `<img>`) motor: aynı odada `320ms` stil crossfade, kapı portalında `460ms` yönlü kamera süzülüşü + `aria-live="polite"` duyuru.
   - `RoomPortalOverlay`: 4 odada kalibre `9` portal, `unit.roomIds` tipoloji filtresi (`1+1` dairelerde `guest-study` gizlenir), `44×44px` erişilebilir hedefler, dar mobilde `68px` güvenli kenar kenetlenmesi.

## Consequences
- **Olumlu:** Retina/4K keskinliği %100 geri kazanıldı; AVIF ile `%31–42` ağ tasarrufu sağlandı; `-6.0 MB` yetim build şişkinliği temizlendi; `65/65` Vitest birim testi, `tsc --noEmit`, `vite build` ve `manifest:verify` tam yeşil geçti; video aktivasyonu tek komut + 0 UI kodu ile ayrıştırıldı.
- **Trade-off / Açık Kalemler:** Kalan 9 Faz B oda stilinin `2K` üretimi, Bebek sahili canlı video dosyasının üretilip `--enable-manifest` ile açılması ve V3-M4 canlı tarayıcı Playwright QA koşusu (`tests/e2e/vespera_qa.mjs`) sonraki onaylı adımlarda yürütülecektir.

## Related Decisions
- **ADR-004:** Çift Tamponlu Kompozitör ve Safari `< 190 MB` Bellek Tavanı
- **ADR-010:** Deterministik 4 Aşamalı Makro Navigasyon
- **ADR-015:** Vespera Bosphorus v2 Saf Archaiflow Hibrit & Unified SVG-Native Mimarisi (üzerine inşa edilir)
