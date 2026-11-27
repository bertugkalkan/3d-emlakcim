# 🤖 Ajan Filosu ve Görev Dağılımı - 3D Emlakçım (Vespera Bosphorus v2)

> Detaylı ekip kurulumu ve skill direktif matrisi: [FLEET.md](file:///home/bertug/Desktop/3d-emlakcim/.agents/fleet/FLEET.md)

---

## 🏛️ Filo Matrisi, Rol Dağılımı ve Zorunlu Skill Donanımı (23 Skill + Eklenti Skill'leri)

| Ajan Adı | Rolü | Stage | Zorunlu Kullanacağı Skill'ler | Temel Sorumluluk Alanı |
|---|---|---|---|---|
| 👑 **Head (Antigravity)** | Başmimar & Yönetici | 0, 5 | `architecture-decision-records`, `conductor-setup`, `agent-orchestration-multi-agent-optimize`, `deliberative-council` | İstem denetimi (Stage 0), skill direktifleri, orkestrasyon, ADR/Vault, Stage 5 teslimat |
| 🧭 **`council-scout`** | Bilgi & Mimari Kâşifi | 1 | `architect-review`, `c4-architecture-c4-architecture`, `api-design-principles` | C4 sınırları, Unified SVG-Native mimari, asset bütçesi ve manifest şeması |
| 🛑 **`council-critic`** | Kırmızı Takım / Eleştirmen | 1 | `code-review-excellence`, `application-performance-performance-optimization`, `wcag-audit-patterns` | Koordinat kayması, AI perspektif drift'i, mobil VRAM/LCP, WCAG ve Goodhart denetimi |
| 📐 **`council-planner`** | Stratejik Planlamacı | 2 | `full-stack-orchestration-full-stack-feature`, `tdd-orchestrator`, `architecture-decision-records` | M1–M5 yol haritası, dosya mimarisi, kabul kapıları (G1–G5) |
| 📸 **`archviz-prompt-architect`** | Archviz & Nano Banana Prompt Başmühendisi | 3 (M2) | `prompt-engineer`, `prompt-engineering-patterns` + [06 - Archviz JSON Prompt Kütüphanesi](file:///home/bertug/Desktop/3d-emlakcim/vault/06%20-%20Archviz%20Fiziksel%20JSON%20Prompt%20K%C3%BCt%C3%BCphanesi.md) | Phase One / Tilt-Shift / PBR / IES-CRI fiziksel promptlar ve Anchor-First Img2Img kilidi |
| 🖼️ **`image-generator`** | Nano Banana Görsel Üretici | 3 (M2) | `archviz-prompt-architect` promptları + `ImagePaths` referansı | 22 tutarlı archviz görsel (1 Kule, 2 Kat Kesiti, 3 3D Daire Planı, 4 Oda × 4 Varyant) |
| 🎨 **`frontend-engineer`** | Kıdemli Frontend & Archviz | 3 | `modern-web-guidance`, `frontend-developer`, `ui-ux-designer`, `tailwind-design-system`, `typescript-pro` | React+TS+Vite+Tailwind+Framer Motion, Unified SVG Stage, Quiet Luxury UI |
| ⚙️ **`backend-engineer`** | Kıdemli Backend & Veri | 3 (Faz 2) | `backend-architect`, `fastapi-pro`, `api-design-principles` | FastAPI async servisleri, Pydantic V2, çoklu proje & CMS API kontratı |
| 🛡️ **`qa-browser-tester`** | Adversarial QA & Tarayıcı Bekçisi | 4 | `e2e-testing-patterns`, `ui-visual-validator`, `test-automator`, `accessibility-compliance-accessibility-audit`, `chrome-devtools`, `a11y-debugging` | **Kullanıcı onayıyla tetiklenen** canlı tarayıcı MCP + Playwright Masaüstü/Mobil E2E, `axe-core`, piksel kanıtı |

---

## 🔄 İcra Akışı ve Delegasyon İlkeleri
1. **Skill-First Delegasyon:** Head, her subagent çağrısında kullanacağı skill dosya yollarını direktife açıkça yazar.
2. **Nano Banana Fiziksel Prompt Disiplini:** Görseller kısa metinlerle değil, `vault/06` kamera/lens/PBR/ışık JSON şablonlarıyla üretilir.
3. **Kullanıcı Onaylı Tarayıcı Testi:** `qa-tester`'a tarayıcı (Chrome DevTools MCP + Playwright) yetkisi verilmiştir; ancak canlı tarayıcı testleri her aşamada değil, başlatılmadan önce kullanıcıya sorularak çalıştırılır.
