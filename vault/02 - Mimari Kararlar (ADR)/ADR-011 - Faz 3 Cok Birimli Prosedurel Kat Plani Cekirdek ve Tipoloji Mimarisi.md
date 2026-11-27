# ADR-011: Faz 3 Çok Birimli Prosedürel Kat Planı, Merkezi Çekirdek ve Tipoloji Mimarisi

* **Durum:** KABUL EDİLDİ (APPROVED)
* **Tarih:** 2026-11-20
* **Yazarlar:** Deliberative Council (council-scout, council-critic, council-planner)
* **Uygulayıcı & Denetçi:** Teamwork Remediation Wave 2 & Forensic Auditor
* **İlgili Dosyalar:** `src/types/tower.ts`, `src/data/towerData.ts`, `src/engine/IsometricFloorStage.ts`, `src/ui/UnitBriefingCard.ts`, `tests/phase3_floor_plate.test.ts`, `tests/e2e_phase3_full_spine.mjs`

---

## 1. Bağlam ve Problem Tanımı

2026-11-20 tarihli teşhis denetiminde (`vault/04 - Günlükler ve Denetim/2026-11-20 - Teamwork Kapsamlı Teşhis ve Denetim Raporu.md`), 3D Kat Kesiti (Floor Plate) aşamasında şu temel mimari eksiklikler tespit edilmiştir:

1. **Kat Boyunca Değişmeyen Statik 1 Odalı Daire (DEF-03):**
   - Eski `IsometricFloorStage.ts`, 4. kattaki bir bahçe dairesinden 32. kattaki çatı katı kral dairesine kadar her katta aynı 1 yatak odalı örnek daireyi göstermekteydi. Katlar arasında hiçbir tipolojik veya mimari farklılık yoktu.
2. **Çekirdek Altyapısı ve Sirkülasyon Koridoru Eksikliği:**
   - Binanın asansör kuleleri, yangın kaçış merdivenleri, kat holü ve sirkülasyon koridorları bulunmamaktaydı. Bu durum projenin kurumsal lüks proptech ciddiyetini ve mimari gerçekçiliğini zedelemekteydi.
3. **Bağımsız Bölüm (Daire) Seçim Aşaması Bulunmayışı (DEF-05):**
   - Kat kesiti üzerinde yalnızca salonu işaret eden tekil bir 2D etiket vardı. Kullanıcı katta hangi dairelerin bulunduğunu göremiyor, daireler arasında seçim yapamıyor ve m², cephe, oda dağılımı gibi kritik yatırım verilerini inceleyemiyordu.

---

## 2. Alınan Kararlar

### A. Sıfır-glTF Prosedürel Merkezi Çekirdek ve Koridor Motoru (`IsometricFloorStage.ts`)
1. **Merkezi Servis Çekirdeği (Building Core):**
   - Dışarıdan 30-50 MB glTF/OBJ dosya indirme beklemesini ve bellek yükünü sıfırlamak amacıyla, Three.js geometrileri ile yerel, sıfır-gecikmeli prosedürel çekirdek motoru geliştirilmiştir.
   - Çekirdek bileşenleri:
     - **Çift Asansör Şaftı:** Fırçalanmış bronz metalik çerçeveler (`metalness: 0.85`, `roughness: 0.25`), zemin ve tavan ışık cepleri, dijital kat indikatör panelleri.
     - **Yangın Kaçış Merdiveni:** Basamak geometrileri, mimari kesit duvarı ve korkuluk detayları.
     - **Sirkülasyon Koridoru:** Geniş taş/traverten zemin kaplaması, tavan gömme LED aydınlatma vurguları ve daire giriş kapısı söveleri.

### B. Dinamik 3 Kademeli Kat Tipolojisi Mimarisi (`src/data/towerData.ts`)
Kulenin 29 konut katı, gerçek mimari planlara dayalı 3 dinamik tipoloji koleksiyonuna ayrılmıştır:

1. **Garden Suites (Kat 4 – 10):**
   - Kat başına 3 bağımsız rezidans (Unit 01: 145 m² / Marina & Garden, Unit 02: 165 m² / Corner Garden, Unit 03: 185 m² / Terrace Suite).
   - Dış cephede geniş peyzaj terasları, taş saksılıklar ve yeşil bitki vurguları.
