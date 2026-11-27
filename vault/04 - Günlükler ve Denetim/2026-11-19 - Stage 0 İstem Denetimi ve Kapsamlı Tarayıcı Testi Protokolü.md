# 📋 Stage 0: İstem Denetimi ve Sokratik Hizalanma Raporu

**Tarih:** 2026-11-19  
**Aşama:** Stage 0 - Prompt Audit & Socratic Alignment  
**Yönetici:** Antigravity (Head / Başmimar)  
**Hedef:** Kapsamlı Tarayıcı Testi & Harness Protokolü Restorasyonu  

---

## 1. Kullanıcı İstemi Analizi (Prompt Audit)

> **Kullanıcı Talebi:**  
> *"gerekli ekipleri toplayıp kapsamlı bir tarayıcı testi yap aryıca harnessı iyi uygulayamıyoruz ilk önce promptumu analiz etmen sonra councill sonra ... gibi gidilmesi gerekiiyordu normalde bunlar vaultta vesayre olmalı buna göre ilerlemeni istiyorum"*

### 1.1 Temel Çıkarımlar ve Kapsam Tanımı
1. **Harness İhlalinin Tespiti ve Restorasyonu:**  
   - Süreç doğrudan test çalıştırma veya kod düzenlemeye kaymış, `AGENTS.md` ve `vault/05` içinde tanımlı 6 aşamalı protokol (Stage 0 -> Stage 1 Deliberation -> Stage 2 Gate & ADR -> Stage 3/4 Delegation -> Stage 5 Synthesis) yeterince görünür ve disiplinli işletilmemiştir.
   - Bu süreç artık **Obsidian Vault** içinde aşama aşama arşivlenecek, her aşama somut belgelerle kayıt altına alınacaktır.
2. **Kapsamlı Tarayıcı Testi Hedefi:**
   - Kule dış cephesi (Level 4..32 kaydırma, 2700K pencere maskesi, birim/para birimi dönüşümleri).
   - Camdan Süzülme (Zoom-Through-Glass 850ms geçişi).
   - Salon Sahnesi Hub'ı (Modern Lüks ⇄ Japandi 300ms Cross-Fade).
   - Uzamsal Hotspotlar (Bedroom, Kitchen, Bathroom koordinat kilitleri).
   - Çoklu Viewport Matrisi: Masaüstü (1920x1080), Tablet (iPad 768x1024) ve Mobil (iPhone 14 / 390x844).
   - Stres ve Dayanıklılık: Hızlı kat kaydırma (scrubbing), hızlı stil değiştirme tıklamaları, hızlı kuleye dönüş/içeri giriş takasları, 0 console error, 0 kırık görsel, 0 yatay taşma (scroll overflow).

---

## 2. Alt Ajan Operasyon Planı (Harness Dağılımı)

```mermaid
flowchart TD
    S0["Stage 0: Prompt Audit (Head)<br/>[TAMAMLANDI - Vault Kayıt]"] --> S1["Stage 1: Council Scout & Critic<br/>(council-scout + council-critic)"]
    S1 --> S2["Stage 2: Milestone & Gate Specification<br/>(council-planner)"]
    S2 --> S3["Stage 3/4: Specialist Execution & Adversarial QA<br/>(qa-tester)"]
    S3 --> S5["Stage 5: Head Synthesis & Delivery<br/>(Head)"]
```

- **Stage 1 (Konsey):**
  - `council-scout`: Tarayıcı test matrisi, Playwright ortamı, WebGL/Canvas performans metrikleri ve viewport gereksinimlerini haritalandırır.
  - `council-critic`: Tarayıcı testlerindeki kör noktaları, sahte pozitif risklerini, animasyon zamanlama açıklarını, bellek/VRAM şişmelerini ve mobil dokunmatik sınırlarını sorgular.
- **Stage 2 (Mimar & Planlamacı):**
  - `council-planner`: Test senaryolarını, ölçülebilir kabul kriterlerini (Gate Test Standardı) ve Vault ADR/Görev kaydını formüle eder.
- **Stage 3 & 4 (Adversarial QA Uzmanı):**
  - `qa-tester`: Test paketini genişletir, sunucuyu yönetir, Playwright üzerinden canlı masaüstü, tablet ve mobil testlerini koşturur; ekran görüntülerini ve logları toplar.
- **Stage 5 (Head / Başmimar):**
  - Kanıtları inceler, konsol ve ağ analizini denetler, kullanıcıya üst düzey yönetici raporunu teslim eder.

