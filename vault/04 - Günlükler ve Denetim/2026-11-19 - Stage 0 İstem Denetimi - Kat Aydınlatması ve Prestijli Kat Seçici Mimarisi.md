# 📋 Stage 0: İstem Denetimi - Mimari Kat Hacmi & Prestijli Kat Seçici Mimarisi

**Tarih:** 2026-11-19  
**Aşama:** Stage 0 - Prompt Audit & Socratic Alignment  
**Yönetici:** Antigravity (Head / Başmimar)  
**Kullanıcı Geri Bildirimi & Mutabakatı:**  
> *"bu hani kat seçimi vardıya o da sadeec çizgi şeklinde gözüküyordu"*  
> **Kullanıcı Kararı (Sokratik Mülakat):** *"Her İkisi: Hem kuledeki ışık maskesi katın gerçek mimari pencere hacmine kavuşturulmalı, hem de seçim göstergesi daha zengin/prestijli hale getirilmeli."*

---

## 1. Problemin Kök Neden Analizi (Root Cause Analysis)

### 1.1 Kule Üzerindeki Işık Maskesi (`FloorLightingMask`)
- **Mevcut Hata:** `towerMetadata.ts` içinde `windowHeight` sadece `%2.35` yüksekliğinde ve `%34.0` genişliğinde tanımlanmıştı. Bu oran, kulenin organik kıvrımlı mimari balkonlarını ve boydan boya camlarını değil; bina üzerine çizilmiş **tek boyutlu sarı bir şerit (çizgi)** izlenimi veriyordu.
- **Mimari İhtiyaç:** Gerçek kule cephesinde (`marina_horizon_facade.jpg`) katlar; beyaz kıvrımlı parapetler, koyu renkli alüminyum doğramalar (mullions), tavandan süzülen gizli LED aydınlatma ve içerideki tül/oda derinliği ile tanımlanır. Maske, bu mimari kat hacmini (floor volume) yansıtmalı, balkon tırabzanı ile döşeme tavanı arasındaki gerçek cam açıklığına oturmalıdır.

### 1.2 Seçim Göstergesi ve Etkileşim UI (`FloorSlider` & `FloorBadge`)
- **Mevcut Hata:** Kule üzerindeki yüzen gösterge sadece `— 14` (ince bir tire ve rakam), sağ paneldeki slider ise standart `4px` ince bir HTML çizgisiydi. Lüks bir gayrimenkul projesi için son derece zayıf ve basit kalıyordu.
- **Mimari İhtiyaç:** Nef / Tahincioğlu / Emlak Konut seviyesinde, bir rezidansın değerini hissettiren prestijli bir seçim göstergesi:
  1. **Mimari Kademe Segmentasyonu:** Kuleyi kat kat sınıflandıran lüks rozet (`LEVEL 14 | SIGNATURE HORIZON RESIDENCE | 2 BEDROOMS`).
  2. **Zengin & Dokunsal Kat Seçici:** Sadece çıplak bir çizgi değil; basamakları (notches), kat kategorilerini (`Garden Suites (4-10)`, `Sky Residences (11-24)`, `Penthouse Collection (25-32)`) net hissettiren, mimari çizim estetiğinde dokunsal bir seçici.
  3. **Yüzen Rozet Dönüşümü:** Düz `— 14` yerine, kule cephesine oturan yarı saydam şampanya cam kapsül (`[ • LEVEL 14 • ]` + daire tipi etiketi).

---

## 2. Birleşik Geliştirme Hedefleri (Sprint Kapsamı)

1. **Hedef 1 (Camdan Süzülme Optik Restorasyonu):** `GlassZoomTransition.ts` scale(4.2) yerine 1.38x ivmelenme + `#glass-specular-flare` (2700K şampanya cam yansıması) ile 0 pikselleşme.
2. **Hedef 2 (Mimari Kat Pencere Hacmi):** `FloorLightingMask.ts` ve `towerMetadata.ts` parametrelerinin katın gerçek mimari pencere açıklığına (%3.8 - %4.2 gerçek cam yüksekliği, balkon konturu, iç mekan tavan ışığı gradyanı) kavuşturulması.
3. **Hedef 3 (Prestijli Kat Seçici Deneyimi):** `#choose-floor-panel` ve kat kaydırıcısının mimari katmanları, rezidans koleksiyon rozetleri ve dokunsal kademelerle lüks seviyesine yükseltilmesi.