2. **Sky Residences (Kat 11 – 22):**
   - Kat başına 2 geniş panoramik rezidans (Unit 01: 215 m² / Panorama Waterfront, Unit 02: 260 m² / Corner Skyline Residence).
   - Çift cepheli, boydan boya cam doğramalar ve geniş yaşam hacimleri.
3. **Penthouse Collection (Kat 23 – 32):**
   - **Kat 23 – 29 (Duplex Sky Villas):** Kat başına 2 adet dubleks gökyüzü villası (Unit 01: 340 m², Unit 02: 380 m²). Çift kat yüksekliğinde tavan ve iç merdiven boşluğu.
   - **Kat 30 – 32 (The Crown Penthouse):** Kat başına yalnızca 1 adet tam kat ultra-lüks malikane (620 m²). Özel asansör holü, çatı terası ve sonsuzluk gökyüzü havuzu (infinity sky pool).

### C. Üç Boyutlu Daire Raycasting ve Champagne Hover Işıltısı
1. **Three.js Raycaster Entegrasyonu:**
   - Fare veya dokunmatik imleç 3D sahne üzerinde hareket ettiğinde zemin ve daire sınırları taranır.
   - Daire üzerine gelindiğinde (hover), ilgili dairenin zemin döşeme materyaline **Şampanya Altını ışıltı** (`#e8c97e` / `0xe8c97e`, `emissiveIntensity = 0.35`) uygulanır.
   - İmleç ayrıldığında (`clearHover`), materyalin orijinal siyah emisyon rengi (`#000000`) ve orijinal yoğunluğu milisaniyesinde ve kalıntı bırakmadan geri yüklenir.

### D. Bağımsız Bölüm Bilgilendirme Kartı (`UnitBriefingCard.ts` - UNIT_SELECT Durumu)
1. **Editoryal Sessiz Lüks Arayüz:**
   - Daire tıklandığında kamera o daireye yumuşakça odaklanır ve sağ alt köşede Apple standartlarında editoryal cam kart (`UnitBriefingCard`) belirir.
   - Kart içeriği:
     - Daire Kodu ve Koleksiyon Adı (Örn: *Residence 1601 • Panorama Waterfront*)
     - Yaşam Alanı (m² ve sq ft eşdeğeri)
     - Cephe Açısı ve Manzara (Örn: *South-West Marina & Sea View*)
     - Oda Dağılımı Kırılımı (*Master Suite: 42 m²*, *Living & Dining: 78 m²*, *Panoramic Balcony: 35 m²*)
     - Fiyatlandırma (AED ve USD/EUR karşılığı)
     - İç mekana girişi başlatan altın aksanlı editoryal eylem butonu: `[ ENTER RESIDENCE ➔ ]`

---

## 3. Sonuçlar ve Doğrulama

1. **Performans ve VRAM Tasarrufu:**
   - glTF dosyası kullanılmadığı için ağ üzerinden tek bir bayt 3D model indirilmez; kat geçişleri 0ms gecikmeyle derhal gerçekleşir.
   - Three.js WebGL2 sahnesi masaüstü ve mobilde sabit **60 FPS** ve **<7 MB JS Heap** bellek tüketimiyle çalışır.
2. **Doğrulama Kanıtları:**
   - `tests/phase3_floor_plate.test.ts`: 8/8 birim testi yeşil (çekirdek bileşenleri, tipoloji doğrulukları, veri bütünlüğü).
   - `tests/e2e_phase3_full_spine.mjs`: Garden Suite, Sky Residence ve Penthouse katlarında daire seçimleri, hover emissive `#e8c97e` ve bilgilendirme kartı başarıyla doğrulanmıştır.

---

## 4. Referanslar
- `AGENTS.md` - Kural 5 (3D Kuşbakışı Kat Kesiti ve Daire Seçimi Omurgası)
- `vault/04 - Günlükler ve Denetim/2026-11-20 - Teamwork Kapsamlı Teşhis ve Denetim Raporu.md` (DEF-03, DEF-05)
- `vault/02 - Mimari Karar Kayıtları (ADR).md` (ADR 002, ADR 009)
