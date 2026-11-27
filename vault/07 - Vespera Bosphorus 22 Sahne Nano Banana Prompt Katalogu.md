# 07 - Vespera Bosphorus: 22 Sahne Nano Banana Fiziksel & Optik Prompt Kataloğu

**Doküman Versiyonu:** 1.0.0  
**Tarih:** 2026-11-22  
**Hazırlayan Ajan:** `archviz-prompt-architect`  
**Hedef Görsel Motoru:** Nano Banana (`generate_image` / `image-generator` boru hattı)  
**Hedef Çıktı:** 22 Master Görsel (`16:9`) ➔ 44 WebP Asset (`1920w` + `960w`)  
**Bağlı Referanslar:**  
- [06 - Archviz Fiziksel JSON Prompt Kütüphanesi.md](file:///home/bertug/Desktop/3d-emlakcim/vault/06%20-%20Archviz%20Fiziksel%20JSON%20Prompt%20K%C3%BCt%C3%BCphanesi.md)  
- [vespera_v2_master_plan.md](file:///home/bertug/.gemini/antigravity/brain/2ea777e0-f7d0-431c-b2d1-9897a7f0b65b/vespera_v2_master_plan.md)  
- `.agents/skills/prompt-engineer/SKILL.md`  
- `.agents/skills/prompt-engineering-patterns/SKILL.md`

---

## 1. Uygulanan Skill Metodolojisi & Prompt Mimarisi

Bu katalog, yalnızca betimleyici cümleler değil; doğrudan üretime (`image-generator`) kopyalanabilir, deterministik ve kendi kendini doğrulayan bir mühendislik spesifikasyonu olarak tasarlanmıştır:

1. **`prompt-engineer` Disiplini (Tam Metin + Parametre + Doğrulama Zorunluluğu):**
   - Her sahne için anlatısal özet yerine **tam kopyalanabilir Compiled Prompt** ve **Negative Constraint** blokları ayrı kod bloklarında açıkça sunulur.
   - Her sahnede Nano Banana çağrı parametreleri (`ImageName`, `AspectRatio`, `ImagePaths`) ve görsel kabul kriterleri yer alır.
2. **`prompt-engineering-patterns` Disiplini (Şablon Kalıtımı & Anchor-First Zinciri):**
   - **Instruction Hierarchy:** `[Kamera & Optik Kalibrasyon] → [Mekansal Kompozisyon & Kadraj Kilidi] → [Mimari Kabuk & PBR Malzemeler] → [Fotometrik Işık & Atmosfer] → [Pozlama & Ham Çıktı Standardı]`.
   - **Anchor-First Img2Img Zinciri:** Adım 4 odalarında önce 4 adet `empty` Master Plate üretilir ve onaylanır; ardından 12 dekorasyon varyantı (`modern-luxury`, `minimalist`, `japandi`), onaylı `empty` görseli `ImagePaths` parametresiyle verilerek üretilir.
   - **Token Verimliliği:** Tekrarlayan sıfat yığınları temizlenmiş; yerlerine ölçülebilir fiziksel büyüklükler (kelvin, CRI, f-stop, shift mm, Roughness, IOR, açı derecesi) konmuştur.
3. **`06 - Archviz Fiziksel JSON Prompt Kütüphanesi` & Sıfır AI-Vibe Protokolü:**
   - **Kesin Yasaklı Kelimeler:** `photorealistic`, `8k`, `4k`, `stunning`, `masterpiece`, `cinematic`, `hyperrealistic`, `magical`, `breathtaking`, `ultra-detailed`, `HDR`, `unreal engine`, `octane render`.
   - **Optik Donanım Kilidi:** Phase One IQ4 150MP (53.4×40.0 mm BSI CMOS, 16-bit linear RAW, ACEScg/D65), Rodenstock HR Digaron-W 28mm/32mm Tilt-Shift (`+5.0mm` / `+10.0mm` rise, `0.00 deg` keystoning), `f/8.0`, `ISO 64`.
   - **Stüdyo Zemin Kilidi (`#121211`):** Sahne 2–6 (kat kesitleri ve izometrik daire planları) saf, dokusuz `#121211` mat antrasit stüdyo zemininde izole edilir; zemin gölgeleri karenin kenarlarına asla taşmaz.

---

## 2. 22 Sahnelik Üretim Matrisi & Bağımlılık Sırası

> [!IMPORTANT]
> `image-generator` üretim sırası zorunludur: Önce **Faz A (10 Bağımsız Sahne: Sahne 1–6 + 4 `empty` Master Plate)** üretilir ve görsel onaydan geçirilir. Ardından **Faz B (12 Referanslı Img2Img Sahnesi)** ilgili `empty` görselin dosya yolu `ImagePaths` içine verilerek çalıştırılır.

| # | Sahne ID / `ImageName` | Kademe | Tip | `AspectRatio` | `ImagePaths` Referansı | Kritik Mimari / SVG Kilitleri |
|---:|---|---|---|---|---|---|
| **01** | `tower-hero` | Adım 1: Kule | Text2Img | `16:9` | — | Kule kütlesi merkez **%34 safe-zone (`X: 33%..67%`)**; **8 belirgin kat bandı**; `0.00°` dikey hatlar; Boğaz civil twilight (`-4.5°`) |
| **02** | `floor-typical` | Adım 2: Kat Kesiti | Text2Img | `16:9` | — | 35° izometrik; saf `#121211` zemin; merkez çekirdek etrafında **4 net daire** (`1+1`, `2+1`, `2+1 Köşe`, `3+1`) |
| **03** | `floor-penthouse` | Adım 2: Kat Kesiti | Text2Img | `16:9` | — | 35° izometrik; saf `#121211` zemin; merkez çekirdek etrafında **2 geniş `3+1` panoramik rezidans** |
| **04** | `unit-1plus1-iso` | Adım 3: 3D Daire | Text2Img | `16:9` | — | 40° izometrik dollhouse; saf `#121211` zemin; ~1.2m duvar kesiti; **3 net bölge** (Salon + Mutfak/Yemek + Ebeveyn Yatak) |
| **05** | `unit-2plus1-iso` | Adım 3: 3D Daire | Text2Img | `16:9` | — | 40° izometrik dollhouse; saf `#121211` zemin; ~1.2m duvar kesiti; **4 net bölge** (Salon + Mutfak/Yemek + Ebeveyn + Çalışma/Misafir) |
| **06** | `unit-3plus1-iso` | Adım 3: 3D Daire | Text2Img | `16:9` | — | 40° izometrik dollhouse; saf `#121211` zemin; ~1.2m duvar kesiti; **4 net bölge** (Geniş Salon + Mutfak/Yemek + Ebeveyn Süiti + Misafir/Çalışma Süiti) |
| **07** | `living-bosphorus-empty` | Adım 4: Salon (Anchor) | Text2Img | `16:9` | — | Mobilyasız bitmiş kabuk, Schuco bronz doğrama, Boğaz alacakaranlık manzarası |
| **08** | `living-bosphorus-modern-luxury` | Adım 4: Salon | Img2Img | `16:9` | `living-bosphorus-empty` | Mimari kabuk/manzara %100 kilitli; krem bukle + Fior di Bosco + sıcak ceviz |
| **09** | `living-bosphorus-minimalist` | Adım 4: Salon | Img2Img | `16:9` | `living-bosphorus-empty` | Mimari kabuk/manzara %100 kilitli; monoblok traverten + mat keten + maksimum negatif alan |
| **10** | `living-bosphorus-japandi` | Adım 4: Salon | Img2Img | `16:9` | `living-bosphorus-empty` | Mimari kabuk/manzara %100 kilitli; alçak beyaz meşe + Akari kağıt fener + ham keten + Raku |
| **11** | `kitchen-dining-empty` | Adım 4: Mutfak (Anchor) | Text2Img | `16:9` | — | Mobilyasız/sandalyesiz bitmiş ada & mutfak kabuğu, traverten/meşe zemin, Boğaz manzarası |
| **12** | `kitchen-dining-modern-luxury` | Adım 4: Mutfak | Img2Img | `16:9` | `kitchen-dining-empty` | Mimari kabuk/manzara %100 kilitli; Fior di Bosco ada tezgah + deri/bronz bar taburesi + heykelsi masa |
| **13** | `kitchen-dining-minimalist` | Adım 4: Mutfak | Img2Img | `16:9` | `kitchen-dining-empty` | Mimari kabuk/manzara %100 kilitli; mat kireçtaşı yemek masası + yalın meşe sandalyeler + tekil armatür |
| **14** | `kitchen-dining-japandi` | Adım 4: Mutfak | Img2Img | `16:9` | `kitchen-dining-empty` | Mimari kabuk/manzara %100 kilitli; masif beyaz meşe yemek masası + hasır/kağıt ip oturum + seramik kaplar |
| **15** | `master-suite-empty` | Adım 4: Ebeveyn (Anchor) | Text2Img | `16:9` | — | Mobilyasız bitmiş süit kabuğu, köşe Schuco cam cephe, meşe parke, Boğaz alacakaranlık |
| **16** | `master-suite-modern-luxury` | Adım 4: Ebeveyn | Img2Img | `16:9` | `master-suite-empty` | Mimari kabuk/manzara %100 kilitli; füme meşe yatak başlığı + ipek/yün tekstil + 2700K alabaster aplik |
| **17** | `master-suite-minimalist` | Adım 4: Ebeveyn | Img2Img | `16:9` | `master-suite-empty` | Mimari kabuk/manzara %100 kilitli; alçak platform yatak + mat taş komodin + tekil linen perde |
| **18** | `master-suite-japandi` | Adım 4: Ebeveyn | Img2Img | `16:9` | `master-suite-empty` | Mimari kabuk/manzara %100 kilitli; masif meşe alçak karyola + shoji/koshi ahşap çıta + Akari lamba |
| **19** | `guest-study-empty` | Adım 4: Çalışma/Misafir (Anchor) | Text2Img | `16:9` | — | Mobilyasız bitmiş oda kabuğu, yan Boğaz penceresi, gömme raf nişi, meşe zemin |
| **20** | `guest-study-modern-luxury` | Adım 4: Çalışma/Misafir | Img2Img | `16:9` | `guest-study-empty` | Mimari kabuk/manzara %100 kilitli; ceviz/bronz çalışma masası + nubuk berjer + traverten sehpa |
| **21** | `guest-study-minimalist` | Adım 4: Çalışma/Misafir | Img2Img | `16:9` | `guest-study-empty` | Mimari kabuk/manzara %100 kilitli; ince mat alüminyum/meşe masa + yalın daybed + sessiz akustik |
| **22** | `guest-study-japandi` | Adım 4: Çalışma/Misafir | Img2Img | `16:9` | `guest-study-empty` | Mimari kabuk/manzara %100 kilitli; el işçiliği meşe yazı masası + tatami/keten daybed + Bizen vazo |

---

## 3. Yeniden Kullanılabilir Şablon Mimarisi (Template Patterns)

İleride farklı kat sayısına veya lokasyona sahip projelerde (örn. 5 katlı butik apartman) aynı optik ve fotometrik tutarlılığı korumak için aşağıdaki değişken interpolasyon şeması kullanılır:

```text
OPTICS_LOCK = "Phase One IQ4 150MP medium format technical camera, 53.4x40.0mm BSI CMOS sensor, Rodenstock HR Digaron-W {LENS_MM}, f/8.0, base ISO 64, {SHIFT_MM} vertical rise shift, 0.00 degree tilt, zero keystoning, absolute 90.00-degree parallel plumb vertical lines, unedited 16-bit linear RAW ACEScg D65."

STUDIO_PLATE_LOCK = "Isolated architectural cutaway resting on a completely flat, solid, textureless matte dark anthracite background hex #121211, zero background gradient, zero vignette, zero studio horizon seam, soft directional shadows strictly contained beneath the slab footprint with zero shadow bleeding to frame edges."

IMG2IMG_ANCHOR_LOCK = "PRESERVE EXACTLY the architectural shell, camera tripod angle, ceiling height, structural columns, window frames, floor perspective, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in {STYLE_SPECIFICATION}."
```

---

## 4. Kademe 1 — Sahne 1: Kule Dış Cephesi (`tower-hero`)

### Sahne 01 — `tower-hero` (Vespera Bosphorus Kulesi · Merkez %34 Safe-Zone)
- **Nano Banana Parametreleri:** `ImageName: "tower-hero"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)
- **Optik & Kadraj Özeti:** Phase One IQ4 150MP + Rodenstock 32mm f/4.0 Tilt-Shift (`+10.0mm` vertical rise, `0.00°` keystoning). Kule kütlesi **16:9 karenin tam yatay merkezindeki %34 güvenli bölgede (`X: 33%..67%`)** yükselir; böylece mobil `9:16` dikey kesimde sağ ve sol Boğaz suyu kırpılsa bile kulenin %100'ü eksiksiz kadrajda kalır.
- **Kat & Cephe Okunabilirliği:** Dış cepheden net sayılabilir **8 mimari kat segmenti** (7 tipik kat + 1 çift tavanlı penthouse tacı, altında waterfront traverten podyum), 350mm UHPC traverten balkon bantları, C34 koyu bronz alüminyum kayıtlar, Low-Iron Starphire nötr cam, gizli 2700K lineer soffit koy aydınlatması, `-4.5°` civil twilight İstanbul Boğazı.

**Compiled Prompt:**
```text
Architectural exterior photograph of Vespera Bosphorus, an 8-story contemporary luxury residential tower on the Istanbul Bosphorus waterfront at early civil twilight blue hour. Phase One IQ4 150MP medium format technical camera, 53.4x40.0mm BSI CMOS sensor, Rodenstock HR Digaron-W 32mm f/4.0 lens, f/8.0 aperture, base ISO 64, 1/8s shutter speed, +10.0mm vertical rise shift, 0.00 degree camera tilt, zero keystoning, absolute 90.00-degree parallel plumb vertical lines. Centered symmetrical 16:9 landscape composition where the entire tower mass is strictly contained within the central 34 percent horizontal safe-zone (X: 33% to 67% of frame width), flanked on both left (X: 0% to 33%) and right (X: 67% to 100%) by calm open Bosphorus strait water and serene distant skyline negative space. Eight distinct, clearly countable horizontal architectural floor levels above a low travertine waterfront plinth: seven uniform typical residential floors plus a slightly taller crowned penthouse level. Each floor defined by continuous horizontal 350mm cantilevered UHPC Roman Silver Travertine slab fascias (matte honed mineral finish, PBR roughness 0.44, subtle drip reveal) with frameless laminated Low-Iron Starphire glass balustrades (0% green iron cast, IOR 1.517). Recessed floor-to-ceiling Low-Iron Starphire structural curtain wall (72% VLT, 11% external reflectance) with 50mm anodized dark bronze C34 aluminum mullions (PBR roughness 0.28, metalness 0.88). Concealed 2700K 96 CRI linear LED soffit grazing light tucked beneath each cantilevered balcony slab casting a smooth warm wash along the travertine underside, paired with subdued 2700K interior ambient glow (EV delta < 1.5 stops, zero blown highlights). Solar elevation -4.5 degrees civil twilight, 9800K deep cobalt-ultramarine sky dome with a faint lingering warm amber-rose band low on the eastern horizon. Calm Bosphorus strait water (Beaufort 1, capillary ripples < 25mm, Fresnel IOR 1.333) with delicate vertical light elongations; distant dark silhouette of wooded Bosphorus hills with stone pines and subtle warm waterfront streetlamps along the far shoreline. Unedited 16-bit linear RAW ACEScg D65, zero noise, natural atmospheric depth.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, hyperrealistic, CGI glare, neon bloom, oversaturated blue or orange sky, blown-out white windows, crushed black shadows, converging vertical lines, camera tilt, keystoning, wide-angle barrel distortion, tower touching left or right frame edges, irregular uncountable floor slabs, diagonal brutalist cladding hiding floor lines, floating boats colliding with building, green tinted glass, plastic sheen, stock watermark, noisy grain.
```

---

## 5. Kademe 2 — Sahne 2–3: İzometrik Kat İç Kesitleri (`floor-typical`, `floor-penthouse`)

### Sahne 02 — `floor-typical` (Tipik Kat İç Kesiti · 4 Bağımsız Daire)
- **Nano Banana Parametreleri:** `ImageName: "floor-typical"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)
- **Optik & Zemin Kilidi:** 35° izometrik üst-çapraz mimari kesit; **saf, düz, dokusuz `#121211` koyu antrasit stüdyo zemini üzerinde**.
- **Mekansal Bölünme (SVG Poligon Hedefi):** Merkezi merdiven/çift asansör çekirdeği ve koridor etrafında net şekilde ayrışmış **4 daire**: Sol-Üst (`1+1`), Sol-Alt (`2+1`), Sağ-Üst (`2+1 Köşe`), Sağ-Alt (`3+1`).

**Compiled Prompt:**
```text
Architectural 35-degree isometric overhead cutaway rendering of a single typical residential floor plate of Vespera Bosphorus tower, floating cleanly on a completely flat, solid, textureless matte dark anthracite studio background hex #121211 with zero background gradient, zero floor grid, zero vignette, and soft contact shadow strictly confined beneath the slab perimeter without reaching frame edges. Phase One IQ4 150MP optical precision, rectilinear orthographic-style 35-degree isometric elevation, crisp 1.15-meter horizontal section cut through all structural and interior partition walls revealing a dark honed basalt section-cut cap. Symmetrical rectangular-chamfered floor plate wrapped by a continuous perimeter cantilevered UHPC travertine balcony terrace and frameless glass balustrade. Clear spatial organization around a central elevator, staircase, and travertine-lined circulation lobby core dividing the floor into four distinct, immediately legible apartments separated by thick solid party walls: top-left quadrant 1+1 compact residence (one living/kitchen zone + one bedroom + bath), bottom-left quadrant 2+1 residence (corner salon + kitchen + two bedrooms), top-right quadrant 2+1 corner residence with wrap-around balcony, and bottom-right quadrant 3+1 large family residence (expansive living/dining + kitchen + three bedrooms + baths). Consistent interior material language across all four units: wide-plank European white oak parquet (PBR roughness 0.52) in living rooms and bedrooms, honed Roman Silver Travertine (PBR roughness 0.62) in foyers, kitchens, bathrooms, and exterior terraces; muted off-white Marmorino walls and anodized dark bronze C34 perimeter window frames. Architectural miniature furniture placement in neutral warm limestone, oak, and oat linen tones clearly signifying each room function without visual clutter. Balanced 5200K directional architectural daylight coming from the upper-left at 45 degrees casting crisp, clean soft-edged shadows inside rooms, subtly accented by 2700K warm interior luminaire pools. Crisp silhouette, high edge contrast against the #121211 studio void, unedited 16-bit linear RAW aesthetic.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, textured studio floor, grey gradient backdrop, visible studio horizon line, cast shadows bleeding to image borders, cluttered miniature props, illegible room boundaries, overlapping apartments, missing central elevator core, cartoon colors, neon highlights, tilted perspective distortion, low-poly geometry, blurry wall caps, text labels, room numbers, dimension arrows, watermark.
```

---

### Sahne 03 — `floor-penthouse` (Penthouse Katı İç Kesiti · 2 Geniş `3+1` Panoramik Rezidans)
- **Nano Banana Parametreleri:** `ImageName: "floor-penthouse"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)
- **Optik & Zemin Kilidi:** 35° izometrik üst-çapraz mimari kesit; **saf, düz, dokusuz `#121211` koyu antrasit stüdyo zemini üzerinde**.
- **Mekansal Bölünme (SVG Poligon Hedefi):** Merkezi asansör/merdiven çekirdeği tarafından solda ve sağda net biçimde ikiye ayrılmış **2 geniş `3+1` panoramik rezidans**, derin L-tipi Boğaz manzara terasları ve dış mekan oturma gruplarıyla birlikte.

**Compiled Prompt:**
```text
Architectural 35-degree isometric overhead cutaway rendering of the top penthouse floor plate of Vespera Bosphorus tower, floating cleanly on a completely flat, solid, textureless matte dark anthracite studio background hex #121211 with zero background gradient, zero floor grid, zero vignette, and soft contact shadow strictly confined beneath the slab footprint without touching frame edges. Phase One IQ4 150MP optical precision, rectilinear 35-degree isometric elevation, crisp 1.15-meter horizontal section cut through reinforced walls capped in matte dark charcoal stone. Generous penthouse floor plate featuring deep cantilevered L-shaped panoramic wrap-around travertine terraces with frameless glass balustrades and recessed outdoor lounge seating zones. A central private lift lobby and stair core splits the floor cleanly down the vertical midline into exactly two expansive, symmetrical 3+1 panoramic penthouse residences: West Penthouse (left half) and East Penthouse (right half), separated by a thick central structural party wall. Each 3+1 penthouse displays clearly demarcated zones: a double-aspect grand living salon opening onto the main terrace, an architectural island kitchen and formal dining zone, a spacious master bedroom suite with walk-in dressing gallery and stone-clad ensuite bath, plus two secondary guest/study bedrooms and guest bath. Interior surfaces rendered in honed Fior di Bosco marble (PBR roughness 0.20) in salons and foyers, wide-plank European white oak (roughness 0.52) in bedrooms, and unfilled Roman Silver Travertine (roughness 0.65) across the expansive perimeter terraces. Restrained quiet-luxury scale furniture in cream bouclé, smoked oak, and matte stone clearly defining room boundaries. Clean 5200K directional architectural daylight from upper-left paired with warm 2700K concealed linear perimeter light accents. Razor-sharp outer silhouette against #121211 studio void, zero text overlays, unedited 16-bit linear RAW clarity.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, textured floor backdrop, grey vignette, shadow touching canvas border, four small apartments instead of two penthouses, blurred division between left and right unit, floating furniture outside terrace, neon LED strips, text annotations, floorplan labels, compass rose, low-res textures, curved fisheye distortion.
```

---

## 6. Kademe 3 — Sahne 4–6: 3D İzometrik Daire Planları (`unit-1plus1-iso`, `unit-2plus1-iso`, `unit-3plus1-iso`)

### Sahne 04 — `unit-1plus1-iso` (1+1 Daire 3D Dollhouse Kesiti · 3 Net Bölge)
- **Nano Banana Parametreleri:** `ImageName: "unit-1plus1-iso"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)
- **Optik & Zemin Kilidi:** 40° izometrik 3D kesit (dollhouse cutaway); **saf `#121211` mat antrasit stüdyo zemini üzerinde**, kesit duvar yüksekliği ~1.2m.
- **Mekansal Bölünme (3 Tıklanabilir Bölge):** (1) Boğaz Salonu + Teras, (2) Açık Mutfak & Yemek Bölümü, (3) Ebeveyn Yatak Odası + Banyo çekirdeği.

**Compiled Prompt:**
```text
Architectural 40-degree isometric 3D cutaway dollhouse model of a single luxury 1+1 apartment unit from Vespera Bosphorus, isolated on a completely flat, solid, textureless matte dark anthracite studio background hex #121211 with zero background gradient, zero horizon line, and zero shadows extending to frame edges. Crisp horizontal cutaway at 1.20 meters above finished floor level with smooth dark mineral-capped wall tops, showing zero ceiling obstruction. Clean rectangular footprint organized into three clearly distinct, generously spaced zones easy to read at a glance: on the front-left, a Bosphorus-facing Living Lounge opening via dark bronze Schuco sliding glass doors onto a Roman Silver Travertine cantilevered balcony; on the center-back, an Open Kitchen and Compact Dining zone with a monolithic travertine island and minimal oak dining table; on the right side behind a crisp partition wall and doorway, a serene Master Bedroom Suite with an adjacent travertine-clad bathroom and entrance vestibule. Consistent physical finishes: wide-plank European white oak flooring (PBR roughness 0.52) across living lounge and bedroom, honed Roman Silver Travertine (open pores 0.5-2.0mm, roughness 0.65) in kitchen, bath, foyer, and balcony terrace, hand-troweled warm off-white Marmorino walls, anodized dark bronze C34 window frames. Curated quiet-luxury scale furnishings: cream bouclé low sofa, travertine coffee table, oak platform bed with unbleached oat Belgian linen. Consistent 5200K directional daylight from upper-left casting uniform architectural shadows inside the model, softly complemented by subtle 2700K warm lamp glows. Clean centered 16:9 framing occupying ~75% of canvas width against pure #121211 void, zero text or labels.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, grey studio gradient, textured floor under model, shadows hitting frame edges, roof or ceiling covering rooms, illegible cramped rooms, extra bedrooms, neon colors, plastic furniture, text callouts, room dimensions, measurement lines, blurry edges, watermark.
```

---

### Sahne 05 — `unit-2plus1-iso` (2+1 Daire 3D Dollhouse Kesiti · 4 Net Bölge)
- **Nano Banana Parametreleri:** `ImageName: "unit-2plus1-iso"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)
- **Optik & Zemin Kilidi:** 40° izometrik 3D kesit (dollhouse cutaway); **saf `#121211` mat antrasit stüdyo zemini üzerinde**, kesit duvar yüksekliği ~1.2m.
- **Mekansal Bölünme (4 Tıklanabilir Bölge):** (1) Boğaz Salonu + Köşe Teras, (2) Mutfak & Yemek Bölümü, (3) Ebeveyn Yatak Odası, (4) Çalışma / Misafir Odası.

**Compiled Prompt:**
```text
Architectural 40-degree isometric 3D cutaway dollhouse model of a corner 2+1 luxury residence from Vespera Bosphorus, isolated on a completely flat, solid, textureless matte dark anthracite studio background hex #121211 with zero background gradient, zero horizon line, and zero shadows extending to frame edges. Crisp 1.20-meter wall section cut with matte dark charcoal stone wall caps, zero ceiling slabs. Well-proportioned L-shaped corner apartment plan visibly partitioned into four distinct, cleanly separated functional zones: at the front corner, an expansive Bosphorus Living Salon bordered on two sides by floor-to-ceiling anodized dark bronze Schuco glazing and an L-shaped Roman Silver Travertine terrace; adjacent at center-left, a semi-open Architectural Kitchen and 6-seat Dining Zone with travertine-clad island; on the rear-right wing, a quiet Master Bedroom Suite with dressing closets and ensuite bath; and on the rear-left wing, a dedicated Guest and Study Room furnished with a streamlined oak desk and daybed, plus central entry corridor and secondary bath. Authentic PBR material continuity: wide-plank European white oak parquet (roughness 0.52) in salon and both bedrooms, unfilled honed Roman Silver Travertine (roughness 0.65) in kitchen, corridor, baths, and corner terrace; warm bone-white Marmorino lime plaster walls. Consistent 5200K directional daylight from upper-left with delicate 2700K warm interior accents. Centered within 16:9 canvas with generous #121211 breathing space around all four sides, zero text annotations, unedited 16-bit linear RAW precision.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, patterned background, gradient backdrop, shadows reaching frame border, merged indistinguishable rooms, missing second bedroom/study, ceiling blocking view, cluttered knick-knacks, oversaturated wood orange, text labels, icons, dimension lines, watermark.
```

---

### Sahne 06 — `unit-3plus1-iso` (3+1 Daire / Penthouse 3D Dollhouse Kesiti · 4 Net Bölge)
- **Nano Banana Parametreleri:** `ImageName: "unit-3plus1-iso"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)
- **Optik & Zemin Kilidi:** 40° izometrik 3D kesit (dollhouse cutaway); **saf `#121211` mat antrasit stüdyo zemini üzerinde**, kesit duvar yüksekliği ~1.2m.
- **Mekansal Bölünme (4 Tıklanabilir Bölge):** (1) Geniş Boğaz Salonu + Panoramik Teras, (2) Şef Mutfağı & Resmi Yemek Bölümü, (3) Ebeveyn Süiti (Giyinme + Ebeveyn Banyosu), (4) Misafir / Çalışma Süiti (ikinci yatak + çalışma odası kanadı).

**Compiled Prompt:**
```text
Architectural 40-degree isometric 3D cutaway dollhouse model of a flagship 3+1 luxury panoramic residence from Vespera Bosphorus, isolated on a completely flat, solid, textureless matte dark anthracite studio background hex #121211 with zero background gradient, zero horizon seam, and zero shadows touching frame edges. Crisp 1.20-meter horizontal section cut through all interior walls with precision dark basalt caps, completely unobstructed top-down isometric view. Grand architectural floor plate clearly articulated into four major distinct zones: across the front panoramic facade, a double-bay Grand Bosphorus Living Salon opening onto a deep cantilevered Roman Silver Travertine terrace with frameless glass balustrade and outdoor lounge seating; on the left wing, an Architectural Chef Kitchen with monolithic Fior di Bosco marble island and formal 8-seat dining gallery; on the right-front wing, a private Master Suite featuring a king bed zone, walk-in walnut dressing gallery, and double-vanity travertine ensuite bathroom; and on the rear wing across the gallery corridor, a dual-room Guest and Executive Study Suite with bespoke desk, library wall, guest bed, and secondary bath. Physical finishes: bookmatched honed Fior di Bosco marble (PBR roughness 0.20) in the grand salon and gallery foyer, wide-plank European white oak (roughness 0.52) in bedrooms and study, unfilled Roman Silver Travertine (roughness 0.65) on terrace and wet areas, anodized dark bronze C34 Schuco window framing. Uniform 5200K directional daylight from upper-left casting sharp soft-edged shadows, balanced with subtle 2700K warm interior glow. Centered in 16:9 frame against pure #121211 void, zero text labels.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, grey textured ground, background halo or vignette, shadows clipped at canvas edge, roof covering interior, cramped furniture, missing terrace, cartoon scale props, gaudy gold trim, text overlays, floorplan labels, watermark.
```

---

## 7. Kademe 4 — Sahne 7–22: 4 İmza Oda × 4 Varyant (Anchor-First Img2Img)

> [!CAUTION]
> **Anchor-First Zorunluluğu:** Her odanın `*-empty` görseli üretilip dikey hatları (`0.00°`), pencere doğramaları ve Boğaz manzarası onaylanmadan o odanın `modern-luxury`, `minimalist` ve `japandi` Img2Img çağrıları YAPILMAZ. Tüm Img2Img promptlarında `ImagePaths` parametresine o odanın `*-empty` görsel yolu verilir.

---

### ODA A: `living-bosphorus` (Boğaz Manzaralı Ana Salon · Sahneler 07–10)

#### Sahne 07 — `living-bosphorus-empty` (Anchor Master Plate)
- **Nano Banana Parametreleri:** `ImageName: "living-bosphorus-empty"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)

**Compiled Prompt:**
```text
Architectural interior photograph of an completely empty, newly finished luxury penthouse living room at Vespera Bosphorus during early civil twilight blue hour. Phase One IQ4 150MP medium format technical camera, 53.4x40.0mm BSI CMOS sensor, Rodenstock HR Digaron-W 28mm f/4.5 lens, f/8.0 aperture, base ISO 64, +5.0mm vertical rise shift, 0.00 degree tilt, zero keystoning, absolute 90.00-degree parallel plumb vertical lines. One-point axial interior perspective from exactly 145cm eye height looking straight across the empty room toward full-height panoramic Schuco ASE 80.HI sliding glass doors (35mm ultra-slim anodized dark bronze C34 interlock mullions, flush zero-threshold floor track, Low-Iron Starphire glazing with zero green iron tint). Completely unfurnished room: zero sofas, zero tables, zero rugs, zero decor. Clear 3.40-meter ceiling in ultra-matte chalk white acoustic gypsum (NCS S 0500-N) with a continuous 25x25mm perimeter negative shadow gap reveal and concealed 2700K 98 CRI linear cove light softly grazing the upper walls, plus trimless recessed 2400K miniature downlights turned off or at subtle low dim. Left wall finished in rift-cut European smoked white oak vertical architectural panels (PBR roughness 0.62) with 6mm blackened bronze reveals; right structural column (400x900mm) and rear return wall finished in hand-troweled warm bone-greige Marmorino lime plaster (PBR roughness 0.72, IOR 1.50). Continuous wide-plank 280mm European white oak floor (PBR roughness 0.52, natural zero-sheen hardwax oil) meeting a honed Roman Silver Travertine perimeter hearth apron and terrace deck outside behind a 21.52mm frameless Low-Iron laminated glass balustrade. Through the panoramic glazing, an authentic Istanbul Bosphorus civil twilight vista (-4.5 deg solar elevation): calm deep cobalt strait water (IOR 1.333), wooded dark hills on the opposite Anatolian shore dotted with warm 2700K waterfront lights, subtle distant Bosphorus suspension bridge silhouette lights, and a deep 9800K ultramarine sky dome. Perfectly balanced interior-exterior exposure (EV delta < 1.5 stops), unedited 16-bit linear RAW ACEScg D65.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, furniture, sofa, chair, table, rug, lamp, curtains, decor, clutter, construction debris, raw unfinished concrete, exposed wires, crooked vertical lines, keystoning, camera tilt, mirror glossy floor, blown-out white sky, green glass tint, neon lights, AI artifacts.
```

---

#### Sahne 08 — `living-bosphorus-modern-luxury` (Img2Img · Ref: `living-bosphorus-empty`)
- **Nano Banana Parametreleri:** `ImageName: "living-bosphorus-modern-luxury"`, `AspectRatio: "16:9"`, `ImagePaths: [".../living-bosphorus-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, camera tripod angle, ceiling height, structural columns, window frames, floor perspective, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Contemporary Modern Luxury Quiet Elegance. Place a bespoke low-profile L-shaped modular sectional sofa upholstered in heavy textured cream bouclé virgin wool (visible three-dimensional looped yarn weave, PBR roughness 0.86) facing the Bosphorus glazing and left timber wall, anchored by a hand-knotted un-dyed New Zealand wool rug in warm oatmeal greige (16mm low-pile cut-and-loop). Position a monolithic rectilinear coffee table carved from cross-cut unpolished Roman Silver Travertine (natural open pores 0.5-2.0mm, roughness 0.65) in the center, paired with a sculptural swivel lounge armchair in saddle tobacco nubuck leather and brushed dark bronze base on the right foreground. Add a pair of minimalist brushed bronze and alabaster table lamps emitting warm 2400K 98 CRI localized pools onto low travertine side plinths, plus a single large-scale abstract mineral-pigment canvas in muted charcoal, travertine, and bone tones mounted cleanly on the smoked oak panel wall, and sheer floor-to-ceiling weighted linen drapery stacked neatly at the extreme window edges without obscuring the Schuco frames or Bosphorus view. Maintain Phase One IQ4 150MP f/8.0 optical sharpness, 0.00-degree plumb vertical lines, balanced twilight exposure, zero wall or window alteration.
```

**Negative Constraint:**
```text
altered window mullions, changed Bosphorus coastline, shifted camera angle, different ceiling height, missing right column, glossy polished mirror floor, gaudy gold trim, crystal chandelier, neon LED strips, bright saturated red or blue furniture, heavy dark curtains blocking windows, cluttered trinkets, photorealistic, 8k, cinematic, keystoning.
```

---

#### Sahne 09 — `living-bosphorus-minimalist` (Img2Img · Ref: `living-bosphorus-empty`)
- **Nano Banana Parametreleri:** `ImageName: "living-bosphorus-minimalist"`, `AspectRatio: "16:9"`, `ImagePaths: [".../living-bosphorus-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, camera tripod angle, ceiling height, structural columns, window frames, floor perspective, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Architectural Quiet Minimalism. Arrange two taut, ultra-low monolithic linear sofas upholstered in matte stone-grey Belgian linen-wool blend (crisp tailored seams, hidden recessed plinth base, PBR roughness 0.84) set symmetrically over a vast flat-woven bone-white Belgian wool carpet leaving wide breathing margins of bare oak floor around the perimeter. Place a single thin honed Fior di Bosco charcoal-grey marble slab coffee table on recessed blackened steel blades at center, accompanied by one sculptural matte blackened-steel and raw wool lounge chair angled toward the Bosphorus horizon. Illuminate subtly with a single architectural slender matte black floor lamp casting a controlled 2700K indirect wall wash and a solitary smoked-glass cylindrical vessel on the coffee table. Zero wall art clutter, zero curtains obstructing the glazing, strict restraint and generous empty negative space honoring the architectural geometry. Maintain Phase One IQ4 150MP f/8.0 optical clarity, 0.00-degree vertical alignment, unchanged exterior Bosphorus twilight.
```

**Negative Constraint:**
```text
altered window frames, shifted perspective, changed Bosphorus view, maximalist decor, gallery wall, busy patterns, patterned rugs, tufted Chesterfield sofa, heavy drapery, ornate brass, glowing neon strips, bright colors, photorealistic, 8k, stunning, cinematic, keystoning.
```

---

#### Sahne 10 — `living-bosphorus-japandi` (Img2Img · Ref: `living-bosphorus-empty`)
- **Nano Banana Parametreleri:** `ImageName: "living-bosphorus-japandi"`, `AspectRatio: "16:9"`, `ImagePaths: [".../living-bosphorus-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, camera tripod angle, ceiling height, structural columns, window frames, floor perspective, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Wabi-Sabi Japandi Organic Travertine craftsmanship. Introduce a low-slung solid European white oak platform sofa with exposed mortise-and-tenon joinery and deep boxed cushions upholstered in heavy unbleached oat Belgian linen (visible slubbed flax weave, PBR roughness 0.84), resting upon a raw hand-loomed undyed jute and wool tatami-textured rug. Position a low organic solid white oak slab coffee table with hand-softened edges alongside a monolithic split-face Roman Silver Travertine plinth bench holding a solitary dark Raku ceramic tea bowl and a gnarled dried black pine branch (Pinus thunbergii) in an unglazed Bizen stoneware vase. Place an authentic sculptural Isamu Noguchi Akari Mino washi mulberry paper floor lantern on delicate black wire legs in the soft corner beside the Marmorino column, radiating a warm 2400K 98 CRI volumetric glow (subsurface paper diffusion, zero glare). Add two low solid ash lounge stools oriented calmly toward the Bosphorus twilight water. Maintain exact Phase One IQ4 150MP f/8.0 sharpness, 0.00-degree plumb verticals, and completely unaltered architectural shell and Bosphorus vista.
```

**Negative Constraint:**
```text
altered architectural walls, moved columns, modified window mullions, changed Bosphorus skyline, high-gloss lacquer, shiny chrome, bright saturated colors, neon lighting, synthetic shiny velvet, cluttered knick-knacks, photorealistic, 8k, masterpiece, cinematic, camera tilt.
```

---

### ODA B: `kitchen-dining` (Açık Mutfak & Yemek Salonu · Sahneler 11–14)

#### Sahne 11 — `kitchen-dining-empty` (Anchor Master Plate)
- **Nano Banana Parametreleri:** `ImageName: "kitchen-dining-empty"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)

**Compiled Prompt:**
```text
Architectural interior photograph of an empty, newly completed open kitchen and dining gallery at Vespera Bosphorus during early civil twilight blue hour. Phase One IQ4 150MP medium format technical camera, 53.4x40.0mm BSI CMOS sensor, Rodenstock HR Digaron-W 28mm f/4.5 lens, f/8.0, base ISO 64, +5.0mm vertical rise shift, 0.00 degree tilt, zero keystoning, absolute 90.00-degree parallel plumb vertical lines. One-point slightly off-center architectural perspective from 145cm eye height looking lengthwise through the empty dining space on the left-foreground toward the built-in monolithic kitchen cabinetry on the center-right and full-height Schuco anodized dark bronze C34 sliding glass doors ahead opening onto the Istanbul Bosphorus. Built-in architectural kitchen millwork only: handleless full-height pocket cabinetry in rift-cut European smoked white oak (PBR roughness 0.62) along the right wall, paired with an empty monolithic waterfall kitchen island clad in honed Roman Silver Travertine (unfilled open pores, roughness 0.65) with an integrated flush dark bronze tap and under-counter 2700K 98 CRI linear toe-kick light; zero bar stools, zero dining table, zero chairs, zero cookware or fruit bowls on counters. Floor paved in large-format 1200x2400mm honed Fior di Bosco Italian marble slabs (PBR roughness 0.20, IOR 1.54, muted dendritic white veining) transitioning cleanly across the bare dining floor bay. Ultra-matte chalk white ceiling (3.40m clear height) with 25mm perimeter shadow gap and recessed 2700K linear cove wash plus three dark snooted 2400K pinhole downlights above the bare island. Through the floor-to-ceiling Low-Iron Starphire glass, calm dark indigo Bosphorus strait waters, wooded Anatolian hillside silhouette with subtle 2700K shoreline lights, and deep 9800K civil twilight sky (-4.5 deg solar elevation). Unedited 16-bit linear RAW ACEScg D65.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, dining table, dining chairs, bar stools, pendant chandelier, dishes, bowls, fruit, wine glasses, clutter, people, raw concrete construction, crooked vertical cabinets, keystoning, glossy mirror floor, blown-out windows, green glass tint.
```

---

#### Sahne 12 — `kitchen-dining-modern-luxury` (Img2Img · Ref: `kitchen-dining-empty`)
- **Nano Banana Parametreleri:** `ImageName: "kitchen-dining-modern-luxury"`, `AspectRatio: "16:9"`, `ImagePaths: [".../kitchen-dining-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, built-in smoked oak cabinetry, travertine kitchen island structure, camera tripod angle, ceiling height, floor perspective, window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Contemporary Modern Luxury Quiet Elegance. In the empty dining bay on the left, place a sculptural 280cm oval dining table with a honed Fior di Bosco marble top over dual fluted dark bronze pedestal legs, surrounded by six curved dining armchairs upholstered in warm cream bouclé wool with dark bronze frames. Tuck three tailored counter stools in cognac-taupe saddle leather and blackened bronze cleanly along the outer overhang of the travertine kitchen island. Suspend a refined horizontal linear brushed-bronze architectural luminaire (2700K 98 CRI diffused warm glow, zero glare) centered above the dining table. Style surfaces with strict restraint: a single matte travertine centerpiece vessel on the dining table and a sleek matte-black espresso set plus ceramic olive-branch bowl on the far end of the island. Keep all floor reflections soft satin (roughness 0.20), maintain Phase One IQ4 150MP f/8.0 sharpness, 0.00-degree plumb verticals, and completely unaltered cabinetry, windows, and Bosphorus twilight view.
```

**Negative Constraint:**
```text
changed kitchen island material, altered smoked oak cabinets, moved windows, changed Bosphorus view, crystal chandelier, neon lighting, messy kitchen clutter, hanging pots, bright plastic utensils, crooked lines, photorealistic, 8k, masterpiece, cinematic.
```

---

#### Sahne 13 — `kitchen-dining-minimalist` (Img2Img · Ref: `kitchen-dining-empty`)
- **Nano Banana Parametreleri:** `ImageName: "kitchen-dining-minimalist"`, `AspectRatio: "16:9"`, `ImagePaths: [".../kitchen-dining-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, built-in smoked oak cabinetry, travertine kitchen island structure, camera tripod angle, ceiling height, floor perspective, window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Architectural Quiet Minimalism. In the dining bay on the left, set a razor-thin architectural rectilinear dining table in matte brushed limestone and blackened steel, paired with six minimalist armless dining chairs in matte charcoal-stained ash wood and taut grey wool-felt seats. Align three slender minimalist blackened-steel and saddle-grey leather bar stools cleanly beneath the travertine island counter. Hang a single razor-slim matte black horizontal LED bar pendant (2700K indirect downward wash) over the dining table. Leave the island countertop completely bare except for one solitary matte white porcelain carafe; place a single low dark stone platter on the dining table. Zero clutter, maximum visual silence, exact Phase One IQ4 150MP f/8.0 optical fidelity, 0.00-degree vertical alignment, and identical Bosphorus twilight vista.
```

**Negative Constraint:**
```text
modified kitchen cabinets, changed island geometry, altered window frames, shifted Bosphorus horizon, ornate tableware, colorful flower arrangements, bulky upholstered chairs, brass chandeliers, neon glows, photorealistic, 8k, stunning, cinematic.
```

---

#### Sahne 14 — `kitchen-dining-japandi` (Img2Img · Ref: `kitchen-dining-empty`)
- **Nano Banana Parametreleri:** `ImageName: "kitchen-dining-japandi"`, `AspectRatio: "16:9"`, `ImagePaths: [".../kitchen-dining-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, built-in smoked oak cabinetry, travertine kitchen island structure, camera tripod angle, ceiling height, floor perspective, window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Wabi-Sabi Japandi Organic Craftsmanship. In the dining bay on the left, place a handcrafted solid European white oak dining table with soft chamfered plank edges and sculpted trestle legs, accompanied by six low-profile white oak dining chairs featuring hand-woven natural Danish paper-cord seats. Position three solid white oak counter stools with curved organic seats and dark bronze footrests neatly along the travertine island. Suspend a pair of organic textured Japanese Mino washi paper pendant shades emitting a serene 2400K 98 CRI warm glow centered above the oak dining table. Dress the table and island lightly with artisanal restraint: a matte dark stoneware ceramic bowl and handmade linen runner on the dining table, and a turned wooden tea tray with two black Raku ceramic cups on the travertine island. Preserve Phase One IQ4 150MP f/8.0 optical precision, 0.00-degree plumb verticals, and completely untouched architectural shell and Bosphorus twilight horizon.
```

**Negative Constraint:**
```text
altered cabinetry, changed travertine island, moved window mullions, modified Bosphorus view, shiny glossy wood varnish, chrome stools, colorful plastic props, cluttered countertop, photorealistic, 8k, masterpiece, cinematic.
```

---

### ODA C: `master-suite` (Ebeveyn Süiti · Sahneler 15–18)

#### Sahne 15 — `master-suite-empty` (Anchor Master Plate)
- **Nano Banana Parametreleri:** `ImageName: "master-suite-empty"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)

**Compiled Prompt:**
```text
Architectural interior photograph of an empty, newly completed corner master bedroom suite at Vespera Bosphorus during early civil twilight blue hour. Phase One IQ4 150MP medium format technical camera, 53.4x40.0mm BSI CMOS sensor, Rodenstock HR Digaron-W 28mm f/4.5 lens, f/8.0, base ISO 64, +5.0mm vertical rise shift, 0.00 degree tilt, zero keystoning, absolute 90.00-degree parallel plumb vertical lines. One-point axial perspective from 140cm eye height looking across the empty bedroom toward an expansive corner wrap-around floor-to-ceiling Schuco anodized dark bronze C34 glass facade overlooking the Istanbul Bosphorus. Completely unfurnished interior: zero bed, zero nightstands, zero rugs, zero curtains, zero lamps on floor. Wide-plank 280mm European white oak flooring (PBR roughness 0.52, ultra-matte invisible bio-oil) running seamlessly across the room. Left feature headboard wall finished in hand-troweled warm bone-alabaster Marmorino lime plaster (PBR roughness 0.74, IOR 1.50) framed by recessed 6mm dark bronze vertical reveals and subtle 2700K architectural wall-grazing light; right return wall lined with flush handleless smoked oak dressing wardrobe doors (roughness 0.62). Smooth 3.30-meter ultra-matte chalk white ceiling with a continuous 25mm perimeter shadow reveal and soft 2700K 98 CRI indirect cove light. Outside the Low-Iron Starphire glass and frameless glass terrace balustrade, serene twilight vista of the Istanbul Bosphorus (-4.5 deg solar elevation): calm indigo water, distant wooded shore with warm 2700K residential lights, and deep 9800K sky dome. Balanced dual-zone luminance, unedited 16-bit linear RAW ACEScg D65.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, bed, mattress, pillows, nightstands, armchairs, rug, curtains, artwork, clutter, construction debris, raw concrete, tilted horizon, keystoning, glossy floor, blown-out windows, green glass cast.
```

---

#### Sahne 16 — `master-suite-modern-luxury` (Img2Img · Ref: `master-suite-empty`)
- **Nano Banana Parametreleri:** `ImageName: "master-suite-modern-luxury"`, `AspectRatio: "16:9"`, `ImagePaths: [".../master-suite-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, wardrobe wall, plaster headboard wall, camera tripod angle, ceiling height, floor perspective, corner window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Contemporary Modern Luxury Quiet Elegance. Centered against the left Marmorino wall facing the Bosphorus corner glass, install a bespoke low-profile king bed with an extended architectural headboard in warm taupe suede-nubuck and smoked oak framing, dressed cleanly in crisp ivory 600-thread Egyptian cotton percale linens and a folded cashmere throw in muted greige, resting on a large hand-knotted New Zealand wool rug in soft oatmeal. Flank the bed with twin monolithic honed Roman Silver Travertine drum nightstands topped with warm 2400K brushed-bronze and alabaster bedside lamps casting soft intimate pools. At the foot of the bed, place a slender upholstered cream bouclé bench with dark bronze legs, and near the far window corner a comfortable sculpted bouclé lounge chair with a small bronze side table. Hang sheer weighted bone-linen drapery neatly gathered only at the outer wall piers, leaving the panoramic Bosphorus glass completely open. Maintain Phase One IQ4 150MP f/8.0 sharpness, 0.00-degree vertical lines, balanced twilight exposure, zero architectural changes.
```

**Negative Constraint:**
```text
altered corner window mullions, modified wardrobe doors, moved camera tripod, changed Bosphorus view, messy unmade bed, gaudy gold headboard, mirrored furniture, neon ceiling lights, heavy blackout curtains covering windows, photorealistic, 8k, masterpiece, cinematic.
```

---

#### Sahne 17 — `master-suite-minimalist` (Img2Img · Ref: `master-suite-empty`)
- **Nano Banana Parametreleri:** `ImageName: "master-suite-minimalist"`, `AspectRatio: "16:9"`, `ImagePaths: [".../master-suite-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, wardrobe wall, plaster headboard wall, camera tripod angle, ceiling height, floor perspective, corner window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Architectural Quiet Minimalism. Centered on the left wall, place an ultra-low architectural cantilevered platform bed in matte smoked ash wood with a razor-slim upholstered matte stone-grey linen headboard, dressed in crisp unornamented bone-white matte cotton bedding over a flat-woven wool rug in pale greige. Flank the bed with simple cantilevered matte blackened-steel floating shelf nightstands holding twin minimal matte black cylindrical 2700K reading lights. Keep the foot of the bed and window perimeter completely clear to emphasize calm spaciousness and uninterrupted oak floor perspective; place only a single sculptural minimalist low armchair in matte charcoal wool near the right window return. Zero decorative pillows overload, zero wall clutter, zero drapery blocking glass. Maintain Phase One IQ4 150MP f/8.0 optical fidelity, 0.00-degree plumb verticals, and completely unchanged architectural shell and Bosphorus twilight.
```

**Negative Constraint:**
```text
changed window geometry, shifted perspective, altered Bosphorus skyline, canopy bed, ornate tufting, pile of decorative cushions, busy patterns, brass ornaments, photorealistic, 8k, stunning, cinematic, keystoning.
```

---

#### Sahne 18 — `master-suite-japandi` (Img2Img · Ref: `master-suite-empty`)
- **Nano Banana Parametreleri:** `ImageName: "master-suite-japandi"`, `AspectRatio: "16:9"`, `ImagePaths: [".../master-suite-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, wardrobe wall, plaster headboard wall, camera tripod angle, ceiling height, floor perspective, corner window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Wabi-Sabi Japandi Organic Craftsmanship. Against the left Marmorino wall, place a low-slung solid European white oak tatami-inspired platform bed with clean mortise-and-tenon joinery and subtle vertical white oak Koshi-slatted headboard wing panels, dressed in unbleached oat and warm sand washed Belgian linen sheets with an organic woven wool throw, grounded on a wide hand-loomed undyed wool-and-jute rug. Flank the bed with low hand-turned solid oak stump/block bedside tables; on the far nightstand set an authentic small Isamu Noguchi Akari 1A table lantern in Mino washi paper glowing softly at 2400K 98 CRI, and on the near nightstand a solitary handmade dark stoneware tea cup. Place a low woven-cord and oak bench at the foot of the bed and a single low linen floor cushion beside a small travertine tray near the window. Maintain Phase One IQ4 150MP f/8.0 sharpness, 0.00-degree vertical alignment, and identical empty shell and Bosphorus vista.
```

**Negative Constraint:**
```text
modified architectural walls, altered corner glazing, moved wardrobe, changed Bosphorus view, bright neon colors, glossy lacquer, chrome accents, cluttered shelves, heavy velvet drapes, photorealistic, 8k, masterpiece, cinematic.
```

---

### ODA D: `guest-study` (Misafir & Çalışma Odası · Sahneler 19–22)

#### Sahne 19 — `guest-study-empty` (Anchor Master Plate)
- **Nano Banana Parametreleri:** `ImageName: "guest-study-empty"`, `AspectRatio: "16:9"`, `ImagePaths: []` (Text2Img)

**Compiled Prompt:**
```text
Architectural interior photograph of an empty, newly completed guest bedroom and private study room at Vespera Bosphorus during early civil twilight blue hour. Phase One IQ4 150MP medium format technical camera, 53.4x40.0mm BSI CMOS sensor, Rodenstock HR Digaron-W 28mm f/4.5 lens, f/8.0, base ISO 64, +5.0mm vertical rise shift, 0.00 degree tilt, zero keystoning, absolute 90.00-degree parallel plumb vertical lines. One-point axial interior perspective from 140cm eye height looking across the empty room toward a large floor-to-ceiling Schuco anodized dark bronze C34 window bay on the far wall framing an oblique vista of the Istanbul Bosphorus. Completely unfurnished floor bay: zero desk, zero chair, zero daybed, zero rug, zero books or objects. Built-in architectural features only: on the right wall, a recessed floor-to-ceiling architectural library niche lined in rift-cut European smoked white oak shelving (empty shelves with concealed 2700K 98 CRI linear back-edge LED grazing); left wall finished in hand-troweled warm greige-bone Marmorino lime plaster (PBR roughness 0.72); continuous wide-plank 280mm European white oak flooring (PBR roughness 0.52, natural zero-sheen hardwax oil); 3.30-meter matte chalk white acoustic ceiling with 25mm perimeter shadow reveal and soft indirect cove illumination. Outside the Low-Iron Starphire glass, calm deep cobalt Bosphorus strait waters, distant illuminated Anatolian hills, and 9800K civil twilight sky (-4.5 deg solar elevation). Unedited 16-bit linear RAW ACEScg D65.
```

**Negative Constraint:**
```text
photorealistic, 8k, stunning, masterpiece, cinematic, desk, office chair, sofa, bed, books on shelves, rug, lamps, computer monitor, clutter, unfinished concrete, crooked vertical lines, keystoning, glossy mirror floor, blown-out window, green glass tint.
```

---

#### Sahne 20 — `guest-study-modern-luxury` (Img2Img · Ref: `guest-study-empty`)
- **Nano Banana Parametreleri:** `ImageName: "guest-study-modern-luxury"`, `AspectRatio: "16:9"`, `ImagePaths: [".../guest-study-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, built-in smoked oak niche shelving, plaster wall, camera tripod angle, ceiling height, floor perspective, window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Contemporary Modern Luxury Quiet Elegance. Position an architectural executive writing desk crafted in smoked walnut and brushed dark bronze with a saddle-leather inlay blotter angled cleanly in the right-foreground facing toward the window, paired with a tailored cognac nubuck leather swivel desk chair and a slender brushed-bronze 2700K architectural task lamp. Along the left Marmorino wall, place a refined tailored daybed sofa upholstered in textured cream bouclé wool with two bolster cushions and a small honed Roman Silver Travertine round side table, anchored by a low-pile oatmeal New Zealand wool rug. Curate the empty built-in smoked oak shelves sparsely with bound architectural monographs, two matte bronze sculptural bookends, and travertine art vessels, leaving generous open shelf space. Hang a single large muted mineral-toned abstract artwork on the left wall above the daybed. Maintain Phase One IQ4 150MP f/8.0 optical crispness, 0.00-degree vertical alignment, and identical shell and Bosphorus twilight vista.
```

**Negative Constraint:**
```text
altered built-in oak shelving structure, changed window frames, shifted camera angle, different Bosphorus view, glowing RGB gaming setup, giant black TV monitor, cluttered messy papers, plastic office chair, photorealistic, 8k, masterpiece, cinematic.
```

---

#### Sahne 21 — `guest-study-minimalist` (Img2Img · Ref: `guest-study-empty`)
- **Nano Banana Parametreleri:** `ImageName: "guest-study-minimalist"`, `AspectRatio: "16:9"`, `ImagePaths: [".../guest-study-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, built-in smoked oak niche shelving, plaster wall, camera tripod angle, ceiling height, floor perspective, window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Architectural Quiet Minimalism. Place a slender architectural writing table with a matte blackened-steel frame and honed pale limestone top cleanly in the right-center zone, paired with a minimalist charcoal wool-upholstered cantilevered architectural task chair and a single razor-thin matte black 2700K LED desk light. Along the left Marmorino wall, arrange a sleek monolithic armless daybed upholstered in taut matte dove-grey wool over a flat-woven pale stone rug, with one small blackened-steel cylindrical side table. Keep the built-in oak shelves 80% empty, displaying only a few neatly stacked neutral-spine monographs and two matte charcoal ceramic cylinders. Zero wall clutter, zero visual noise, exact Phase One IQ4 150MP f/8.0 clarity, 0.00-degree plumb verticals, and completely unaltered shell and Bosphorus twilight view.
```

**Negative Constraint:**
```text
changed oak shelf geometry, moved windows, altered perspective, modified Bosphorus vista, messy books, bright colors, bulky leather armchair, computer towers, neon LED accents, photorealistic, 8k, stunning, cinematic.
```

---

#### Sahne 22 — `guest-study-japandi` (Img2Img · Ref: `guest-study-empty`)
- **Nano Banana Parametreleri:** `ImageName: "guest-study-japandi"`, `AspectRatio: "16:9"`, `ImagePaths: [".../guest-study-empty.png"]`

**Compiled Prompt:**
```text
PRESERVE EXACTLY the architectural shell, built-in smoked oak niche shelving, plaster wall, camera tripod angle, ceiling height, floor perspective, window frames, and the Bosphorus view outside the windows from the reference image; ONLY furnish and dress surfaces in Wabi-Sabi Japandi Organic Craftsmanship. Position a handcrafted solid European white oak writing desk with softly rounded edges and exposed tenon joinery facing into the room near the window light, paired with a sculpted white oak and natural woven paper-cord study chair; set a delicate Akari Mino washi paper table lamp emitting a warm 2400K 98 CRI glow on the desk corner alongside a small dark slate pen tray. Along the left Marmorino wall, place a low solid white oak daybed with a thick tatami-firm mattress upholstered in unbleached oat Belgian linen and a rolled linen bolster, resting over a woven undyed jute-and-wool rug. Dress the built-in oak shelves sparsely with handmade stoneware tea vessels, a Bizen ceramic vase holding a single dried branch, and small stacks of linen-bound books. Maintain Phase One IQ4 150MP f/8.0 optical precision, 0.00-degree vertical lines, and completely unchanged architectural shell and Bosphorus twilight view.
```

**Negative Constraint:**
```text
altered built-in niche shelving, modified window mullions, shifted camera angle, changed Bosphorus view, glossy wood finish, synthetic plastic chair, cluttered desk, bright saturated tones, photorealistic, 8k, masterpiece, cinematic.
```

---

## 8. Görsel Kalite Denetim Kapısı (Pre-WebP Audit Checklist)

`image-generator` ürettiği her 22 görselde `Head` / `archviz-prompt-architect` tarafından aşağıdaki 5 nesnel kapıdan geçirilir; herhangi birinden kalan görsel WebP optimizasyonuna alınmadan yeniden üretilir:

1. **Sıfır AI-Vibe & Doğrusallık Testi:** Tüm pencere kayıtları, duvar köşeleri ve kule kenarları `90.00°` dikey doğrusallıkta mı? Keystoning, aşırı kontrast veya plastik parlama var mı?
2. **Sahne 1 (`tower-hero`) Mobil Safe-Zone Testi:** Kule kütlesinin tamamı yatay eksende `X: 33%..67%` içinde mi ve 8 kat bandı net sayılabiliyor mu?
3. **Sahne 2–6 (`#121211`) Stüdyo Zemin Kilidi:** Kat ve daire kesitlerinin dış arka planı düz, homojen `#121211` antrasit mi? Kenara taşan gölge, degrade veya kare kenarına değen duvar var mı?
4. **Sahne 7–22 Anchor-First Piksel Tutarlılığı:** Her odanın `modern-luxury`, `minimalist` ve `japandi` çıktıları `empty` Master Plate ile üst üste bindirildiğinde kolon, tavan kove hattı, pencere doğraması ve Boğaz ufuk çizgisi %100 çakışıyor mu?
5. **Optik & Işık Devamlılığı:** Tüm Boğaz manzaralı sahnelerde güneş açısı `-4.5°` civil twilight ile tutarlı mı ve iç/dış pozlama dengesi patlamasız mı?
