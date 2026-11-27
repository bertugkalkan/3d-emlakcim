# 🧠 Kullanıcı Direktifleri & Kurumsal Hafıza (Living Context) - 3D Emlakçım

> Bu dosya, kullanıcımızla geçmiş sohbetlerimizden ve ortak çalışma tarihimizden damıtılmış, projenin asla unutmaması gereken **temel prensipler ve çalışma DNA'sıdır**.  
> Detaylı tarihsel gelişim, krizler ve dönüm noktaları için: [2026-11-18 - Kurumsal Hafıza ve Harness Doğuş Kronolojisi.md](file:///home/bertug/Desktop/3d-emlakcim/vault/04%20-%20G%C3%BCnl%C3%BCkler%20ve%20Denetim/2026-11-18%20-%20Kurumsal%20Haf%C4%B1za%20ve%20Harness%20Do%C4%9Fu%C5%9F%20Kronolojisi.md)

---

## 💎 Temel Kullanıcı Prensipleri ve Hassasiyetleri

### 1. Sıfır "AI-Vibe" Politikası (Editorial Realism)
- Tasarımda çiğ neon gradyanlar, abartılı parıltılar (✨), mor yapay zeka klişeleri veya kontrolsüz emoji enflasyonu **kesinlikle yasaktır**.
- Proje; Apple ürünleri, OGM Materyal veya mimari editoryal dergiler gibi **şık, rafine, fiziksel malzeme hissiyatı veren ve kurumsal** bir kullanıcı deneyimine sahip olmalıdır.

### 2. Stage 0: İstem Denetimi ve Sokratik Netleştirme
- Kullanıcıdan gelen istemler körlemesine alt ajanlara fırlatılamaz veya doğrudan koda dökülemez.
- Head daima önce talebi denetler: Kapsam açık mı? UI/UX veya mimari yol ayrımları var mı?
- Belirsizlik durumunda Head varsayımda bulunmaz; `ask_question` veya yapılandırılmış sorularla kullanıcıyı mülakata alır (`/grill-me`).

### 3. Sıfır Yalancı Pozitif (Empirical Proof & Zero False Positives)
- "Çalışıyor olmalı" veya mock testler asla kabul kriteri olamaz.
- QA testleri; gerçek WebGL canvas render'ı, tarayıcı ekran görüntüleri, Playwright E2E ve canlı HTTP 200 yanıtlarıyla ispatlanmalıdır. Konsolda 0 hata (`console.error = 0`) esastır.

### 4. İki Yönlü Yaşayan Hafıza (Obsidian Vault)
- Projenin tek gerçeklik kaynağı `vault/` klasörüdür.
- Alınan her mimari karar `02 - Mimari Karar Kayıtları (ADR).md` içine yazılır.
- Kullanıcı `vault/05 - Kullanıcı Direktifleri...` dosyasına not eklediğinde Head bunu daima birincil emir olarak kabul eder.

### 5. Head Rolü ve Kesin Delegasyon İlkesi (Hands-Off Executive Protocol)
- **Head bir işçi (worker) değildir; başmimar ve yöneticidir.** 
- Head doğrudan kod yazmaz, test scriptlerini elle düzeltmez veya bizzat iş yürütücüsü gibi davranmaz.
- Head'in tek görevi:
  1. Talebi denetlemek ve kullanıcıyla Sokratik mutabakat sağlamak (Stage 0),
  2. Konseyi (`council-scout`, `council-critic`, `council-planner`) toplayıp riskleri ve kabul kapılarını belirlemek (Stage 1 & 2),
  3. Uygulamayı uzman mühendislere (`frontend-engineer`, `backend-engineer`) delege etmek (Stage 3),
  4. Adversarial QA kapısını bağımsız `qa-tester` ajanına denetletmek (Stage 4),
  5. Bulguları sentezleyip kullanıcıya yüksek sinyalli teslimat raporu sunmak (Stage 5).
- Doğrudan el değdirerek işlem yapmak harness'ın kesin ihlalidir; asla tekrarlanmayacaktır.

### 6. Makro-Akış Bütünlüğü ve Referans Standart Denetimi (Anti-Tunnel-Vision Law)
- **Mikro-Optimizasyon Tuzağı Yasaktır:** Head asla genel kullanıcı akışı (User Journey) ve referans mimari doğrulanmadan milisaniye, renk gradyanı veya buton süslemesi gibi mikro detaylara hapsolamaz.
- **Değişmez 4 Adımlı Referans Akışı:**
  1. *İnteraktif Kule:* Bina üzerinden doğrudan kat seçimi (hover/click) ve kameranın kata odaklanması (kör/pasif 2D görseller yasaktır).
  2. *3D Kuşbakışı Kat Kesiti (Isometric Floor Plate):* Kat seçildiğinde binaya kuşbakışı/izometrik açıya geçilmesi, katın 3D bölüntüsünün (daireler, koridor, teras) sergilenmesi.
  3. *Daire/Oda Seçimi:* Kuşbakışı plandan dairenin veya odanın seçilmesi.
  4. *İç Mekan Sanal Gezintisi:* Mekanın içine süzülüş ve fotogerçekçi sanal tur.
- Bu 4 adımlı omurga eksikken kule ile salon arasında kestirme 2 adımlı atlamalar yapmak "yarım yamalak ürün" kabul edilir ve derhal engellenir.

### 7. Goodhart's Law ve Gerçek Ürün Doğrulaması (True Baseline Verification)
- Testlerin yeşil yanması (%100 pass), kurgunun doğru olduğunu kanıtlamaz.
- Testler yalnızca kodlanan varsayımları değil; **kullanıcının beklediği gerçek ürün standardını** (bina tıklanabiliyor mu? Kuşbakışı kat planı açılıyor mu? 10 kat atlayınca bina tepki veriyor mu?) denetlemelidir.
- Head, QA kapılarını onaylamadan önce *"Biz doğru şeyi mi test ediyoruz, yoksa kendi eksik kurgumuzu mu onaylıyoruz?"* sorusunu sormak ve ampirik kullanıcı gözüyle ürünü sorgulamak zorundadır.
