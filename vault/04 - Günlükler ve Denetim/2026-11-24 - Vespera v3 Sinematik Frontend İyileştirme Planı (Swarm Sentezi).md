# 2026-11-24 — Vespera v3 Sinematik Frontend İyileştirme Planı (Swarm Sentezi)

- **Durum:** Stage 1–2 Tamamlandı (Stage 0/3 Kullanıcı Onayı Bekleniyor — `D1`–`D5`)
- **Swarm Oturumu:** `Vespera v3 Cinematic Frontend Plan` (`video-analyst` `#6`, `quality-engineer` `#7`, `motion-architect` `#8`, `plan-synthesizer` `#9`)
- **Referans Video:** `VID_michonmotion_20261117_130900_991.mp4` (20.3 sn, 10 kare)
- **İlgili ADR'ler:** `ADR-004`, `ADR-007`, `ADR-010`, `ADR-015`, taslak `ADR-016`

---

## 1. Özet Bulgular

### A. Referans Video (Quiet Luxury Uyumluluğu)
- Monitör etrafındaki mor ışık fiziksel masa LED'idir; web arayüzünde neon/mor yoktur.
- **Alınacaklar:** Sağ yüzer cam Kat Seçici Kart + canlı SVG lider çizgisi (`— N`), oda içi mekansal kapı etiketleri (`Şef Mutfağı →`, `Ebeveyn Süiti →`), çerçevesiz scrim destekli `ROOM_VIEW` başlığı, hareket öncesi `110ms` arayüz sönümleme + iki vuruşlu varış animasyonu, bağlamsal geri etiketleri.
- **Uyarlanacaklar:** İnce yüzer üst bar (`52px`, `%90+` sahne), 4 aşamalı omurganın tamamına poligon merkezli kamera süzülüşü, yüzer şeffaf `RoomStyleToolbar`, mobilde `64–68dvh` sahne yüksekliği, WCAG 2.2 AA `44×44px` hedefler & Video Duraklat/Oynat.
- **Reddedilenler:** `FLOOR_PLATE` ve `APARTMENT_3D`'yi atlayan 2 adımlı kısayol (`AGENTS.md` Kural #5 ihlali), oda başına MP4 uçuş videoları (Safari VRAM aşımı), scrimsiz ham metin.

### B. Görsel Kalite Kök Nedenleri (`RC-1`..`RC-7`)
1. 13 ham görselin 11'i `1376×768` (yalnızca `tower-hero` ve `living-bosphorus-modern-luxury` `2752×1536`).
2. `scripts/optimize-assets.mjs` içinde `withoutEnlargement: false` ile keskinleştirmesiz sahte 1K→1920w büyütme.
3. `tower-hero` dosyasının `300 KB` tavanı nedeniyle `q=80`'e bastırılması.
4. `stageUtils.ts` ve `useSpatialNavigation.ts` içinde `window.devicePixelRatio` değerinin yok sayılması (Retina mobil/tablet'e `w960` gitmesi).
5. AVIF ve `w2560` kademelerinin eksikliği.
6. `public/assets/vespera/raw/` altında `6.0 MB` yetim JPG kalıntısı.
7. `index.html` içinde hero `<link rel="preload">` eksikliği.

### C. Çözülen 8 Çapraz Çelişki
1. Dinamik kat aralığı (`manifest.floors`, 7 kattan 32 kata ölçeklenebilir).
2. Mobil video çözünürlüğü `540p` → `1280×720` (`<=1.6 MB` MP4 / `<=1.2 MB` WebM).
3. Üst cephe (`y = 0..640`) SVG `<mask>` ile `w2560` AVIF olarak keskin kalırken alt Bebek sahili/Boğaz suyunun canlı `<video>` üzerinden akması (`0.00 px` poligon sapması).
4. Tekil `selectResponsiveImageSrc` + önbellekli `supportsAvif()` ile çift indirme önleme.
5. Sol-üst Geri düğmesinin deterministik 4 aşamalı geri sarımı koruması; oda-oda dönüşlerin kapı portalları + `popstate` üzerinden çalışması.
6. Yüzer üst bar nedeniyle köşe kontrollerinin `top-16 right-4` konumuna alınması ve alt `ROOM_VIEW` flex dock hizalaması.
7. Uyarlanabilir LRU (`3` mobil ~`55 MB` / `5` masaüstü ~`101 MB` << `190 MB` Safari sınırı) + `TOWER` çıkışında `<video>` decoder temizliği.
8. `scripts/verify-manifest.mjs` ile `src/domain/schema/manifest.schema.ts` ikili şema senkronizasyonu.

---

## 2. Fazlar
- **V3-M1:** Retina Kalite, AVIF+WebP Boru Hattı, `public/assets/vespera/raw/` temizliği, `selectResponsiveImageSrc`, `index.html` preload.
- **V3-M2:** `AmbientHeroVideo.tsx` + `computeSvgMediaRect` (`<=0.5px` senkron) + `TowerFloorSelectorCard.tsx` + `scripts/build-hero-video.mjs` (billing Gemini API key / Veo kaynak videosu opsiyonlu).
- **V3-M3:** `motionTokens.ts`, `useStageChoreography.ts`, `SpecularTransitionVeil.tsx`, `RoomPortalOverlay.tsx`, çift yuvalı `DoubleBufferedRoomViewer.tsx`, ince yüzer `TopEditorialBar` & çerçevesiz `ROOM_VIEW`.
- **V3-M4:** 5 viewport + DPR 2/3 + reduced-motion + Save-Data + video-404 stres testi + `@axe-core/playwright` QA ve `ADR-016`.

## 3. Onay Bekleyen Kararlar
- `D1` (2K Ham Asset Kapsamı), `D2` (Üst Cephe AVIF Keskinlik Maskesi), `D3` (Üst Bar Yardımcı Popover), `D4` (`TOWER` Sağ Cam Kat Kartı), `D5` (`ROOM_VIEW` Çerçevesiz Altyazı + Yüzer Stil Rayı) ve `V3-M2` video üretim kaynağı.
