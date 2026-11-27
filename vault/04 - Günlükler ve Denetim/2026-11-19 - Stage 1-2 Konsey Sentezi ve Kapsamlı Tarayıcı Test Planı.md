# 🛡️ Stage 1-2: Konsey Sentezi ve Kapsamlı Tarayıcı Test Planı

**Tarih:** 2026-11-19  
**Aşama:** Stage 1 (Deliberation Sentezi) & Stage 2 (Milestone & Gate Specification)  
**Rol:** `council-planner` (Stratejik Mimar & Planlamacı)  
**Bağlam:** Kapsamlı Tarayıcı Testi, Çapraz Cihaz Doğrulama & Adversarial Güvenlik  

---

## 1. Konsey Müzakere Özeti (Scout & Critic Sentezi)

### 1.1 `council-scout` Bulguları (Gereksinimler & Test Matrisi)
- **Çapraz Cihaz Matrisi:**
  1. Masaüstü Standart: `1920x1080` (Chromium) - Tam genişlik, çift kolonlu lüks cam kart.
  2. Tablet Hibrit: `768x1024` (iPad Air / WebKit) - Dikey yerleşim, dokunmatik slider.
  3. Mobil Lüks: `390x844` (iPhone 14 / Mobile Safari) - Tek parmak ergonomisi, dikey kaydırma, yüzen kat rozeti.
- **Kritik İşlevsel Akışlar:**
  1. Kule Kat Seçimi & 2700K Işık Maskesi (Kat 4 .. 32).
  2. Sinematik Camdan Süzülme (850ms Cubic-Bezier Zoom).
  3. Salon Sahnesi & Stil Değiştirici (Modern Lüks ⇄ Japandi 300ms Cross-Fade).
  4. Uzamsal Hotspotlar (Bedroom, Kitchen, Bathroom koordinat kilitleri ve tap etkileşimi).
  5. Çoklu Para Birimi & Alan Birimi Dönüşümü (`AED / USD / TRY` ve `m² / sq ft`).
  6. Kuleye Geri Dönüş ve Durum Korunumu.

### 1.2 `council-critic` Kırmızı Takım Tehdit Analizi (Ölümcül Riskler)
1. **Aspect-Ratio & Mask Drift (Geometrik Kayma):** Responsive en-boy oranı değişimlerinde (özellikle 9:16 mobilde ve 3:4 tablette), pencere ışık maskesinin kule gövdesinden sağdaki negatif alana taşması riski.
2. **Interrupted Zoom (Yarıda Kesilen Animasyon & Desenkronizasyon):** 850ms zoom-through-glass animasyonunun 300. milisaniyesinde kullanıcının hızlıca "Back" butonuna veya ardışık "ENTER" butonuna spam yapması durumunda state makinesinin asılı kalması veya siyah ekran oluşması riski.
3. **Rapid Style Spam (Hızlı Stil Değiştirme Taarruzu):** `[ Modern Lüks ]` ve `[ Japandi ]` butonlarına 50ms aralıklarla 20 kez tıklandığında CSS/DOM yarış durumu (race condition), yarım kalan cross-fade veya WebGL doku sızıntısı riski.
4. **False Positive & Zero-Luminance (Sahte Başarı & Boş Ekran):** Elementlerin DOM'da `visible` olması ancak canvas veya görselin 404 vermesi ya da siyah piksel üretmesi (Luminance = 0) riski.
5. **Mobile Touch & Scroll Deadlock:** Mobilde dikey slider sürüklenirken sayfa scroll'unun kilitlenmesi veya jest çakışması.

---

## 2. Pazarlıksız Kabul Kapıları (Gate Test Specification)

Bu kabul kriterleri **kesin ve tavizsizdir**. Herhangi bir kriterin başarısız olması durumunda sürüm Stage 4'ten Stage 3'e derhal geri döner.

