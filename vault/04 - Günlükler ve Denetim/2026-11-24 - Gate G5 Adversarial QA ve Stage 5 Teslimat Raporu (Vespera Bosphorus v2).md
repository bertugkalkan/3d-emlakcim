# Stage 4–5 — Gate G5 Adversarial QA Sign-Off & Yönetici Teslimat Raporu (Vespera Bosphorus v2)

- **Tarih:** 2026-11-24
- **Onaylayan:** Head (Antigravity Başmimar) & `qa-browser-tester` (Bağımsız Adversarial QA)
- **Kapı Durumu:** **GREEN — ONAYLANDI (41 / 41 Playwright E2E PASS · 46 / 46 Vitest PASS · 7/7 Axe WCAG 0 İhlal)**

---

## 1. İcra & Düzeltme Özeti (Stage 3 ⇄ Stage 4 Döngüsü)
Stage 4 Adversarial QA 3 turda yürütüldü ve yakalanan tüm gerçek ürün kusurları Stage 3 (`frontend-engineer`) üzerinden kapatıldı:
1. **Kara Zeminli Yeni `VESPERA` Kule (`tower-hero`):** Suyun ortasında yüzen ilk görsel kaldırıldı; Bebek taş Boğaz rıhtımına, yürüyüş yoluna ve peyzajlı sahil karasına oturan 7 konut katlı + `VESPERA` lobili yeni görsel üretilip `1600×900` ızgaradan 7 kat (`1. Kat` ➔ `7. Kat · Penthouse`, 26 daire) kalibre edildi.
2. **Masaüstü (`1440×900`) Sıfır Taşma & Sıfır Çakışma:** `App.tsx` Flexbox kilidi (`md:h-dvh md:overflow-hidden` / `md:h-full md:min-h-0`) ve `ContextInfoCard`'ın sahne sarmalayıcısına taşınmasıyla Step 4'te `docScrollHeight = 900`, `cardBottom = 809`, `toolbarTop = 829` (20px temiz boşluk, 0 occlusion) sağlandı.
3. **WCAG 2.1/2.2 AA (`@axe-core/playwright`):** `UnifiedSvgStage` `role="group"` değişikliği ile 7/7 sahnede **0 critical, 0 serious, 0 moderate, 0 minor** ihlal elde edildi.
4. **Direct-Jump Hiyerarşik History (`page.goBack()`):** `buildHistorySteps` ile Daire Rehberi'nden doğrudan 3D plana atlandığında ara kat URL'i geçmişe eklendi; hem UI `← Geri` hem donanım `page.goBack()` `APARTMENT_3D -> FLOOR_PLATE -> TOWER` sırasını izliyor.
5. **Editoryal Türkçe & Mobil Kompaktlık:** `Boğaz Manzarası`, `m²` (`normal-case`), Step 3–4 oda adı eşitliği, 2 satırlı kompakt mobil üst bar ve ince kule rest-state poligon çizgisi tamamlandı.

---

## 2. Somut Doğrulama Kanıtları
- **Playwright Canlı E2E (`tests/e2e/vespera_qa.mjs`, `0 force:true`):** **41 / 41 PASS**
- **Vitest Birim Testleri (`tests/unit/`):** **46 / 46 PASS** (8 dosya)
- **TypeScript & Üretim Derlemesi:** `tsc --noEmit` 0 hata · `npm run build` 0 hata / 0 chunk uyarısı
- **Manifest & WebP Bütçesi:** `node scripts/verify-manifest.mjs` Exit 0 (24 kalibre poligon, 7 kat, 26 daire, 22 aktif WebP)
- **Piksel Değişimi (SHA-256):** `Boğaz Salonu` Modern Lüks (`8aaa7c83aa2e...`) ⇄ Boş (`21bef0323c51...`)
- **Masaüstü–Mobil Koordinat Sapması:** `0.00000` (`TOWER` & `FLOOR_PLATE`)
- **Sıfır Hata Kapısı:** `0 console.error`, `0 pageerror`, `0 HTTP 4xx/5xx`
- **Ekran Görüntüsü Kanıtları:** `vault/04 - Günlükler ve Denetim/screenshots/v2_*.png` (9 dosya) & `v2_qa_telemetry.json`

---

## 3. Açık Kalan Tek Görsel Envanter Kalemi (Faz B — 11 Eşyalı Oda Stili)
- **Hazır & Canlı (11 / 22 ana görsel — 22 WebP):** `tower-hero` (kara zeminli), `floor-typical`, `floor-penthouse`, `unit-1plus1-iso`, `unit-2plus1-iso`, `unit-3plus1-iso`, 4× `*-empty` Anchor Master Plate ve `living-bosphorus-modern-luxury` (1:1 piksel hizalı).
- **Bekleyen (11 / 22 — `isGenerated: false`, 0 404):** Yerleşik `gemini-3.1-flash-image` sunucusundaki geçici `HTTP 503 UNAVAILABLE` kapasite yoğunluğu nedeniyle kalan 11 eşyalı oda varyantı (`living-bosphorus` Minimalist/Japandi + diğer 3 odanın 3'er stili) henüz beklemededir; uygulama bu stillerde 404 üretmeden dürüst editoryal bildirimle `empty` Master Plate göstermektedir.
