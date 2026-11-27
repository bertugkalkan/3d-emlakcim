# 🏛️ 3D Emlakçım — Kalifiye Ajan Filosu ve Skill Envanteri (FLEET)

- **Son Güncelleme:** 2026-11-22
- **Skill Kaynağı:** `https://github.com/rmyndharis/antigravity-skills` (23 Skill `.agents/skills/` altına kuruldu) + Yerleşik Eklenti Skill'leri (`modern-web-guidance`, `chrome-devtools`, `a11y-debugging`, `deliberative-council`)
- **Protokol:** `AGENTS.md` — 6 Aşamalı Otonom Harness (`Stage 0 -> Stage 5`)

---

## 👥 Ajan Filosu & Zorunlu Skill Direktif Matrisi

Her subagent'a görev verilirken (delegasyon isteminde) aşağıda eşleştirilen skill dosyalarının **tam yolları** doğrudan verilir ve ajan işe başlamadan önce bunları okuyup uygulamakla yükümlüdür:

| Ajan | Rol & Stage | Zorunlu Kullanacağı Skill'ler |
|---|---|---|
| **Head (Antigravity)** | Başmimar & Orkestratör (Stage 0, 5) | `.agents/skills/architecture-decision-records/SKILL.md`, `.agents/skills/conductor-setup/SKILL.md`, `.agents/skills/agent-orchestration-multi-agent-optimize/SKILL.md`, `deliberative-council` |
| **`council-scout`** | Mimari & Teknik Kâşif (Stage 1) | `.agents/skills/architect-review/SKILL.md`, `.agents/skills/c4-architecture-c4-architecture/SKILL.md`, `.agents/skills/api-design-principles/SKILL.md` |
| **`council-critic`** | Kırmızı Takım / Eleştirmen (Stage 1) | `.agents/skills/code-review-excellence/SKILL.md`, `.agents/skills/application-performance-performance-optimization/SKILL.md`, `.agents/skills/wcag-audit-patterns/SKILL.md` |
| **`council-planner`** | Stratejik Planlamacı (Stage 2) | `.agents/skills/full-stack-orchestration-full-stack-feature/SKILL.md`, `.agents/skills/tdd-orchestrator/SKILL.md`, `.agents/skills/architecture-decision-records/SKILL.md` |
| **`archviz-prompt-architect`** | Archviz & Nano Banana Fiziksel Prompt Başmühendisi (Stage 3 / M2) | `.agents/skills/prompt-engineer/SKILL.md`, `.agents/skills/prompt-engineering-patterns/SKILL.md` + `vault/06 - Archviz Fiziksel JSON Prompt Kütüphanesi.md` |
| **`image-generator`** | Nano Banana Görsel Üretim Motoru (Stage 3 / M2) | `archviz-prompt-architect` tarafından üretilen Phase One / PBR / IES-CRI fiziksel JSON/derlenmiş promptları + Anchor-First `ImagePaths` referans kilidi |
| **`frontend-engineer`** | Kıdemli Frontend & Archviz Mühendisi (Stage 3 / M1,M3,M4) | `modern-web-guidance` (ZORUNLU ÖN KONTROL), `.agents/skills/frontend-developer/SKILL.md`, `.agents/skills/ui-ux-designer/SKILL.md`, `.agents/skills/tailwind-design-system/SKILL.md`, `.agents/skills/typescript-pro/SKILL.md` |
| **`backend-engineer`** | Kıdemli Backend & Veri Mimarı (Faz 2) | `.agents/skills/backend-architect/SKILL.md`, `.agents/skills/fastapi-pro/SKILL.md`, `.agents/skills/api-design-principles/SKILL.md` |
| **`qa-browser-tester`** | Bağımsız Adversarial QA & Canlı Tarayıcı Bekçisi (Stage 4 / M5) | `.agents/skills/e2e-testing-patterns/SKILL.md`, `.agents/skills/ui-visual-validator/SKILL.md`, `.agents/skills/test-automator/SKILL.md`, `.agents/skills/accessibility-compliance-accessibility-audit/SKILL.md`, `chrome-devtools`, `a11y-debugging` (**EnableMCPTools: true** — tarayıcı testi yalnızca kullanıcı onayıyla tetiklenir) |

---

## 🔒 Delegasyon & Test Kapısı Kuralları
1. **Skill-First Directive:** Head, bir subagent'ı `invoke_subagent` ile başlatırken kullanacağı skill yollarını promptta açıkça bildirir ve çıktıdaki uyumu denetler.
2. **Kullanıcı Kontrollü Tarayıcı QA:** Canlı tarayıcı (`chrome-devtools` MCP + Playwright E2E) testi her ara aşamada koşturulmaz; öncesinde kullanıcıya sorulup onay alınır (ör. M3–M4 tamamlandığında veya Gate G5'te).
3. **Nano Banana Fiziksel Prompt Kalitesi:** Görsellerde asla kısa/klişe AI promptu kullanılmaz; `vault/06` optik/PBR/fotometrik standartları ve Anchor-First Img2Img kilit protokolü uygulanır.
