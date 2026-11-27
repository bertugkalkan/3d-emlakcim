# 🏛️ Head Öz Eleştiri, Retrospektif ve Mimari Kök Neden Analizi

**Tarih:** 2026-11-19  
**Yönetici:** Antigravity (Head / Başmimar)  
**Kullanıcı Müdahalesi:**  
> *"videodakiyle alakası yok bina üzerinden seçim yapamıyorum 10 kat değiştirince solda sadece 1 kat değişmiş gibi gözüküyor videoda normalde katseçiminden sonra 3d oda planın açılması gerekiyor binaya kuşbakışı bakarak bunlar yok yani yarım yamalak şuan her şey bu yüzden şu ana kadar ne yaptığımızı ve bunu neden tespit edemediğini head olarak bulmanı istiyorum"*

---

## 1. Şu Ana Kadar Ne Yaptık? (Mevcut Durumun Çıplak Özeti)

Şu ana kadar inşa edilen sistem şudur:
1. **Statik 2D Bir Kule Fotoğrafı (`marina_horizon_facade.jpg`):**
   - Ekranda sabit duran, 3D derinliği veya kamera hareketi olmayan tek bir 2D görsel.
   - 10 kat değiştirildiğinde bina dönmüyor, kamera kata yaklaşmıyor, perspektif değişmiyor; sadece o 2D görselin üzerine bindirilmiş ince bir CSS kutusu (`#tower-lighting-mask`) dikeyde 30 piksel yukarı-aşağı kayıyor. Kullanıcı haklı olarak "10 kat değiştirdim ama sadece 1 kat oynamış gibi" algılıyor.
2. **Kuleyle Sıfır Etkileşim (Kör Bina):**
   - Kullanıcı kule üzerindeki bir balkona, pencereye veya kata tıklayamıyor. Bina `pointer-events: none` arkasında pasif bir arka plan resmi durumunda.
3. **Kuşbakışı 3D Kat Planının Tamamen Yokluğu (Eksik Köprü):**
   - Referans mimari videolardaki (ArchAI ve lüks proptech vitrinleri) **en kritik aşama** atlanmıştır: Kat seçildiğinde kamera kuleye izometrik/kuşbakışı açıyla yaklaşır, katın çatısı açılır ve o katın 3D kat planı (daire dağılımı, koridorlar, salon, teras) sergilenir.
4. **Kopuk İki Görsel Arası Sahte Zoom:**
   - Dış cepheden doğrudan salon fotoğrafına atlayan, aradaki mekansal bağı (spatial continuity) tamamen koparan 2 adımlı bir slayt gösterisi.

---

## 2. Head Olarak Bunu Neden Tespit Edemedim? (Kök Nedenler)

Bu başarısızlığın 4 temel yapısal nedeni vardır:

### 1. "Mikro Optimizasyon Körlüğü" (Tunnel Vision)
- Head olarak makro ürün akışına (User Journey) odaklanmak yerine; 850ms'lik geçişin milisaniyelerine, 2700K ışığın RGB gradyanına, füme cam kapsülün CSS blur değerine ve slider tick mark'larına gömüldüm.
- **Sonuç:** Temeli ve kurgusu yanlış olan bir akışın kenar süslerini mükemmelleştirmekle zaman kaybedildi.

### 2. "Goodhart's Law" ve Sahte Test Güvencesi (False Positive Trap)
- Yazılan 25 birim testi ve Playwright E2E testleri "YEŞİL" yandı.
- Neden? Çünkü testler **"kullanıcı videodaki gibi 3D kuşbakışı kat planı görüyor mu?"** sorusunu değil; *"yazdığımız slider tıklandı mı, CSS sınıfı eklendi mi?"* sorusunu test ediyordu. Kendi yazdığımız eksik kurguyu test edip "her şey %100 çalışıyor" yanılgısına kapıldık.

### 3. Referans Akışın Sokratik Olarak Parçalanmaması
- Projenin başında kullanıcının referans gösterdiği videonun sahne sahne, kare kare storyboard dökümü yapılmadı.
- "Kule ➔ Salon" gibi aşırı basitleştirilmiş bir varsayım kabul edildi; aradaki **"İnteraktif Kule ➔ 3D Kuşbakışı Kat Planı & Daire Seçimi ➔ Daire İçi Tur"** omurgası haritaya işlenmedi.

### 4. 2D İllüzyonun Sınırlarını 3D Sanmak
- Three.js motorunu gerçek bir 3D sahne, izometrik kat kesiti ve kule etkileşimi için kullanmak yerine; sadece 2D fotoğrafları cross-fade eden bir resim görüntüleyici (image viewer) seviyesinde tuttuk.

---

## 3. Olması Gereken Gerçek Akış (Referans Standart)

```mermaid
flowchart TD
    A["1. İnteraktif 3D Kule Cephesi<br/>- Bina üzerinden doğrudan kat hover/tıklama<br/>- Seçilen kata göre kameranın dikey/açısal odaklanması"] --> B["2. 3D Kuşbakışı Kat Planı (Floor Plate)<br/>- Kuleye izometrik / kuşbakışı yaklaşım<br/>- Katın 3D bölüntüsü (Daire 1401, 1402, Teras, Çekirdek)<br/>- Daire tipleri, m² ve cephe yönleri"]
    B --> C["3. Daire / Mekan Seçimi<br/>- Kuşbakışı planda Daire 1401'e odaklanma<br/>- Salon, Yatak Odası, Teras sınırları"]
    C --> D["4. İç Mekan Sinematik Girişi & Sanal Gezinti<br/>- Seçilen odanın içine süzülüş<br/>- Fotogerçekçi 360/İç mekan & Stil değiştirici"]
```

---

## 4. İcraat ve Düzeltme Planı

1. **Bina Üzerinden Doğrudan Seçim:** Kule üzerine interaktif katman eklenerek doğrudan binanın katlarına tıklanabilmesi (`hover` ile kat vurgusu, `click` ile o kata kilitlenme).
2. **Kuşbakışı 3D Kat Kesiti (3D Isometric Floor Plan):** Kule ile salon arasına, Three.js ile oluşturulacak gerçekçi 3D kuşbakışı kat modeli / izometrik kat planı katmanının entegre edilmesi.
3. **Kamera & Perspektif Hareketi:** Kat değişiminde kule görüntüsünün donuk kalmayıp seçilen katın perspektifine göre hareket hissi vermesi.