| Kapı No | Test Alanı | Metrik / Tolerans | Doğrulama Yöntemi |
| :--- | :--- | :--- | :--- |
| **GATE-T1** | **Asimetrik Pencere Maskesi (Multi-Viewport)** | $\Delta x \le 1.5\text{px}$, $\Delta y \le 1.5\text{px}$, Taşma = %0 | Masaüstü (1920x1080), Tablet (768x1024), Mobil (390x844) çözünürlüklerinde `#tower-lighting-mask` koordinatlarının kule gövdesi sınırları içinde kaldığının piksel doğrulaması. |
| **GATE-T2** | **Camdan Süzülme Akıcılığı & FOUC Koruması** | FPS $\ge 58$, FOUC = 0 kare, Siyah piksel = %0 | 850ms animasyon boyunca her 50ms'de canvas piksellerinin lüminesans denetimi; ortalama luminance $> 15$. |
| **GATE-T3** | **Interrupted Transition Dayanıklılığı** | 0 desenskronizasyon, 0 DOM kilitlenmesi | Zoom animasyonu sürerken (t=200ms ve t=450ms) "Back to tower" tetiklenir; sistem kararlı biçimde kule sahnesine geri dönmelidir. |
| **GATE-T4** | **Stil Değiştirici Spam Stresi (Rapid Click)** | 20 ardışık tıklama $\le 50\text{ms}$, 0 konsol hatası | Modern ⇄ Japandi butonlarına 20 ardışık mikro tıklama; son tıklanan stilin 300ms içinde ekranda %100 görünür olması ve JS Heap sızıntısı = 0 MB. |
| **GATE-T5** | **Uzamsal Hotspot Kilitlenmesi & Tıklanabilirlik** | 3/3 Pin aktif, Responsive Sapma $\le 2\text{px}$ | `Bedroom`, `Kitchen`, `Bathroom` pinlerinin tıklanabilirliği ve tooltip açılması; mobil ve masaüstünde kapı açıklığına kilitli kalması. |
| **GATE-T6** | **Konsol & Ağ Hijyeni (Zero Defect)** | `console.error = 0`, `console.warn = 0`, HTTP 4xx/5xx = 0 | Tüm test koşusu boyunca tarayıcı konsolunda ve network dinleyicisinde sıfır hata toleransı. |
| **GATE-T7** | **Görsel Kanıt & Arşivleme (Visual Proof)** | 6 Ekran Görüntüsü (Masaüstü, Tablet, Mobil) | `vault/04 - Günlükler ve Denetim/screenshots/` dizinine yüksek çözünürlüklü onaylı kanıt dosyalarının kaydedilmesi. |

---

## 3. `qa-tester` Alt Ajanı İcra ve Yürütme Protokolü

`qa-tester` ajanı aşağıdaki adımları sırasıyla, harici hiçbir varsayım yapmadan icra edecektir:

1. **Vite Sunucusunu Başlatma & Port Denetimi:**  
   `http://localhost:5173` (veya aktif yerel port) üzerinde canlı uygulamanın ayakta olduğunu teyit et.
2. **Kapsamlı Test Paketinin Hazırlanması / Genişletilmesi:**  
   `tests/e2e_comprehensive_browser.spec.ts` (veya `e2e_live_qa.mjs` revizyonu) üzerinden yukarıdaki 7 kabul kapısını içeren tam otomatik Playwright testini hazırla.
3. **Çoklu Cihaz Matrisinin Koşturulması:**
   - Senaryo A: Desktop 1920x1080 (Kat kaydırma, birim değiştirme, zoom-in, stil takası, hotspotlar, back).
   - Senaryo B: Tablet 768x1024 (Dikey dokunmatik slider, maske hizası, zoom-in, stil değişimi).
   - Senaryo C: Mobil 390x844 (Viewport taşma kontrolü, tek parmak tıklama, kule asimetrisi doğrulaması).
   - Senaryo D: Adversarial Stres (Rapid style switch spam, interrupted zoom, 100 ardışık kat fırlatması).
4. **Lüminesans ve Sıfır Siyah Kare Denetimi:**  
   Canvas piksellerinden `getImageData` veya viewport ekran görüntüsünden histogram analizi yaparak "siyah ekran / sahte pozitif" durumunu çürüt.
5. **Ekran Görüntüsü ve Rapor Teslimatı:**  
   Tüm cihazlardan onaylı PNG kanıtlarını kaydet ve Stage 4 Sign-Off raporunu Başmimar'a teslim et.
