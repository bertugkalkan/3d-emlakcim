# ADR-010: Deterministik 4 Aşamalı Makro Navigasyon ve Mobil Katlanabilir Alt Çekmece (Bottom Sheet) Mimarisi

* **Durum:** KABUL EDİLDİ (APPROVED)
* **Tarih:** 2026-11-20
* **Yazarlar:** Deliberative Council (council-scout, council-critic, council-planner)
* **Uygulayıcı & Denetçi:** Teamwork Remediation Wave 2 & Forensic Auditor
* **İlgili Dosyalar:** `src/main.ts`, `src/engine/MacroNavigationController.ts`, `src/ui/FloorBadge.ts`, `src/styles/main.css`, `tests/gate4_macro_navigation.test.ts`, `tests/e2e_phase3_full_spine.mjs`

---

## 1. Bağlam ve Problem Tanımı

3D Emlakçım platformunun 2026-11-20 tarihli kapsamlı teşhis ve denetiminde (`vault/04 - Günlükler ve Denetim/2026-11-20 - Teamwork Kapsamlı Teşhis ve Denetim Raporu.md`), kullanıcı deneyimini ve ürün bütünlüğünü doğrudan zedeleyen iki kritik kusur grubu izole edilmiştir:

1. **DEFECT-NAV-01 (Kritik Navigasyon Durum Bozulması):**
   - Eski mimaride durum makinesi yalnızca 3 aşamadan (`TOWER`, `FLOOR_PLATE`, `INTERIOR`) oluşmaktaydı ve `src/main.ts` içindeki `enterSuiteInterior()` fonksiyonu `this.previousMacroState` değişkenini hatalı olarak ezmekteydi (`src/main.ts:387`).
   - Sonuç olarak, kullanıcı salona (`INTERIOR`) geçtiğinde üst navigasyon geri butonu (`#btn-back-nav`) *"Back to the tower"* olarak etiketlenmekte ve tıklandığında 3D Kat Kesitini tamamen atlayarak doğrudan Kuleye sıçramaktaydı.
   - Doğrudan kule üzerinden salona girildiğinde veya ardışık giriş-çıkış döngülerinde durum makinesi kirlenmekte; `Escape` tuşu ve History API senkronizasyonu kopmaktaydı.

2. **DEFECT-MOB-01 & DEFECT-MOB-02 (Mobil Ergonomi ve Ekran Kapanması):**
   - 375x812 mobil ekranlarda `.choose-floor-card` bileşeni 578.8px yüksekliğe ulaşarak ekranın **%71.3**'ünü kaplamaktaydı. Kule cephesindeki Kat 4 ile 12 arasındaki tüm konut katları fiziksel olarak kapanmakta ve dokunulamaz hale gelmekteydi.
   - Mobil başlık çubuğunda flexbox taşması nedeniyle ana ticari dönüşüm butonu (`#btn-register-interest`), 375px genişliğindeki ekranda `x = 607.1px` koordinatına itilerek ekran dışına taşmakta (`overflow: hidden`) ve tıklanamaz hale gelmekteydi.
   - Kule ve kat rozetlerindeki dokunma alanları WCAG 2.5.5 ve Apple HIG tarafından şart koşulan minimum 44x44px sınırının altında kalmaktaydı.

---

## 2. Alınan Kararlar

### A. Deterministik 4 Aşamalı Makro Navigasyon Omurgası
1. **Durum Makinesi Genişletmesi (`MacroNavigationController.ts`):**
   - `MacroState` tipi 4 doğrusal ve çift yönlü faza kavuşturulmuştur:
     $$\text{TOWER} \rightleftharpoons \text{FLOOR\_PLATE} \rightleftharpoons \text{UNIT\_SELECT} \rightleftharpoons \text{INTERIOR}$$
2. **Çift Yönlü Deterministik Geri Dönüş Garantisi (`src/main.ts`):**
   - `enterSuiteInterior()` fonksiyonunda doğrudan kule veya kat kesiti girişlerini ayırt etmek için önceki durum strictly izole edilmiştir:
     ```typescript
     if (this.currentMacroState !== 'INTERIOR') {
       this.previousMacroState = this.currentMacroState;
     }
     this.currentMacroState = 'INTERIOR';
     ```
   - `handleBackNavigation()` fonksiyonu `previousMacroState` durumuna göre %100 simetrik dallanmaya bağlanmıştır:
     ```typescript
     if (this.currentMacroState === 'INTERIOR') {
       if (this.previousMacroState === 'FLOOR_PLATE' || this.previousMacroState === 'UNIT_SELECT') {
         this.macroNavController.transitionTo('FLOOR_PLATE', this.currentFloor, true);
       } else {
         this.macroNavController.transitionTo('TOWER', this.currentFloor, true);
       }
     }
     ```
   - Üst buton metni (`navBackLabel`) ile gerçek durum geçişi matematiksel olarak eşitlenmiştir: Etikette *"Back to Floor Plate"* yazıyorsa daima `FLOOR_PLATE`'e; *"Back to the tower"* yazıyorsa daima `TOWER`'a dönülür.
