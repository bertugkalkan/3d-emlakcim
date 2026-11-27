# Stage 1–2 Konsey Sentezi ve Vespera Bosphorus v2 Master Planı

- **Tarih:** 2026-11-22
- **Katılımcılar:** Head (Antigravity) · `council-scout` · `council-critic` · `council-planner`
- **İlgili ADR:** [ADR-015](file:///home/bertug/Desktop/3d-emlakcim/vault/02%20-%20Mimari%20Kararlar%20(ADR)/ADR-015%20-%20Vespera%20Bosphorus%20v2%20Saf%20Archaiflow%20Hibrit%20ve%20Unified%20SVG-Native%20Mimarisi.md)
- **Durum:** Stage 2 Tamamlandı · Kullanıcı Stage 3 Onayı Bekleniyor

## Konsey Karar Özeti
1. **Unified SVG-Native Stage (`0 0 1600 900`):** Görsel ve poligon tek SVG CTM içinde birleştirildi (`0.0 px` sapma). Kule merkez `%34` safe-zone'da (`x: 520..1080`), Kat Kesiti ve 3D Daire Planı `meet` + `#121211` stüdyo zemininde.
2. **Anchor-First AI Oda Üretimi (22 Görsel):** 1 Kule + 2 Kat Kesiti + 3 İzometrik Daire Planı + 4 Oda × (1 `empty` Master Plate + referanslı 3 stil).
3. **Post-Generation Poligon Kalibrasyonu:** Tahmini poligon yasak; 1600×900 ızgara çıktısından gerçek piksel köşeleri okunarak JSON manifeste işlenecek.
4. **Hexagonal `IProjectRepository` + `ProjectManifestV1` (Zod):** Faz 1 JSON ➔ Faz 2 FastAPI / Butik Apartman geçişi 0 satır UI değişikliğiyle sağlanacak.
5. **Double-Buffered `img.decode()` & Goodhart-Proof QA:** Stil geçişlerinde 0 siyah kare; Playwright testlerinde `{ force: true }` yasak, SHA-256 piksel değişim doğrulaması ve `@axe-core/playwright` zorunlu.

## İcra Fazları (M1–M5)
- **M1 (G1):** Vite + React 19 + TS + Tailwind + Framer Motion + Zod + FSM + URL Codec + i18n (TR/EN) + TRY/USD/EUR + m²/sqft + Vitest TDD (`>=25` test).
- **M2 (G2):** 22 Archviz görsel üretimi + 44 WebP responsive dönüşüm + 1600×900 ızgara kalibrasyonu.
- **M3 (G3):** 4 Kademeli Unified SVG Sahne Motoru + Double-Buffered AI Oda Vitrini + History API + Öngörülü Prefetch.
- **M4 (G4):** Daire Rehberi & Filtreleme Çekmecesi (Direct-Jump) + Mobil `100dvh` Çift-Yol Şeridi + WCAG 2.2 AA.
- **M5 (G5):** Stage 4 Adversarial QA (Playwright Masaüstü + Mobil + Görsel Kanıt + 0 Hata) & Stage 5 Teslimat.
