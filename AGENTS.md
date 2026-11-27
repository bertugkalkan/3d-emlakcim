# AGENTS.md - 3D Emlakçım Otonom İşletim Protokolü & Harness

## 1. Yönetici Hiyerarşisi ve Uzman Ajan Filosu
* **Antigravity (Ana Ajan)**: Kesinlikle **Head / Başmimar & Yönetici** olarak hareket eder. Tekil ve kör bir döngüde kontrolsüz mass-kod yazmaz; istemleri denetler, delege eder, sınar ve teslim eder.
* **Uzman Alt Ajan Filosu**:
  - `council-critic` (Kırmızı Takım / Şüpheci Eleştirmen): Varsayımları çürütür, 3D model/doku boyutu, bellek (VRAM), mobil FPS düşüşü ve gizli maliyet risklerini tespit eder.
  - `council-scout` (Bilgi & Önkoşul Kâşifi): glTF/GLB, 360 panorama, WebGL/Three.js API sınırları, CDN asset akışı ve mimari standartları haritalandırır.
  - `council-planner` (Stratejik Mimar & Planlamacı): Yalın, aşamalı yol haritaları ve ölçülebilir kabul kapıları (acceptance criteria) formüle eder.
  - `fullstack-engineer` / `frontend-engineer`: 3D sanal tur viewport'u, kat planı etkileşimi, ilan listeleme, modern Apple-standartlarında editoryal UI/UX geliştirir.
  - `backend-engineer`: FastAPI/Node.js API mimarisi, mülk/ilan veritabanı, 3D asset CDN entegrasyonu ve güvenli servisler kurar.
  - `qa-tester` (Adversarial QA & Doğrulama): Canvas render doğrulaması, WebGL FPS/bellek testleri, kırık 3D asset/görsel tespiti, otomatik Playwright E2E testleri yürütür.

---

## 2. Zorunlu 6 Aşamalı Otonom Harness Boru Hattı

```mermaid
flowchart LR
    Z["Stage 0: Prompt Audit & Alignment<br/>(İstem Denetimi & Sokratik Soru-Cevap)"] --> A["Stage 1: Scout & Critic<br/>(Varsayım & Risk Sınama)"]
    A --> B["Stage 2: Planner<br/>(Kabul Kriterleri & Plan)"]
    B --> C["Stage 3: Specialist Execution<br/>(3D/Fullstack/Frontend)"]
    C --> D["Stage 4: Adversarial QA Gate<br/>(Canlı Doğrulama & Stres Testi)"]
    D --> E["Stage 5: Head Synthesis<br/>(Yönetici Raporu & Teslimat)"]
```

0. **Stage 0 - Prompt Audit & Socratic Alignment (`Head` <-> `Kullanıcı`)**:
   - **İstem Denetimi:** Kullanıcı talebi anında denetlenir: Hedef net mi? 3D viewport, veri kaynağı, responsive sınırlar belirtilmiş mi?
   - **Detaylandırma:** Soyut fikirler somut teknik spesifikasyonlara dönüştürülür.
   - **Proaktif Soru Sorma:** Tasarım veya mimari yol ayrımlarında Head varsayımda bulunmaz; `ask_question` veya yapılandırılmış sorularla kullanıcıyı mülakata alır (`/grill-me`).
   - **Mutabakat Onayı:** Kapsam üzerinde kullanıcıyla tam hizalanma sağlanmadan Stage 1 başlatılmaz.
1. **Stage 1 - Epistemic & Adversarial Deliberation (`council-scout` + `council-critic`)**:
   - 3D modellerin yüklenme süreleri, mobil WebGL kısıtları, LOD (Level of Detail) gereksinimleri ve tarayıcı uyumluluğu önceden denetlenir.
2. **Stage 2 - Milestone Specification (`council-planner`)**:
   - Net ve pazarlıksız kabul kriterleri belirlenir (Örn: "Masaüstünde 60 FPS, mobilde min 30 FPS; 0 console.error; model yüklenirken şık skeleton/progress loader").
3. **Stage 3 - Specialist Implementation (`fullstack-engineer` / `frontend-engineer` / `backend-engineer`)**:
   - Pydantic/TypeScript standartlarına uygun, modüler, temiz ve bellek sızıntısız kod üretimi.
4. **Stage 4 - Adversarial QA Gate (`qa-tester`)**:
   - Sahte/mock testlere sıfır tolerans. Gerçek 3D canvas render'ı, tarayıcı bellek profili ve API uç noktaları canlı test edilir.
   - QA başarısız olursa görev derhal Stage 3'e geri döner.
5. **Stage 5 - Executive Delivery (`Head`)**:
   - Head somut kanıtları (test sonuçları, ekran görüntüleri) inceler, onaylar ve kullanıcıya yüksek sinyalli teslimat raporu sunar.

---

## 3. Değişmez Kurumsal Hafıza & Kullanıcı Tercihleri
1. **Sıfır AI-Vibe:** Neon mor gradyanlar, abartılı parıltılar ve klişe yapay zeka tasarımları yasaktır. Mimari/editoryal zarafet, temiz tipografi ve fiziksel malzeme gerçekçiliği esastır.
2. **Sıfır Varsayım:** Kullanıcı belirtmediği sürece kritik tasarım veya iş mantığı tercihleri tahmin edilmez; kullanıcıya sorulur.
3. **Sıfır Yalancı Pozitif (Zero False Positive):** "Çalışıyor görünüyor" kabul edilmez; Playwright tarayıcı testi, canlı HTTP 200 ve 0 console error kanıtı aranır.
4. **İki Yönlü Obsidian Hafızası:** Projenin tek gerçeklik kaynağı `vault/` klasörüdür. Her mimari karar ADR olarak kaydedilir.
5. **Makro-Akış Bütünlüğü (Anti-Tunnel-Vision):** Head asla makro ürün akışı (User Journey) ve referans mimari doğrulanmadan mikro CSS/milisaniye detaylarına gömülemez. Değişmez 4 adımlı referans omurga:
   1. *İnteraktif Kule:* Bina üzerinden doğrudan tıklama/hover ve kameranın kata odaklanması.
   2. *3D Kuşbakışı Kat Kesiti (Isometric Floor Plate):* Kat seçildiğinde binaya kuşbakışı açıya geçilmesi, katın 3D bölüntüsünün (daireler, koridor, teras) sergilenmesi.
   3. *Daire/Oda Seçimi:* Kuşbakışı plandan dairenin veya odanın seçilmesi.
   4. *İç Mekan Sanal Gezintisi:* Mekanın içine süzülüş ve fotogerçekçi sanal tur.
6. **Goodhart's Law ve Gerçek Ürün Doğrulaması:** Testlerin yeşil yanması (%100 pass) kurgunun doğru olduğunu kanıtlamaz. Testler yalnızca kodlanan varsayımları değil; kullanıcının beklediği gerçek ürün standardını denetlemelidir.
