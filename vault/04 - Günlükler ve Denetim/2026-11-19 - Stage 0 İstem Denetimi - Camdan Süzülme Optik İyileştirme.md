# 📋 Stage 0: İstem Denetimi - Camdan Süzülme Optik Bozulma Analizi

**Tarih:** 2026-11-19  
**Aşama:** Stage 0 - Prompt Audit & Socratic Alignment  
**Yönetici:** Antigravity (Head / Başmimar)  
**Kullanıcı Geri Bildirimi:**  
> *"şimid şöyle bir durum var görselden ilk başta tıklanarak yapılan geçiş iiy gözükmüyor sanki resme zoom atıyormuş gibi oluyor ancak resim büyüüdkçe kalite düşüyor"*

---

## 1. Problemin Kök Neden Analizi (Root Cause Analysis)

1. **2D Rastgele Ölçekleme Hatası (`scale(4.2)`):**  
   `GlassZoomTransition.ts` içinde seçili kata yaklaşmak için tüm viewport'a `%420` (`scale(4.2)`) CSS donanım ölçeklemesi uygulanmaktadır.
2. **Pikselleşme ve Çözünürlük Çöküşü:**  
   Dış cephe görseli ne kadar kaliteli olursa olsun, 2D bir raster imajı tek noktadan 4.2 kat büyütmek pikselleri 4 kat irileştirir; mimari çizgiler bulanıklaşır ve kullanıcının belirttiği gibi "ucuz bir dijital fotoğraf büyütme / kırpma" hissi yaratır. Bu durum projenin temel ilkesi olan "Sessiz Lüks & Sıfır AI-Vibe" kuralına doğrudan aykırıdır.
3. **Gerçek Mimari Kameraların Farkı:**  
   Gerçek bir sinematik drone veya vinç kamerası pencereye yaklaşırken 2D görüntüyü büyütmez; perspektif derinliği (parallax) değişir, camın yansıma açısı kayar ve camdan geçerken optik bir parlama (specular glare) ile iç mekan ışığı kamerayı karşılar.

---

## 2. Çözüm Alternatifleri ve Mimari Yol Haritası

| Çözüm Yaklaşımı | Çalışma Prensibi | Artıları | Eksileri |
| :--- | :--- | :--- | :--- |
| **A. Optik Parlama & Sinematik İvme (Glass Penetration with Specular Flare & Motion Blur)** | Ölçekleme agresif 4.2x'ten rafine **1.35x - 1.5x** seviyesine çekilir. Yaklaşma anında pencerede 2700K mimari yansıma, radyal lens parlaması ve hafif hareket bulanıklığı oluşur; bu optik perde pikselleşmeyi maskeleyerek salona pürüzsüz bağlanır. | Ekstra görsel yükü getirmez; lüks editoryal/Apple hissi verir; 60 FPS garantilidir. | İki imaj arasında 3D derinlik simülasyonu hassas eğri (`cubic-bezier`) ayarı gerektirir. |
| **B. 2 Aşamalı LOD (Level of Detail) Ara Görsel** | Kule ile salon arasına Kat 14 penceresinin yakından çekilmiş bir ara karesi (Balkon / Pencere önü) eklenir. | Kesintisiz gerçek mekan adımları. | Ekstra görsel yükü (network payload) ve yeni bir görsel üretim ihtiyacı doğurur. |
| **C. Editoryal Odak Değişimi & Şampanya Işık Geçişi (Focus Pull)** | Kule çok hafif ivmelenir (1.2x), penceredeki 2700K ışık havuzu genişleyerek ekranı sıcak bir şampanya parıltısıyla doldurur ve salon netleşerek ortaya çıkar. | Sıfır pikselleşme, son derece zarif ve dergi kapağı kalitesinde. | "Camdan içeri uçma" aksiyonu yerini daha çok editoryal bir geçişe bırakır. |

---

## 3. Sokratik Hizalanma Hedefi
Kullanıcının tercihine göre Konseyi (`council-scout` + `council-critic`) toplayıp Aşama A (Optik Parlama & Sinematik İvme) veya alternatif bir yön üzerinde mutabık kalmak.
