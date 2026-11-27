# 🏗️ Sistem Mimarisi, Teknoloji Yığını & Vault Haritası (MOC) - 3D Emlakçım

> **Proje Özeti:** Gayrimenkul geliştiricileri, inşaat firmaları ve emlak brokerları için yeni nesil 3D Sanal Tur, 2D Kat Planından 360 AI Mekan Üretimi, Sanal Sahneleme (Virtual Staging) ve Lüks Kule Vitrini Platformu.

---

## 🗺️ Obsidian Vault İndeksi & Bilgi Mimarisi (MOC)

| Dosya | Başlık | Temel İçerik & Amaç |
|---|---|---|
| [00 - Sistem Mimarisi...](file:///home/bertug/Desktop/3d-emlakcim/vault/00%20-%20Sistem%20Mimarisi%20ve%20Teknoloji%20Y%C4%B1%C4%9F%C4%B1n%C4%B1.md) | **Sistem Mimarisi & MOC** | Katmanlı mimari şeması, teknoloji adayları ve dokümantasyon haritası |
| [01 - Yol Haritası ve Görevler.md](file:///home/bertug/Desktop/3d-emlakcim/vault/01%20-%20Yol%20Haritas%C4%B1%20ve%20G%C3%B6revler.md) | **İcra Yol Haritası (Roadmap)** | Faz 1 (Showcase MVP), Faz 2 (B2B Ajans) ve Faz 3 (SaaS Portalı) aşamalı kabul kapıları |
| [02 - Mimari Karar Kayıtları (ADR).md](file:///home/bertug/Desktop/3d-emlakcim/vault/02%20-%20Mimari%20Karar%20Kay%C4%B1tlar%C4%B1%20(ADR).md) | **ADR Kütüğü (Decisions)** | ADR 001'den ADR 005'e kadar projenin yönünü belirleyen tüm mimari ve teknik kararlar |
| [03 - Ajan Filosu ve Görev Dağılımı.md](file:///home/bertug/Desktop/3d-emlakcim/vault/03%20-%20Ajan%20Filosu%20ve%20G%C3%B6rev%20Da%C4%9F%C4%B1l%C4%B1m%C4%B1.md) | **Ajan Filosu & Matris** | Head, Council ve İcra mühendislerinin rolleri (Detaylar: [FLEET.md](file:///home/bertug/Desktop/3d-emlakcim/.agents/fleet/FLEET.md)) |
| [04 - Günlükler ve Denetim/](file:///home/bertug/Desktop/3d-emlakcim/vault/04%20-%20G%C3%BCnl%C3%BCkler%20ve%20Denetim/) | **Denetim Raporları & Kronoloji** | Otonom harness denetimleri, test raporları ve [Kurumsal Hafıza Kronolojisi](file:///home/bertug/Desktop/3d-emlakcim/vault/04%20-%20G%C3%BCnl%C3%BCkler%20ve%20Denetim/2026-11-18%20-%20Kurumsal%20Haf%C4%B1za%20ve%20Harness%20Do%C4%9Fu%C5%9F%20Kronolojisi.md) |
| [05 - Kullanıcı Direktifleri...](file:///home/bertug/Desktop/3d-emlakcim/vault/05%20-%20Kullan%C4%B1c%C4%B1%20Direktifleri%20ve%20Kurumsal%20Haf%C4%B1za.md) | **Yaşayan Kullanıcı DNA'sı** | Sıfır AI-Vibe, Sıfır Varsayım, Sıfır Yalancı Pozitif ve Stage 0 mutlak prensipleri |

---

## 🏛️ Katmanlı Mimari Şeması

```mermaid
flowchart TD
    subgraph UI ["1. İstemci & 3D Viewport Katmanı (Quiet Luxury Frontend)"]
        A["Marina Horizon Kule Dış Cephesi (TowerStage)"]
        B["İnteraktif Kat Cetveli (FloorSlider - Level 4..32)"]
        C["Sinematik Camdan Süzülme (Zoom-Through-Glass Transition)"]
        D["Salon & Daire İçi Hub (LivingRoomHub)"]
        E["Hibrit AI Staging: 3 Stil Değiştirici + Before/After Slider"]
        F["Perspektif Uzamsal Hotspotlar & VIP Concierge Drawer"]
    end

    subgraph Engine ["2. Çekirdek Performans & Bellek Yönetimi"]
        G["DoubleBufferedCompositor (0 FOUC / 0 Siyah Ekran)"]
        H["VRAMTextureManager (Katı 2-Doku Tavanı <= 40 MB)"]
        I["GestureModeController (Explore vs Compare Dokunmatik İzolasyonu)"]
        J["SlidingWindowCache (Aktif Kat +-2 LRU Önbellek)"]
    end

    subgraph Service ["3. Servis & Dağıtım Katmanı (Backend & CDN)"]
        K["Vercel Edge & Pre-baked CDN Varlıkları (WebP/AVIF)"]
        L["FastAPI Asenkron Mülk & Kat Planı Servisi"]
        M["Asenkron AI Sanal Sahneleme Kuyruğu (/api/v1/staging/generate)"]
    end

    UI --> Engine
    Engine --> Service
```

---

## 🛠️ Onaylı Teknoloji Yığını & Standartlar
- **Frontend Çekirdeği:** Vite + TypeScript + Vanilla ES Modules / React (Yüksek performanslı doğrudan DOM/WebGL kontrolü)
- **3D Render & Görselleştirme:** Three.js / Canvas 2D Dual Compositor / CSS Hardware `clip-path`
- **Tasarım Dili:** Sessiz Lüks (Traverten `#f8f6f0`, derin antrasit `#0f172a`, mat şampanya pirinci `#c5a880`)
- **Backend Servisi:** FastAPI (Python 3.11+ / Pydantic V2) + Asenkron Celery/Redis kuyruğu
- **Doğrulama & QA:** Playwright (Masaüstü 1920x1080 + Mobil 390x844), Pytest, Pixelmatch
- **Yaşayan Hafıza:** Obsidian Vault + Two-way Markdown Sync (`harness/council_engine.py`)
