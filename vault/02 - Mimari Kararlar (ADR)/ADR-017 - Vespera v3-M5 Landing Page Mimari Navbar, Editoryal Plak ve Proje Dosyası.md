# ADR-017 — Vespera v3-M5 Landing Page Mimari Navbar, Editoryal Plak ve Proje Dosyası

- **Durum:** Kabul Edildi ve Canlı QA'da Doğrulandı (`63/63 PASS`)
- **Tarih:** 2026-11-27
- **Bağlı ADR'ler:** `ADR-005`, `ADR-015`, `ADR-016`

## Bağlam
Vespera v3'ün ilk canlı önizlemesinde kullanıcı 4 aşamalı akışı, sağ yüzer kat seçiciyi ve oda-oda geçiş animasyonlarını beğendi ancak `TOWER` açılış ekranını fazla sade bularak kurumsal bir mimari navbar ve giriş editoryal giydirmesi talep etti.

## Karar
1. **56px Mimari Füme Cam Navbar (`TopEditorialBar.tsx`):** `TOWER` aşamasında Vespera monogramı, `BEBEK · 41°04'N` koordinat rozeti, 4 işlevsel mimari sekme (`Kule`, `Kat Planları`, `Mimarî`, `Konum`), `[ TR · ₺ · m² ]` cam popover, canlı müsait daire sayaclı `[ ENVANTER · N ]` ve `[ RANDEVU ]` düğmesi eklendi. Mobil `<640px` kırılımında kısa `VESPERA` başlığı ile `390px` içinde sıfır taşma garanti edildi.
2. **Sol-Alt Editoryal Kule Plağı (`TowerEditorialPlaque.tsx`):** Masaüstünde (`>=1024px`) kule poligonlarıyla (`floor-01`..`floor-07`) **0 px² AABB çakışma** garantili sol-alt negatif alanda (`lg:w-[304px] min-[1440px]:w-[380px]`) dinamik manifest metrikleri, proje başlığı ve hızlı eylem düğmeleri konumlandı. `768×1024` dikey tablet ve `390×844` mobilde kuleyi %100 açık bırakacak şekilde sahnenin altına taşındı.
3. **Mimari Proje Dosyası Modalı (`ProjectDossierModal.tsx`):** `Mimarî & Malzeme`, `Bebek & Konum` ve `Özel Randevu` sekmelerini içeren WCAG 2.2 AA (`role="dialog" aria-modal="true"`, Escape & odak tuzağı) cam modal eklendi.
4. **Üst Navbar Koruması (`FLOOR_PLATE` & `APARTMENT_3D`):** Masaüstünde izometrik planların üst duvar/odalarının `56px` yüzer navbar arkasında kalmaması için sahne sarmalayıcısına `lg:pt-[56px]` eklendi.

## Sonuçlar
- `1366×768`, `1440×900`, `1920×1080`, `768×1024` ve `390×844` ekranlarının tamamında `0 px` poligon/kart çakışması, `0` yatay taşma ve `10/10` `@axe-core/playwright` WCAG 2.2 AA geçişi doğrulandı.
