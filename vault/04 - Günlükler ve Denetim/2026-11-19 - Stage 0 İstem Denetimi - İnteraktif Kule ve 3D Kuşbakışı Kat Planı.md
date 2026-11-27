# 📋 Stage 0: İstem Denetimi - İnteraktif Kule Tıklaması ve 3D Kuşbakışı Kat Planı

**Tarih:** 2026-11-19  
**Aşama:** Stage 0 - Prompt Audit & Socratic Alignment  
**Yönetici:** Antigravity (Head / Başmimar)  
**Hedef:** Referans Mimari Standart (İnteraktif Kule ➔ 3D Kuşbakışı Kat Planı ➔ İç Mekan Turu)  

---

## 1. Kullanıcı Direktifi ve Makro Kapsam Analizi

> **Kullanıcı Direktifi:**  
> *"videodakiyle alakası yok bina üzerinden seçim yapamıyorum 10 kat değiştirince solda sadece 1 kat değişmiş gibi gözüküyor videoda normalde katseçiminden sonra 3d oda planın açılması gerekiyor binaya kuşbakışı bakarak bunlar yok yani yarım yamalak şuan her şey bu yüzden şu ana kadar ne yaptığımızı ve bunu neden tespit edemediğini head olarak bulmanı istiyorum ... tamam bu durumdan ders çıkartıp kurallarına denetimle alakalı notlar ekle devamında ise harnessı yönet ve başla"*

### 1.1 Temel Gereksinimler
1. **Bina Üzerinden Doğrudan Kat Seçimi (Interactive Tower Building):**  
   - Kule artık pasif bir resim olmayacak. Kullanıcı fareyi kule üzerindeki katların üzerine getirdiğinde (hover) kat aydınlanacak, tıkladığında (click) doğrudan o kat seçilecek.
   - Dokunmatik mobilde de katlar parmakla doğrudan bina üzerinden seçilebilecek.
2. **3D Kuşbakışı Kat Kesiti / İzometrik Kat Planı (Isometric 3D Floor Plate):**  
   - Kule ile iç mekan arasındaki eksik köprü kurulacak.
   - Kulede kat seçildiğinde veya "VIEW FLOOR PLATE" tıklandığında; kamera kuleden **3D Kuşbakışı / İzometrik Kat Kesiti** sahnesine geçecek.
   - Bu sahnede seçilen katın 3D mimari planı (duvarlar, odalar, teras, daire bölümleri: Daire A - Penthouse Salonu, Daire B vb.) sergilenecek.
3. **Plandan İç Mekana Geçiş:**  
   - Kuşbakışı plandaki bir odaya (`[ Living Room • ]` veya `[ Master Suite • ]`) tıklandığında, oradan fotogerçekçi iç mekan sanal turuna süzülünecek.

---

## 2. Aşamalı Harness Yol Haritası

```mermaid
flowchart TD
    S0["Stage 0: Prompt Audit (Head)<br/>[TAMAMLANDI - Vault Kayıt]"] --> S1["Stage 1: Council Scout & Critic<br/>(council-scout + council-critic)"]
    S1 --> S2["Stage 2: Milestone & Gate Specification<br/>(council-planner & ADR 009)"]
    S2 --> S3["Stage 3: Specialist Implementation<br/>(frontend-engineer)"]
    S3 --> S4["Stage 4: Adversarial QA Gate<br/>(qa-tester)"]
    S4 --> S5["Stage 5: Head Synthesis & Delivery<br/>(Head)"]
```
