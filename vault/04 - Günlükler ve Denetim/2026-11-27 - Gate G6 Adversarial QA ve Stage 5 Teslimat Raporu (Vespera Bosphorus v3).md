# 2026-11-27 — Gate G6 Adversarial QA ve Stage 5 Teslimat Raporu (Vespera Bosphorus v3)

- **Durum:** **YEŞİL (63/63 Canlı Playwright QA PASS · 69/69 Vitest PASS · 10/10 Axe WCAG 2.2 AA PASS)**
- **Kapsam:** `V3-M1` (Retina AVIF), `V3-M2` (Video Hero Altyapısı + Kat Seçici), `V3-M3` (Sinematik Koreografi & 9 Oda Kapı Portali), `V3-M4b` (Canlı 5-Viewport Adversarial QA), `V3-M5` (Mimari Navbar + Sol-Alt Kule Plağı + Proje Dosyası Modalı), Faz B Görsel Güncellemesi (`16/22` Master Aktif).
- **Telemetri Kanıtı:** [v3_qa_telemetry.json](file:///home/bertug/Desktop/3d-emlakcim/vault/04%20-%20G%C3%BCnl%C3%BCkler%20ve%20Denetim/screenshots/v3_qa_telemetry.json)

---

## 1. Doğrulama Kapıları Özeti

| Kapı | Sonuç | Kanıt |
|---|---|---|
| `npm run manifest:verify` | **PASS** | 24 poligon, 9 oda kapı portali, 7 kat, 26 daire, **34 WebP + 34 AVIF** (`7.6 MB`), `ambientVideo` disabled + poster doğrulandı |
| `npx tsc --noEmit` | **PASS** | 0 TypeScript hatası |
| `npx vitest run` | **PASS** | **10/10 dosya, 69/69 birim test** |
| `npm run build` | **PASS** | `dist/` `1.82s` |
| `node tests/e2e/vespera_qa.mjs` | **PASS** | **63/63 canlı kontrol**, `0 { force: true }`, `0 console.error`, `0 pageerror`, `0 HTTP 4xx/5xx` |
| `@axe-core/playwright` WCAG 2.2 AA | **PASS** | **10/10 sahne** (`0 critical`, `0 serious`) |
| Retina DPR 2x/3x AVIF Seçimi | **PASS** | `1440×900 @ DPR 2` → `2560w.avif`; `390×844 @ DPR 3` → `1920w.avif` |
| `prefers-reduced-motion: reduce` | **PASS** | `0` video isteği, `0` `<video>` DOM, 4 adım + portal + Back geri sarım |

---

## 2. Adversarial QA'da Yakalanıp Kökten Çözülen 5 Gerçek Bug

1. **BUG-1 (Kritik):** Mobil `390×844` `+73px` yatay header taşması (`ENVANTER · 17` kesilmesi) ve `tower-floor-enter-btn` tıklama zaman aşımı → `TopEditorialBar.tsx` mobil kısa marka + kompakt butonlar ve `App.tsx` mobil sahne dengesiyle `scrollWidth = 390 / innerWidth = 390` çözüldü.
2. **BUG-2 (Yüksek):** `1366×768` laptopta `tower-editorial-plaque` ↔ `floor-hotspot-floor-01` `52×26.5 px` çakışması → kırılım `lg:w-[304px] min-[1440px]:w-[380px]` olarak daraltılıp `0 px²` çakışmaya indirildi.
3. **BUG-3 (Yüksek):** `APARTMENT_3D` `room-hotspot-guest-study` odasının `56px` yüzer navbar arkasında kalması → `FLOOR_PLATE` & `APARTMENT_3D` sahnelerine `lg:pt-[56px]` eklenerek çözüldü.
4. **BUG-4 (Orta):** `768×1024` dikey tablette sağ kartın kuleyi örtmesi + slider/hover çift kat vurgusu → yüzer kart kırılımı `lg:` (`1024px`) yapıldı ve slider değişiminde `hoverFloor(null)` eklendi.
5. **BUG-5 (Orta):** `RoomPortalOverlay.tsx` içinde Framer Motion `y` animasyonunun `translate(-50%, -50%)` ortalama transformunu ezmesi nedeniyle mobilde sağ kenardan `+58px` taşan portal etiketi → dış konumlandırma `<div>` + iç `<motion.div>` ayrımı ve `92px` mobil kenar boşluğu ile %100 çözüldü.

---

## 3. Faz B Görsel Durumu ve Kalan Dış Bağımlılıklar

- **Tamamlanan Master Sahneler (16/22 — 68 WebP+AVIF):**
  - Kule, Kat ve Daire Planları (6/6): `tower-hero`, `floor-typical`, `floor-penthouse`, `unit-1plus1/2plus1/3plus1-iso`
  - **Boğaz Salonu (`living-bosphorus`) — 4/4 TAM:** `empty`, `modern-luxury`, `minimalist`, `japandi` *(yeni!)*
  - **Şef Mutfağı (`kitchen-dining`) — 4/4 TAM:** `empty`, `modern-luxury`, `minimalist` *(yeni!)*, `japandi` *(yeni!)*
  - **Ebeveyn Süiti (`master-suite`) — 1/4:** `empty` aktif; 3 mobilyalı stil 5 saatlik görsel kotası (`HTTP 429`) nedeniyle `isGenerated: false` (0 HTTP 404, dürüst pending banner)
  - **Çalışma & Misafir Odası (`guest-study`) — 1/4:** `empty` aktif; 3 mobilyalı stil 5 saatlik görsel kotası nedeniyle `isGenerated: false`
- **Canlı Video Hero (`V3-M2`):** `AmbientHeroVideo.tsx`, `2560w` AVIF üst cephe maskesi ve `scripts/build-hero-video.mjs` tam hazır; faturalandırmaya açık Gemini API anahtarı veya `assets-raw/video/tower-hero-source.mp4` eklendiğinde `node scripts/build-hero-video.mjs --enable-manifest` ile 0 satır kod değişikliğiyle aktifleşir.

---

## 4. Görsel Kanıt Ekran Görüntüleri (14 Dosya — Head Tarafından Görsel Onaylı)
- `v3_desktop_1440_tower.png`, `v3_desktop_1440_dossier.png`, `v3_desktop_1440_floor.png`, `v3_desktop_1440_unit.png`, `v3_desktop_1440_room_living.png`, `v3_desktop_1440_room_kitchen_portal.png`, `v3_desktop_inventory_drawer.png`, `v3_desktop_1366_tower.png`, `v3_tablet_768_tower.png`, `v3_tablet_step3_apartment.png`, `v3_mobile_390_tower.png`, `v3_mobile_step2_floor.png`, `v3_mobile_step3_apartment.png`, `v3_mobile_390_room.png`
