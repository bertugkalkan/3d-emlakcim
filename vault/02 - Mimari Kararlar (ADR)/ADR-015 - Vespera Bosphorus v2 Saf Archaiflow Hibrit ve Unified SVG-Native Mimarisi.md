# ADR-015: Vespera Bosphorus v2 — Saf Archaiflow Hibrit (3A), Unified SVG-Native Sahne, Anchor-First AI Görsel Kanonu & Hexagonal Manifest Mimarisi

## Status
Accepted (2026-11-22 — Stage 0 Kullanıcı Mutabakatı & Stage 1–2 Deliberative Council Onayı)

## Context
İnşaat firmalarına özel yeni nesil modern proje tanıtım sayfası (`Vespera Bosphorus v2`) sıfırdan inşa edilmektedir. Kullanıcı ve iş gereksinimleri:
- Referans standart: `https://archaiflow.com/research/revit-home-tour`
- Değişmez 4 adımlı akış:
  1. İnteraktif Bina Dış Cephesi & Kat Seçimi
  2. Kat İç Kesiti & Uygun Daire Opsiyonu Seçimi (1+1 / 2+1 / 3+1, Satılık / Rezerve)
  3. Seçili Evin 3D İzometrik Daire Planı (Dollhouse)
  4. Oda Tıklaması ile 0 sn beklemeli AI Eşyalı Oda Fotoğrafları + 3 Stil (Modern Lüks / Minimalist / Japandi) + Boş/Eşyalı geçişi
- Faz 1: Tek prestijli İstanbul/Boğaz kule vitrini (JSON/şema güdümlü Frontend), TR (ana dil) + EN, TRY/USD/EUR, m²/sq ft, Daire Rehberi & Filtreleme.
- Faz 2: FastAPI Backend + Çoklu Proje (büyük kule & 5 katlı butik apartmanlar) 0 satır UI değişikliğiyle uyarlanabilmelidir.

## Decision Drivers
- **Sıfır Koordinat Kayması:** 16:9 masaüstü, iPad ve 390×844 mobilde poligonlar görselden asla sapmamalıdır.
- **Sıfır Perspektif Zıplaması:** Aynı odanın Boş hali ve 3 dekorasyon stili arasında duvar/pencere/manzara geometrisi %100 sabit kalmalıdır.
- **Mobil 60 FPS & Düşük RAM:** İlk yükleme (LCP) < 2.5s, toplam decoded bitmap <= 5 (~42 MB), 0 siyah kare (blank frame).
- **Quiet Luxury (Sıfır AI-Vibe) & WCAG 2.2 AA:** Traverten/antrasit/mat şampanya pirinci estetiği, klavye navigasyonu ve `>=4.5:1` kontrast.

## Considered Options
1. **Opsiyon 3A — Saf Archaiflow Hibrit (Seçilen):** Fotogerçekçi mimari görseller + Tek SVG-Native koordinat uzayı + GPU hızlandırmalı geçişler.
2. **Opsiyon 3B — Katmanlı Hibrit (Adım 3 Three.js Dollhouse):** Gerçek 360° döndürme sunar ancak görsel gerçekçilikte oyun/maket riski ve ek geliştirme maliyeti taşır.
3. **Harici `.glb` / Revit Mesh:** İnşaat firması başına 1–3 hafta 3D optimizasyon maliyeti ve mobil RAM çökme riski.

## Decision
1. **Tek Kökenli SVG-Native Sahne (`UnifiedSvgStage`):** Raster görsel ve interaktif poligonlar aynı `<svg viewBox="0 0 1600 900">` içinde (`<image>` + `<polygon>`) render edilir; tarayıcının tek CTM matrisi ile `0.0 px` sapma garantilenir.
   - `TOWER`: `preserveAspectRatio="xMidYMid slice"` + kule merkez `%34` safe-zone (`x: 520..1080`).
   - `FLOOR_PLATE` & `APARTMENT_3D`: `preserveAspectRatio="xMidYMid meet"` + `#121211` antrasit stüdyo zemini + mobilde `>=44×44px` paralel hızlı seçim şeridi.
2. **Post-Generation Calibration Gate:** Poligon koordinatları asla tahmin edilmez; 22 görsel üretildikten sonra 1600×900 ızgara script'i ile piksel köşeleri okunarak JSON manifeste kilitlenir.
3. **Anchor-First AI Oda Üretimi (22 Görsel Bütçesi):** 1 Kule + 2 Kat Kesiti + 3 İzometrik Daire Planı + 4 İmza Oda × 4 Varyant (önce `empty` Master Plate üretilir, ardından 3 stil `ImagePaths` referansıyla img2img olarak üretilir). Tüm görseller `1920w` (`<=300KB`) ve `960w` (`<=120KB`) WebP formatına dönüştürülür.
4. **Double-Buffered `img.decode()` Oda Vitrini:** Stil/Boş geçişlerinde arka planda `img.decode()` bitmeden ön görsel kaldırılmaz (`0` siyah kare / FOUC).
5. **Hexagonal `IProjectRepository` + `ProjectManifestV1` (Zod):** Faz 1 `StaticJsonProjectRepository`, Faz 2 `RestApiProjectRepository` (FastAPI `/api/v1/*`) — UI'da 0 satır değişiklik.
6. **Query-Canonical Spatial FSM + History API:** `TOWER <-> FLOOR_PLATE <-> APARTMENT_3D <-> ROOM_VIEW` derinlik geçişleri `pushState`, stil/boş-eşyalı/dil/kur/birim değişimleri `replaceState` kullanır; Daire Rehberi Direct-Jump'ta hiyerarşik geri sarma korunur.
7. **Frontend Yığını:** React 19 + TypeScript (strict) + Vite + Tailwind CSS + Framer Motion + Zod + Vitest + Playwright (`@axe-core/playwright`).

## Consequences
- **Olumlu:** Dergi kapağı görsel kalite, mobilde garantili 60 FPS ve <50 MB RAM, tek JSON ile butik/büyük tüm inşaat projelerine uyarlanabilirlik.
- **Trade-off:** Adım 3'te serbest 360° orbit yerine fotogerçekçi 40° sabit izometrik dollhouse kullanılır; ileride talep olursa `ApartmentIsoStage` yerine 3D adaptör takılabilir.
- **Zorunlu Süreç:** M2 görsel kalibrasyon kapısı (G2) geçilmeden M3 SVG sahne bağlantısına geçilemez.
