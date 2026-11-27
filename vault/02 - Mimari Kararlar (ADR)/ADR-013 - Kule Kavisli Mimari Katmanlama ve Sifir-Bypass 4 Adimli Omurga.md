# ADR-013: Kule Kavisli Mimari Katmanlama (Cove Glow) ve Sıfır-Bypass 4 Adımlı Referans Omurga

## Durum
KABUL EDİLDİ & UYGULANDI (2026-11-21)

## Bağlam ve Problem
Önceki aşamalarda bina dış cephesindeki kat seçimi düz sarı kutu animasyonundan ibaretti ve binanın kavisli balkon profiliyle uyumsuzdu. Ayrıca kuleden "ENTER" tıklandığında kat kesiti ve daire seçimi aşamaları atlanarak doğrudan iç mekana (INTERIOR) süzülünüyor (Bypass hatası), makro ürün akışı zedeleniyordu.

## Karar
1. **Kavisli Balkon Aydınlatma Katmanı (Cove Glow):**
   - Kule dış cephesinde pencere ve kavisli balkon geometrisi (`x: 0% - 41.5%`) 12 noktalı `clip-path` poligonu ve çift katmanlı 2700K tavan gizli koy parıltısı (`Cove Glow`, `mix-blend-mode: screen`) ile organik olarak giydirildi.
2. **Sıfır-Bypass Değişmez 4 Adımlı Omurga:**
   - Kule üzerinden doğrudan salona giriş bypass'ı tamamen kaldırıldı.
   - Değişmez omurga: `TOWER ➔ FLOOR_PLATE ➔ UNIT_SELECT ➔ INTERIOR` hiyerarşisi zorunlu kılındı.
   - Deterministik iki yönlü geri navigasyon (`INTERIOR ➔ UNIT_SELECT / FLOOR_PLATE ➔ TOWER`) sağlandı.

## Sonuçlar ve Doğrulama
- `tests/e2e_adr013_macro_flow.mjs` ve `tests/e2e_phase3_full_spine.mjs` ile canlı Playwright testlerinde %100 doğrulandı.
- Konsol hatası: 0, Kırık varlık: 0.
