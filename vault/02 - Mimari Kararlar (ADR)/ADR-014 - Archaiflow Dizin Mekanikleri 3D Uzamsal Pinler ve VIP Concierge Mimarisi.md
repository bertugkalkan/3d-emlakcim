# ADR-014: Archaiflow Dizin Mekanikleri, 3D Uzamsal Numaralı Daire Pinleri ve VIP Concierge Lead Gen Mimarisi

## Durum
KABUL EDİLDİ & UYGULANDI (2026-11-21)

## Bağlam ve Problem
Kullanıcı referans olarak gösterdiği `https://archaiflow.com/research/revit-home-tour` standartlarını talep etti:
1. Kat kesitinde kaba prosedürel kutular yerine mobilyalı, teraslı, marinalı fotogerçekçi mimari kat kesiti.
2. Kat üzerinde 3D dünya koordinatlarından 60 FPS ekrana projekte edilen interaktif numaralı daire pinleri (`1401`, `1402`).
3. Sağ taraftaki dikey kart kalabalığı yerine ekranın altında minimalist editoryal aksiyon çubuğu (`ArchaiflowActionBar`).
4. Koleksiyon sekmeli ("ALL HOMES", "PENTHOUSE", "SKY", "GARDEN") "Select your home" dizin çekmecesi (`HomeDirectoryDrawer`).
5. Satış ofisine sıcak lead akıtan ve açıkken WebGL döngüsünü askıya alan ("Sleep Mode") VIP Concierge modalı (`VipConciergeModal`).

## Karar
1. **Fotogerçekçi Mimari Kat Kesiti & Transparan Three.js Hibrit Mimarisi:**
   - 16:9 Architectural Digest düzeyinde ultra lüks mobilyalı, kavisli teraslı ve yat marinalı kat kesiti (`/assets/floorplate/marina_horizon_isometric_floorplan.jpg`) `.isometric-floor-stage` arkaplanına yerleştirildi.
   - Three.js sahnesi `alpha: true` ve `scene.background = null` yapılarak şeffaflaştırıldı; taşıyıcı ve bölme duvarlar transparan hale getirilerek görsel netlik %100 sağlandı.
   - Daireler üzerinde raycasting korundu; fare üzerine geldiğinde daire döşemesi şampanya rengi (`#e8c97e`, opacity 0.22) ile parıldayarak interaktif geri bildirim veriyor.
2. **3D Uzamsal Numaralı Daire Pinleri (`SpatialUnitPinsLayer`):**
   - 3D `center3D` koordinatları her karede Vector3.project ile ekran yüzdesine dönüştürülüyor.
   - Model arkaya döndüğünde dot-product culling ile pinler gizleniyor.
   - >6px jest izolasyonu ile modeli döndürürken pine tıklanması engellendi.
3. **Archaiflow Alt Aksiyon Çubuğu (`ArchaiflowActionBar`):**
   - Minimalist Quiet Luxury tasarım: `[← ALL HOMES]`, daire künyesi, `[ WALK INSIDE ➔ ]`, `[ BOOK A CALL ]`.
   - Eski `UnitBriefingCard` görsel olarak bastırıldı (DOM test uyumluluğu korundu).
4. **VIP Concierge & Sleep Mode:**
   - VIP Randevu modalı açıldığında `isRenderPaused = true` yapılarak Three.js GPU/CPU döngüsü duraklatılıyor (VRAM/pil tasarrufu); kapatıldığında uyanıyor.
   - WhatsApp köprü linki dinamik olarak daire parametreleriyle oluşturuluyor.

## Sonuçlar ve Doğrulama
- `tests/gate5_archaiflow.test.ts` (11/11 birim testi) %100 geçti.
- `tests/e2e_gate5_adversarial_full.mjs` ve `tests/e2e_gate5_live_qa.mjs` ile Playwright canlı doğrulamasında 0 hata ile onaylandı.