3. **Büyük/Küçük Harf ve Yazım Duyarsız URL Çözümleme (`parseInitialUrl`):**
   - `window.location.search` üzerinden gelen derin bağlantılar (`?view=INTERIOR`, `?view=FLOOR_PLATE`, `?view=floor-plate`, `?view=unit_select`) küçük harfe normalize edilerek (`.toLowerCase()`) snake_case ve kebab-case varyasyonlarının tamamını destekleyecek şekilde sağlamlaştırılmıştır.
4. **Global `Escape` Tuşu Eşitlemesi:**
   - Klavye `Escape` olayı, aktif duruma göre sırasıyla `UNIT_SELECT ➔ FLOOR_PLATE ➔ TOWER` veya `INTERIOR ➔ FLOOR_PLATE / TOWER` hiyerarşisini tetikler.

### B. Mobil Katlanabilir Alt Çekmece (Collapsible Bottom Sheet) Mimarisi
1. **İki Kademeli Çekmece Düzeni (`src/styles/main.css` & `src/ui/FloorBadge.ts`):**
   - Mobilde sabit kart kaldırılmış; yerine `.choose-floor-panel` iki durumlu alt çekmeceye dönüştürülmüştür:
     - **Peek (Kapalı) Durumu (`.sheet-collapsed`):** Yalnızca ~48px yüksekliğinde şık, yarı saydam füme cam (`rgba(10, 16, 26, 0.85)`) tutamaç (`#bottom-sheet-handle`) görünür. Kule cephesine **%90'ın üzerinde dokunma açıklığı** kazandırılmış, Kat 4–26 aralığındaki kule blokajı tamamen sıfırlanmıştır (0 occlusion).
     - **Genişletilmiş Durum (`.sheet-expanded`):** Tutamaç tıklandığında çekmece yumuşak bir yay animasyonu (`cubic-bezier(0.16, 1, 0.3, 1)`) ile ~78vh yüksekliğe açılarak kat kaydırıcısını, daire koleksiyon rozetlerini ve eylem butonlarını sunar.
2. **Kapsayıcı Duyarlı Başlık (Responsive Header):**
   - Mobil ekranlarda başlık flexbox yerleşimi `flex-wrap: wrap` veya oransal genişlik sınırlamalarıyla düzenlenmiş; `#btn-register-interest` butonu $x + \text{width} \le 375\text{px}$ koordinat aralığına hapsedilerek ekran dışına taşması engellenmiştir.
3. **Apple HIG & WCAG 2.5.5 Uyumlu 44x44px Dokunma Hedefleri:**
   - `#bottom-sheet-handle`, `#btn-enter-glass`, `#btn-explore-floor-plate`, `#btn-back-nav` ve `#btn-register-interest` kontrollerinin tümü minimum `44px` yükseklik ve genişlik dokunma alanına kilitlenmiştir.

---

## 3. Sonuçlar ve Doğrulama

1. **Kazanımlar:**
   - DEFECT-NAV-01 kalıcı olarak giderilmiştir; kullanıcılar salondan kat planına ve oradan kuleye kusursuz, kayıpsız dönebilmektedir.
   - Mobil kullanıcılar bina cephesindeki tüm katlara engelsiz dokunabilmekte; çekmece ergonomisiyle kat seçimini rahatça yapabilmektedir.
   - Derin bağlantı (`?view=...`) desteğiyle pazarlama kampanyaları ve doğrudan daire paylaşımları güvenilir hale gelmiştir.
2. **Doğrulama Kanıtları:**
   - `npm test`: 44/44 birim testi %100 yeşil.
   - `node tests/e2e_phase3_full_spine.mjs`: Masaüstü ve mobil 375x812 akışında 0 hata, 0 konsol uyarısı, 0 kırık varlık ile tam başarı.
   - Bağımsız `teamwork_challenger_iter2_1` tarafından 5 ardışık giriş-çıkış döngüsünde test edilmiş ve onaylanmıştır.

---

## 4. Referanslar
- `AGENTS.md` - Kural 5 (Makro-Akış Bütünlüğü) & Kural 6 (Goodhart's Law)
- `vault/04 - Günlükler ve Denetim/2026-11-20 - Teamwork Kapsamlı Teşhis ve Denetim Raporu.md` (DEF-01, DEF-08, DEF-10)
- `vault/02 - Mimari Karar Kayıtları (ADR).md` (ADR 007, ADR 009)
