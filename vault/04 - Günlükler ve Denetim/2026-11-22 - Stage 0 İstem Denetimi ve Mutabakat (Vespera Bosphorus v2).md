# Stage 0 — İstem Denetimi & Sokratik Mutabakat Kaydı (Vespera Bosphorus v2)

- **Tarih:** 2026-11-22
- **Yürütücü:** Head (Antigravity Başmimar)
- **Referans:** `https://archaiflow.com/research/revit-home-tour`
- **Skill Kaynağı:** `https://github.com/rmyndharis/antigravity-skills`
- **Durum:** KULLANICI MUTABAKATI TAMAMLANDI (Stage 1'e Geçiş Onaylı)

---

## 1. Onaylanan Ürün & Mimari Kararlar (Sıfır Varsayım)

| Boyut | Kesinleşen Karar |
|---|---|
| **Proje Ölçeği (Faz 1)** | Tek prestijli büyük proje (İstanbul/Boğaz temalı kurgusal rezidans kulesi: **Vespera Bosphorus**); veri-güdümlü JSON şema mimarisi ile Faz 2'de butik/orta ölçekli inşaat projelerine uyarlanabilir. |
| **Dil & Yerelleştirme** | Türkçe (TR) ana dil + İngilizce (EN) canlı dil seçici. |
| **Görselleştirme Motoru** | **Opsiyon 3A — Saf Archaiflow Hibrit Mimarisi:** Fotogerçekçi mimari görseller + hassas SVG/poligon interaktif katmanlar + GPU hızlandırmalı sinematik geçişler (Mobil 60 FPS garantisi). |
| **4 Kademeli Makro Akış** | 1) İnteraktif Kule & Kat Seçimi ➔ 2) Kat İç Kesiti & Uygun Daire Opsiyonu Seçimi ➔ 3) Seçili Evin 3D İzometrik Daire Planı ➔ 4) Oda Tıklaması ile AI Eşyalı Fotogerçekçi Oda Fotoğrafları. |
| **Oda İçi AI Deneyimi (Adım 4)** | 0 sn bekleme ile önceden üretilmiş ultra-kaliteli AI-staged oda fotoğrafları + 3 dekorasyon stili (Modern Lüks / Minimalist / Japandi) + Opsiyonel Boş/Eşyalı mekan görünümü. |
| **Görsel Varlık Stratejisi** | Tüm archviz görselleri (kule, kat kesiti, 3D daire planı, eşyalı/boş odalar) tutarlı bir ışık ve malzeme diliyle `image-generator` subagent'ı aracılığıyla sıfırdan üretilecek. |
| **Teknoloji Yığını** | **React + TypeScript + Vite + Tailwind CSS + Framer Motion** (Faz 1 JSON/şema tabanlı Frontend; Faz 2 FastAPI Backend & Çoklu Proje Yönetim Paneli — ADR-003 uyumlu). |
| **Faz 1 Ticari / Etkileşim Özellikleri** | 1) Daire Rehberi & Filtreleme Çekmecesi (1+1 / 2+1 / 3+1, Satılık / Rezerve, kat & m² filtresi) <br> 2) Para Birimi (`TRY` / `USD` / `EUR`) & Ölçü Birimi (`m²` / `sq ft`) Değiştirici. |

---

## 2. Değişmez Tasarım & Kalite Kuralları
- **Sıfır AI-Vibe:** Quiet Luxury mimari editoryal estetik (traverten, derin antrasit, fırçalanmış mat şampanya pirinci, ince tipografi). Neon mor gradyan ve klişe efektler yasak.
- **Sıfır Yalancı Pozitif:** Playwright canlı tarayıcı (Masaüstü + Mobil) doğrulaması, 0 `console.error`, 0 kırık görsel, piksel/lüminesans doğrulaması.
- **Kesin Delegasyon:** Head doğrudan kod yazmaz; Stage 1 (Scout + Critic) ➔ Stage 2 (Planner) ➔ Stage 3 (Specialist Engineers) ➔ Stage 4 (Adversarial QA) ➔ Stage 5 (Executive Delivery).
