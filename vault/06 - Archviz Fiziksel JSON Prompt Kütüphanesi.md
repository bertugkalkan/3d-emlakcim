# 06 - Archviz Fiziksel & Optik Standartlı JSON Prompt Kütüphanesi

**Doküman Versiyonu:** 1.0.0  
**Tarih:** 2026-11-18  
**Rol:** Archviz Prompt Architect (Mimari Görselleştirme ve İleri Düzey JSON Prompt Başmühendisi)  
**Hedef Motorlar:** V-Ray 6, Corona 11, Unreal Engine 5.4 (Lumen/Nanite), FLUX.1 Pro, Midjourney v6.1, Nano Banana, ComfyUI  
**Standart:** Sıfır AI-Vibe, Fiziksel PBR (Bidirectional Reflectance Distribution Function), Fotometrik IES/CRI Değerleri, Optik Lens Kaydırma (Tilt-Shift Keystoning = 0)

---

## 1. Mimari ve Optik Çerçeve Prensipleri

1. **Sıfır AI-Vibe Kuralı:** "Cinematic, photorealistic, 8k, hyperrealistic, stunning, masterpiece, magical" gibi yapay zeka sıfatları kesin olarak yasaklanmıştır. Gerçekçilik; optik donanım spesifikasyonları, sensör boyutları, yüzey pürüzlülüğü ($R_a$), IOR (Index of Refraction), fotometrik lümen/kandela değerleri ve materyal patinası ile sağlanır.
2. **Kamera & Optik Kalibrasyon:**
   - Gövde: Phase One IQ4 150MP Orta Format Dijital Sırt (53.4 x 40.0 mm BSI Sensör, 151 MP, 16-bit linear RAW).
   - Lensler: Rodenstock HR Digaron-W 28mm / 32mm f/4.0 Tilt-Shift teknik kamera lensleri.
   - Dikey Doğrusallık: +10mm dikey optik kaydırma (shift), sıfır keystoning, mutlak 90.00° dik mimari hatlar.
   - Diyafram / ISO: f/8.0 difraksiyon tatlı noktası, taban ISO 64.
3. **Fotometrik Işık Dengesi:**
   - Dış Mekan: Civil twilight / blue hour (-4.5° güneş açısı), 9,800K gökyüzü kubbesi, Fresnel deniz yansıması (IOR 1.333).
   - İç Mekan: 2700K 97+ CRI mimari lineer gizli tavan kove ışıkları, 2400K yönlendirilmiş louvered spotlar.
   - Pozlama Dengesi: İç ve dış mekan arasındaki EV (Exposure Value) farkı < 1.8 stop.
4. **PBR Malzeme Standartları:**
   - Honed Fior di Bosco Mermer (PBR Roughness: 0.18 - 0.22, Specular IOR: 1.54, mat yansıma).
   - Roman Silver Travertine (Unfilled open pores 0.5 - 2.5 mm, PBR Roughness: 0.65, IOR: 1.55).
   - C35/45 Brüt Yapısal Beton (Fenolik kontrplak kalıp izleri 1220x2440mm, D22mm tie-rod konileri, çimento harç tıpaları).
   - Low-Iron Starphire Isıcam (72% VLT, 11% dış yansıma, yeşil demir tonu sıfırlanmış nötr cam).

---

## 2. Dört Temel Sahne JSON Spesifikasyonu

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "project_metadata": {
    "project_name": "3D Emlakçım - Marina Horizon Tower",
    "architectural_style": "Contemporary Sculptural Organic High-Rise & Quiet Luxury Interiors",
    "location": "Mediterranean Marina Basin Waterfront",
    "lighting_scenario": "Nautical Civil Twilight Blue Hour (-4.5 deg solar elevation)",
    "target_pipeline": ["V-Ray 6", "Corona 11", "Unreal Engine 5.4 Lumen", "FLUX.1 Pro", "Midjourney v6.1"],
    "color_management": {
      "working_color_space": "ACEScg",
      "white_point": "D65",
      "color_depth": "16-bit linear"
    }
  },
  "scenes": [
    {
      "scene_id": "SCENE_01_EXTERIOR_FACADE",
      "scene_title": "Tower Exterior Facade - Twilight Blue Hour Marina Horizon",
      "spatial_composition": {
        "aspect_ratio": "16:9",
        "framing_type": "Asymmetric editorial architectural landscape composition",
        "rule_of_thirds": {
          "tower_mass_allocation": "Left 33.3% of the horizontal frame (X: 0.00 to 0.35)",
          "negative_space_allocation": "Right 66.7% of the frame (X: 0.35 to 1.00) dedicated to serene twilight sky, marina basin, and distant nautical horizon",
          "horizon_line_position": "Lower 38% horizontal grid line"
        },
        "vertical_convergence": "0.00 deg (absolute 90.00 deg parallel vertical plumb lines, zero keystoning across all columns, mullions, and slab fascias)",
        "camera_elevation": "45.0 meters above sea datum (aligned with 14th-floor penthouse slab level)",
        "standoff_distance": "115.0 meters from tower centroid"
      },
      "camera_optics": {
        "camera_system": "Phase One IQ4 150MP Medium Format Technical Camera (Arca-Swiss Rm3d)",
        "sensor_dimensions_mm": "53.4 x 40.0",
        "sensor_type": "Backside Illuminated (BSI) CMOS, 151 Megapixels, 15-stop unclipped dynamic range",
        "lens_model": "Rodenstock HR Digaron-W 32mm f/4.0",
        "focal_length_35mm_equiv": "24.5mm ultra-wide rectilinear with zero optical distortion",
        "optical_movements": {
          "vertical_rise_shift_mm": "+10.0mm rise (mechanically eliminating perspective convergence)",
          "lateral_shift_mm": "0.0",
          "tilt_angle_deg": "0.00",
          "swing_angle_deg": "0.00"
        },
        "exposure_settings": {
          "aperture": "f/8.0 (diffraction-limited optical sweet spot, maximum MTF50 corner sharpness)",
          "shutter_speed": "1/8 second",
          "iso": "64 (base native ISO, zero amplification noise)",
          "white_balance_kelvin": "6500K D65 calibrated"
        },
        "optical_aberration_profile": {
          "barrel_distortion": "< 0.02% (rectilinear correction profile active)",
          "chromatic_aberration": "Apochromatic fluorite glass, zero lateral/axial fringing",
          "vignetting": "0% (full 70mm image circle coverage on 54mm sensor)"
        }
      },
      "environment_atmosphere": {
        "time_of_day": "Nautical Civil Twilight (Blue Hour)",
        "solar_elevation_deg": -4.5,
        "solar_azimuth_deg": 296.0,
        "sky_dome": {
          "zenith_color_kelvin": 9800,
          "horizon_gradient": "Deep ultramarine transitioning to muted cobalt, with a soft lingering 6800K pale salmon band at the marine horizon line",
          "cloud_cover": "Clear sky with faint high-altitude cirrus filaments capturing residual upper-atmosphere light"
        },
        "water_physics": {
          "body": "Sheltered deep-water marina basin",
          "surface_state": "Beaufort Scale 1 (calm water, micro-capillary ripples < 30mm amplitude)",
          "fresnel_ior": 1.333,
          "reflection_behavior": "Gentle vertical elongation of moored yacht mast anchor lights and tower terrace illuminations"
        },
        "background_context": {
          "marina": "Moored contemporary 18-24m carbon-fiber sailing yachts and 45m motor superyachts along low-profile floating concrete pontoons",
          "shoreline": "Distant curved coastline with warm 2700K municipal street lighting and silhouetted umbrella pines (Pinus pinea)"
        }
      },
      "architectural_envelope": {
        "tower_typology": "Sculptural luxury residential tower with aerodynamic organic cantilevered terraces",
        "cantilever_slabs": {
          "geometry": "Curvilinear post-tensioned concrete slabs with 2.8m cantilever overhangs",
          "fascia_cladding": "Ultra-High Performance Concrete (UHPC) / Dekton matte off-white mineral panels",
          "edge_thickness_mm": 350,
          "drip_reveal": "Continuous 15x15mm negative shadow gap drip groove along slab soffit perimeter"
        },
        "curtain_wall": {
          "system": "Structural unitized Low-Iron Starphire insulated double glazing",
          "glazing_specs": {
            "vlt_percent": 72,
            "external_reflectance_percent": 11,
            "internal_reflectance_percent": 12,
            "solar_heat_gain_coefficient": 0.32,
            "tint": "Color-neutral clear, 0% green iron oxide cast"
          },
          "mullion_profiles": "Extruded architectural aluminum, anodized dark bronze C34 finish (Qualicoat Class 2), 50mm sightline, structural silicone glazed (SSG) flush joints"
        },
        "balustrades": "Continuous frameless laminated Low-Iron glass balustrades (10.10.4 toughened PVB), fully concealed sub-floor base-shoe profile, topped with ultra-slim 15x15mm satin bronze architectural cap rail"
      },
      "photometric_lighting": {
        "facade_illumination": {
          "luminaire_type": "Concealed linear IP67 LED grazing extrusions beneath cantilevered balcony soffits",
          "color_temperature_kelvin": 2700,
          "cri_ra": 96,
          "cri_r9": 92,
          "luminous_flux": "850 lumens/meter, quadratic inverse-square falloff grazing matte white slab soffit"
        },
        "interior_luminance_bleed": {
          "scene_activity": "Subdued architectural evening lighting visible through floor-to-ceiling glass in select penthouses",
          "color_temperature_kelvin": 2700,
          "average_lux_level": 120,
          "exposure_ratio": "Exterior ambient EV 8.2 vs Interior EV 7.4 (perfectly balanced dual-zone luminance, zero blown-out window highlights)"
        }
      },
      "surface_materials": {
        "uhpc_slab_fascia": {
          "albedo_rgb": [0.88, 0.87, 0.85],
          "pbr_roughness": 0.44,
          "specular_ior": 1.52,
          "normal_detail": "Fine mineral stippling, cast UHPC surface tension porosity < 0.2mm"
        },
        "anodized_bronze_aluminum": {
          "albedo_rgb": [0.24, 0.21, 0.18],
          "pbr_roughness": 0.28,
          "pbr_metalness": 0.88,
          "specular_ior": 2.45,
          "normal_detail": "Subtle directional extrusion grain, micro-anodized oxide layer"
        },
        "starphire_glass": {
          "transmission_color": [0.99, 0.99, 1.00],
          "pbr_roughness": 0.003,
          "specular_ior": 1.517,
          "dispersion_abbe_number": 64.2
        }
      },
      "negative_prompt": "CGI glare, artificial neon bloom, oversaturated sky, blown-out window highlights, crushed shadows, converging vertical lines, camera tilt, keystoning, fisheye curvature, low-resolution textures, cartoonish yacht models, floating objects, cluttered scene, stock photo watermark, unrealistic plastic shine, noisy high-ISO grain.",
      "compiled_prompt_string": "Architectural exterior photograph of a sculptural luxury residential tower at blue hour twilight, Phase One IQ4 150MP, Rodenstock HR Digaron-W 32mm f/4.0, f/8.0, ISO 64, 1/8s, +10mm vertical shift, zero keystoning, 90-degree plumb vertical lines. Asymmetric 16:9 composition, tower mass occupying left third, right two-thirds negative space showing serene marina basin and nautical horizon. Curvilinear cantilevered UHPC off-white balcony slabs with 350mm edges, Low-Iron Starphire insulated structural glass curtain wall, anodized dark bronze C34 aluminum mullions. Concealed 2700K 96 CRI linear LED soffit grazing light. Nautical civil twilight at -4.5 deg solar elevation, deep 9800K ultramarine sky dome, calm seawater with subtle reflections of moored sailing yachts and distant coastline streetlamps. Unedited 16-bit linear RAW, zero AI artifacts, no blown highlights."
    },
    {
      "scene_id": "SCENE_02_FURNISHED_PENTHOUSE_SALON",
      "scene_title": "14th Floor Luxury Penthouse Living Room - Furnished Modern Luxury Interior",
      "spatial_composition": {
        "aspect_ratio": "16:9",
        "framing_type": "One-point axial interior architectural perspective",
        "camera_height": "145.0 cm above finished marble floor level (precise eye-level datum)",
        "camera_alignment": "Frontal orientation looking through the great room towards the full-height sliding glass envelope and terrace",
        "vertical_convergence": "0.00 deg (absolute vertical parallelism across all columns, millwork reveals, and window frames)",
        "symmetry_balance": "Strict structural frame symmetry with refined asymmetrical organic furniture arrangement",
        "horizon_line_position": "Lower 40% of the frame, continuous through panoramic terrace glass showing identical Scene 1 twilight marina"
      },
      "camera_optics": {
        "camera_system": "Phase One IQ4 150MP Medium Format Technical Camera",
        "sensor_dimensions_mm": "53.4 x 40.0",
        "lens_model": "Rodenstock HR Digaron-W 28mm f/4.5",
        "focal_length_35mm_equiv": "21.5mm architectural wide angle",
        "optical_movements": {
          "vertical_rise_shift_mm": "+5.0mm (optical correction of ceiling/floor distribution)",
          "lateral_shift_mm": "0.0",
          "tilt_angle_deg": "0.00"
        },
        "exposure_settings": {
          "aperture": "f/8.0 (pin-sharp focal depth from 1.2m foreground travertine table to infinity horizon)",
          "shutter_speed": "Dual bracket blend: Interior 1/2s, Exterior Twilight 1/8s",
          "iso": "64 base native ISO",
          "exposure_balance": "EV interior 7.8 vs EV exterior 8.1 (natural photometric equilibrium, zero clipped whites, uncompressed RAW dynamic range)"
        }
      },
      "environment_atmosphere": {
        "time_of_day": "Civil Twilight Blue Hour (sun at -4.5 deg, identical to Scene 1)",
        "exterior_view_through_glazing": "Panoramic 14th-floor vista over the calm marina basin, moored sailing yachts with soft anchor mast lights, distant coastal boulevard lights, and deep 9800K indigo sky dome"
      },
      "architectural_envelope": {
        "ceiling_height_clear": "3.40 meters",
        "ceiling_design": "Monolithic seamless acoustic gypsum ceiling in ultra-matte chalk white (NCS S 0500-N) with a continuous 25x25mm perimeter negative reveal (shadow gap) separating ceiling from wall surfaces",
        "glazing_system": "Schuco ASE 80.HI slimline sliding patio door system, flush zero-threshold floor transition, 35mm ultra-slim interlock profile, anodized dark bronze finish",
        "terrace_balustrade": "21.52mm laminated Low-Iron Starphire structural glass balustrade with fully submerged base channel, unobstructed horizon view"
      },
      "photometric_lighting": {
        "ambient_cove": {
          "fixture": "Concealed architectural ceiling cove perimeter lighting",
          "color_temperature_kelvin": 2700,
          "cri_ra": 98,
          "cri_r9": 94,
          "tm30_rf": 95,
          "tm30_rg": 101,
          "light_distribution": "Indirect diffused wash grazing down smoked oak and micro-cement surfaces (220 lux ambient on floor plane)"
        },
        "accent_spotlights": {
          "fixture": "Trimless miniature recessed downlights (Delta Light / Lucifer Lighting style)",
          "color_temperature_kelvin": 2400,
          "beam_angle_deg": 15,
          "glare_control": "Deep 40-degree honeycomb snoot louvers (zero lens flare, zero visible source glare)",
          "illumination_target": "Focused pools of light highlighting the natural texture of the travertine coffee table and wool rug"
        },
        "exterior_twilight_bleed": "Cool 9800K diffuse natural photons spilling across the terrace deck and outer perimeter of the honed marble floor"
      },
      "surface_materials": {
        "floor": {
          "material_name": "Honed Fior di Bosco Italian Marble",
          "slab_format": "1200 x 2400 x 20 mm bookmatched slabs, 1.5mm rectified joints grouted with matched epoxy",
          "visual_character": "Deep warm charcoal-grey background with subtle dendritic milky-white calcite veining and amber mineral traces",
          "pbr_roughness": 0.20,
          "specular_ior": 1.54,
          "specular_sheen": "Honed satin matte finish, broad soft specular reflection, zero mirror glare"
        },
        "feature_wall_millwork": {
          "material_name": "Rift-Cut European Smoked White Oak (Quercus robur)",
          "construction": "Full-height vertical architectural panels with 6mm recessed blackened bronze reveals",
          "finish": "Natural ultra-matte hardwax bio-oil, wire-brushed open-pore texture",
          "pbr_roughness": 0.62,
          "specular_ior": 1.48
        },
        "structural_column": {
          "finish": "Hand-troweled lime-based architectural micro-cement (Marmorino)",
          "color": "Muted warm greige-stone",
          "pbr_roughness": 0.72,
          "specular_ior": 1.50
        }
      },
      "interior_elements": {
        "lounge_sofa": {
          "typology": "Bespoke low-profile modular sectional sofa",
          "upholstery": "Heavy textured cream bouclé virgin wool (Pierre Frey / Dedar Karakorum style)",
          "fiber_properties": "Visible three-dimensional looped yarn micro-weave, subtle subsurface scattering (SSS 0.12), soft tactile texture",
          "pbr_roughness": 0.86,
          "albedo_color": [0.91, 0.89, 0.85]
        },
        "coffee_table": {
          "typology": "Monolithic low-profile rectilinear table",
          "material": "Roman Silver Travertine (cross-cut, unpolished matte honed)",
          "tactile_detail": "Naturally open unfilled cavernous pores (0.5 to 2.0 mm diameter), stratified silvery beige-cream sediment layers",
          "pbr_roughness": 0.65,
          "specular_ior": 1.55
        },
        "area_rug": {
          "material": "Hand-knotted un-dyed New Zealand wool",
          "texture": "Low-pile cut-and-loop construction in warm oatmeal greige, 16mm depth, visible artisanal edge binding",
          "pbr_roughness": 0.92
        }
      },
      "negative_prompt": "Glossy mirror floor reflections, blown-out ceiling lights, oversaturated orange lighting, plastic furniture look, exaggerated depth of field blur, CGI sheen, crooked verticals, keystoning, camera tilt, cluttered decoration, gaudy gold decor, neon LED strips, cheap fabric textures, AI artifacts.",
      "compiled_prompt_string": "Architectural interior photograph of a 14th-floor luxury penthouse living room at blue hour twilight, Phase One IQ4 150MP, Rodenstock HR Digaron-W 28mm f/4.5, f/8.0, ISO 64, +5mm vertical shift, zero keystoning, 90-degree plumb vertical lines. One-point axial perspective at 145cm eye height looking through the room toward floor-to-ceiling Schuco sliding glass doors and terrace. Honed Fior di Bosco charcoal marble floor with subtle white veins and satin sheen, rift-cut European smoked oak wall paneling, low-profile modular sofa in dense cream bouclé wool, unpolished Roman Silver Travertine coffee table with natural open pores. Concealed 2700K 98 CRI ceiling cove lighting and snooted 2400K accent downlights. Through the panoramic glass, identical nautical civil twilight marina horizon with deep 9800K indigo sky, moored yachts, and distant shoreline lights. Perfectly balanced interior-exterior exposure, unedited 16-bit linear RAW, zero AI artifacts."
    },
    {
      "scene_id": "SCENE_03_RAW_SHELL_AND_CORE",
      "scene_title": "14th Floor Raw Shell & Core Unfinished Penthouse - Structural Before-State",
      "spatial_composition": {
        "aspect_ratio": "16:9",
        "framing_type": "One-point axial interior architectural perspective (EXACT 1:1 REPLICATION OF SCENE 2)",
        "tripod_registration": {
          "x_coordinate": "0.000m (identical spatial datum to Scene 2)",
          "y_coordinate": "0.000m (identical spatial datum to Scene 2)",
          "z_elevation": "145.0 cm above structural concrete slab datum (calibrated to compensate for 100mm future floor package: 70mm screed + 20mm marble + 10mm adhesive, matching Scene 2 framing to the pixel)"
        },
        "camera_alignment": "Frontal orientation looking directly through the raw concrete envelope toward the identical panoramic terrace opening and the identical blue hour marina horizon",
        "vertical_convergence": "0.00 deg (absolute vertical parallelism across all concrete shear walls, columns, and rough window openings)",
        "horizon_line_position": "Identical lower 40% of the frame (pixel-perfect alignment with Scene 2 for interactive before/after slider comparison)"
      },
      "camera_optics": {
        "camera_system": "Phase One IQ4 150MP Medium Format Technical Camera",
        "sensor_dimensions_mm": "53.4 x 40.0",
        "lens_model": "Rodenstock HR Digaron-W 28mm f/4.5",
        "focal_length_35mm_equiv": "21.5mm architectural wide angle",
        "optical_movements": {
          "vertical_rise_shift_mm": "+5.0mm (identical to Scene 2)",
          "lateral_shift_mm": "0.0",
          "tilt_angle_deg": "0.00"
        },
        "exposure_settings": {
          "aperture": "f/8.0",
          "shutter_speed": "1/4 second (single bracket capture with high dynamic range)",
          "iso": "64 base native ISO",
          "exposure_balance": "Natural ambient balance between cool exterior twilight and internal task lighting"
        }
      },
      "environment_atmosphere": {
        "time_of_day": "Civil Twilight Blue Hour (sun at -4.5 deg, identical to Scene 1 and Scene 2)",
        "exterior_view_through_glazing": "EXACT SAME panoramic vista: calm marina basin, moored sailing yachts with mast lights, distant shoreline lights, and 9800K deep blue sky dome"
      },
      "construction_state": {
        "handover_phase": "Clean Architectural Shell & Core Handover (ready for interior architectural fit-out)",
        "site_hygiene": "Professional clean condition: zero construction rubble, zero debris heaps, clean-swept concrete surfaces, fully compliant with European site standards"
      },
      "architectural_envelope": {
        "ceiling_soffit": {
          "material": "Cast-in-place reinforced structural concrete (C35/45 fair-faced finish)",
          "formwork_imprint": "Modular 1220 x 2440 mm grid impressions of phenolic film-faced plywood panels with crisp joints and fine concrete bleed lines",
          "tie_rod_holes": "Regularly spaced circular D22mm tie-rod cone holes, sealed with flush recess cement mortar plugs seated 15mm deep",
          "surface_character": "Subtle light-grey hydration mottling, minor scattered air entrapment bugholes (< 2mm diameter), raw chamfered edges",
          "pbr_roughness": 0.76,
          "specular_ior": 1.53
        },
        "structural_columns_and_walls": {
          "geometry": "Massive rectangular fair-faced concrete shear column on the right edge (400 x 900 mm)",
          "edges": "Sharp 15mm chamfered edges formed by triangular timber fillets",
          "texture": "Matte mineral concrete surface, subtle aggregate shadow patterns from vibratory consolidation",
          "pbr_roughness": 0.80,
          "specular_ior": 1.52
        },
        "floor_slab": {
          "material": "Monolithic sand-cement leveling screed subfloor",
          "surface_character": "Dry matte grey aggregate texture, screed float swirl marks, 3mm wide contraction relief saw-cuts dividing the bay, faint white calcium efflorescence bloom near terrace threshold",
          "layout_markings": "Crisp red and blue chalk snap lines on screed floor indicating future interior partition drywall locations",
          "pbr_roughness": 0.88,
          "specular_ior": 1.48
        },
        "mep_rough_in": {
          "conduits": "Neat bundles of flexible corrugated PVC conduits (flame-retardant orange Ø25mm for high-voltage power, light grey Ø20mm for building automation) dropping cleanly 50cm from pre-cast ceiling sleeves, neatly trimmed and coiled ready for junction boxes",
          "cable_tray": "Galvanized perforated steel cable tray suspended high along the back core wall",
          "earthing": "Visible braided copper grounding cable loop rising through floor sleeve"
        },
        "glazing_installation": {
          "frames": "Installed Schuco/Reynaers dark bronze aluminum sliding window frames, mechanically shimmed and bolted to concrete reveals with structural steel anchor brackets",
          "protective_film": "Original low-tack UV-resistant polyethylene blue protective tape adhering to aluminum profiles, partially peeled back and torn at corners revealing pristine dark bronze beneath",
          "glass_panes": "Pristine Low-Iron Starphire double glazed units bearing circular suction-cup handling rings and white grease-pencil quality control marks ('QC PASS 14-A', 'CE EN-12150')"
        }
      },
      "photometric_lighting": {
        "exterior_natural_light": "Deep 9800K cobalt twilight daylight flooding through the panoramic terrace opening, naturally illuminating the concrete textures with cool directional light",
        "task_worklight": {
          "fixture": "Single industrial heavy-duty dual-head LED site worklight on an adjustable yellow steel tripod positioned in the mid-left zone",
          "color_temperature_kelvin": 4000,
          "cri_ra": 80,
          "luminous_flux": "8000 lumens, casting authentic crisp geometric shadows across the screed floor and accentuating the phenolic concrete ceiling grain"
        }
      },
      "negative_prompt": "Finished plasterboard, paint, luxury furnishings, ceiling panels, construction garbage, rubble heaps, broken bricks, mud, water puddles, post-apocalyptic ruins, graffiti, dust storm, motion blur, tilted horizon, lens distortion, fake CGI lighting, misaligned perspective compared to Scene 2.",
      "compiled_prompt_string": "Architectural interior photograph of an unfinished 14th-floor raw shell and core penthouse at blue hour twilight, Phase One IQ4 150MP, Rodenstock HR Digaron-W 28mm f/4.5, f/8.0, ISO 64, +5mm vertical shift, zero keystoning, 90-degree plumb vertical lines. One-point axial perspective at 145cm eye height with EXACT spatial registration and horizon matching Scene 2. Exposed fair-faced C35/45 concrete ceiling slab with 1220x2440mm phenolic plywood formwork grid, sealed D22mm tie-rod cone holes, raw concrete shear columns with 15mm chamfered edges. Unfinished sand-cement screed floor with dry aggregate texture, contraction joints, and blue/red chalk snap layout lines. Coiled orange and grey flexible PVC electrical conduits hanging from ceiling sleeves. Dark bronze aluminum window frames with peeling blue protective tape and QC grease-pencil marks on Starphire glass. 4000K LED site task light on yellow tripod casting long shadows. Through the panoramic glass opening, the EXACT SAME nautical civil twilight marina horizon with deep 9800K indigo sky and yacht lights. Clean professional jobsite, unedited 16-bit linear RAW, zero AI artifacts."
    },
    {
      "scene_id": "SCENE_04_JAPANDI_ORGANIC_TRAVERTINE",
      "scene_title": "14th Floor Japandi / Organic Travertine Alternative Interior - Wabi-Sabi Luxury",
      "spatial_composition": {
        "aspect_ratio": "16:9",
        "framing_type": "One-point axial interior architectural perspective with organic asymmetrical balance",
        "camera_height": "145.0 cm above finished timber floor level",
        "camera_alignment": "Frontal orientation looking through the great room towards the panoramic terrace opening and the identical twilight marina horizon",
        "vertical_convergence": "0.00 deg (absolute vertical parallelism across oak slats, plaster walls, and window jambs)",
        "compositional_ethos": "Wabi-sabi architectural discipline: spaciousness, intentional negative breathing room (Ma 間), grounding horizontal plinths, and tactile natural craftsmanship"
      },
      "camera_optics": {
        "camera_system": "Phase One IQ4 150MP Medium Format Technical Camera",
        "sensor_dimensions_mm": "53.4 x 40.0",
        "lens_model": "Rodenstock HR Digaron-W 28mm f/4.5",
        "focal_length_35mm_equiv": "21.5mm architectural wide angle",
        "optical_movements": {
          "vertical_rise_shift_mm": "+5.0mm vertical shift",
          "lateral_shift_mm": "0.0",
          "tilt_angle_deg": "0.00"
        },
        "exposure_settings": {
          "aperture": "f/8.0",
          "shutter_speed": "Dual bracket blend: Interior 1/2s, Exterior Twilight 1/8s",
          "iso": "64 base native ISO",
          "exposure_balance": "Harmonious chromatic contrast: cool 9800K exterior vastness vs warm 2400K interior tactile cocoon"
        }
      },
      "environment_atmosphere": {
        "time_of_day": "Civil Twilight Blue Hour (sun at -4.5 deg, identical to Scene 1, 2, and 3)",
        "exterior_view_through_glazing": "Identical panoramic marina horizon: calm seawater, moored yachts, distant town shoreline lights, deep indigo sky dome"
      },
      "architectural_envelope": {
        "walls": {
          "material": "Hand-applied natural Roman lime plaster (Marmorino / Tadelakt)",
          "composition": "Slaked lime, fine Carrara marble dust, and natural chalk pigments",
          "texture": "Subtle organic float-trowel movements, soft velvety light-absorbing matte finish",
          "color": "Muted warm alabaster / bone white (NCS S 0603-Y20R)",
          "pbr_roughness": 0.74,
          "specular_ior": 1.50
        },
        "ceiling": {
          "finish": "Seamless monolithic acoustic plasterboard with 20mm perimeter negative shadow reveal",
          "color": "Ultra-matte chalk white (2% specular sheen)"
        },
        "spatial_partition": {
          "structure": "Floor-to-ceiling vertical timber slatted screen (Koshi lattice-inspired)",
          "material": "Quarter-sawn solid European white oak (battens 28 x 45 mm, spaced 22 mm apart)",
          "finish": "Natural zero-sheen clear bio-oil, smooth wire-brushed grain",
          "pbr_roughness": 0.54
        },
        "glazing_system": "Schuco slimline sliding doors with recessed threshold and anodized dark bronze profiles"
      },
      "photometric_lighting": {
        "sculptural_paper_lantern": {
          "luminaire": "Authentic Isamu Noguchi Akari 10A / 33N style sculptural washi paper floor lantern",
          "construction": "Handcrafted Japanese Mino washi mulberry paper over bamboo ribbing on delicate black enameled wire legs",
          "color_temperature_kelvin": 2400,
          "cri_ra": 98,
          "luminous_flux": "180 lumens, radiating a soft, organic volumetric warm glow with subtle fiber shadowing",
          "subsurface_scattering": "Mean free path 3.5mm, translucent organic paper diffusion"
        },
        "indirect_cove": {
          "color_temperature_kelvin": 2700,
          "cri_ra": 98,
          "dimming_level": "20% architectural evening scene, producing an 80-lux soft ambient wash grazing down lime plaster walls"
        },
        "fireplace_flame": {
          "type": "Integrated linear clean-burning bioethanol ribbon burner",
          "dimensions": "800mm length x 80mm height silent flickering flame",
          "color_temperature_kelvin": 1800,
          "effect": "Casting warm flickering specular highlights onto the open pores of the travertine plinth"
        }
      },
      "surface_materials": {
        "flooring": {
          "material_name": "Wide-Plank European White Oak Flooring",
          "plank_dimensions": "280mm wide x 2400mm long x 20mm engineered planks",
          "character": "Prime architectural grade with minimal small knots, micro-beveled 4-sided edge, wire-brushed open-pore grain",
          "finish": "Natural ultra-matte invisible hardwax oil (0% plastic sheen)",
          "pbr_roughness": 0.52,
          "specular_ior": 1.49
        },
        "fireplace_and_plinth": {
          "material_name": "Roman Silver Travertine",
          "fabrication": "Monolithic low-profile horizontal bench and fireplace hearth",
          "tactile_treatment": "Honed unfilled satin top surface contrasted with raw hand-chiseled split-face edges, naturally open cavernous voids (1.0 to 3.0 mm deep)",
          "pbr_roughness": 0.62,
          "specular_ior": 1.55
        }
      },
      "interior_elements": {
        "platform_seating": {
          "structure": "Low-slung minimalist solid white oak platform bench with exposed mortise and tenon joinery",
          "cushions": "Deep boxed cushions upholstered in heavy unbleached Belgian linen (flax weave, slubbed yarn imperfections, oat-beige tone)",
          "pbr_roughness": 0.84,
          "albedo_color": [0.88, 0.85, 0.80]
        },
        "coffee_table_and_art": {
          "table": "Low organic solid white oak slab table with soft rounded edges",
          "objects": "Single handcrafted coarse black Raku ceramic tea bowl with fine crazing glaze, and a solitary gnarled dried black pine branch (Pinus thunbergii) set in an unglazed Bizen stoneware vase"
        }
      },
      "negative_prompt": "High-gloss lacquered surfaces, polished marble shine, vibrant saturated colors, shiny chrome, modern metallic clutter, flashy neon LED strips, noisy trinkets, cheap synthetic textiles, CGI plastic sheen, blown-out luminaires, harsh hard shadows, oversaturated blue sky, perspective keystoning, camera tilt, stock render look.",
      "compiled_prompt_string": "Architectural interior photograph of a 14th-floor Japandi penthouse living room at blue hour twilight, Phase One IQ4 150MP, Rodenstock HR Digaron-W 28mm f/4.5, f/8.0, ISO 64, +5mm vertical shift, zero keystoning, 90-degree plumb vertical lines. One-point axial perspective at 145cm eye height looking through the room toward panoramic sliding glass doors and terrace. Hand-applied warm off-white Roman lime plaster (Marmorino) walls, floor-to-ceiling vertical slatted white oak screen, wide-plank 280mm European white oak floor. Monolithic Roman Silver Travertine fireplace plinth with natural open pores and integrated linear bioethanol flame. Low-slung solid oak platform sofa with heavy unbleached oat Belgian linen cushions. Sculptural Isamu Noguchi Akari washi paper floor lantern radiating a warm 2400K organic glow. Coarse black Raku ceramic bowl and dried pine branch in unglazed stoneware vase. Through the glass, the identical nautical civil twilight marina horizon with deep 9800K indigo sky and yacht lights. Unedited 16-bit linear RAW, zero AI artifacts, wabi-sabi luxury."
    }
  ]
}
```

---

## 3. Kullanıcıya Yönelik Tek Tıkla Kopyalanabilir Prompt Listesi (Compiled Prompts)

### SAHNE 1 (Kule Dış Cephesi):
```text
Architectural exterior photograph of a sculptural luxury residential tower at blue hour twilight, Phase One IQ4 150MP, Rodenstock HR Digaron-W 32mm f/4.0, f/8.0, ISO 64, 1/8s, +10mm vertical shift, zero keystoning, 90-degree plumb vertical lines. Asymmetric 16:9 composition, tower mass occupying left third, right two-thirds negative space showing serene marina basin and nautical horizon. Curvilinear cantilevered UHPC off-white balcony slabs with 350mm edges, Low-Iron Starphire insulated structural glass curtain wall, anodized dark bronze C34 aluminum mullions. Concealed 2700K 96 CRI linear LED soffit grazing light. Nautical civil twilight at -4.5 deg solar elevation, deep 9800K ultramarine sky dome, calm seawater with subtle reflections of moored sailing yachts and distant coastline streetlamps. Unedited 16-bit linear RAW, zero AI artifacts, no blown highlights.
```

### SAHNE 2 (14. Kat Lüks Penthouse Salonu):
```text
Architectural interior photograph of a 14th-floor luxury penthouse living room at blue hour twilight, Phase One IQ4 150MP, Rodenstock HR Digaron-W 28mm f/4.5, f/8.0, ISO 64, +5mm vertical shift, zero keystoning, 90-degree plumb vertical lines. One-point axial perspective at 145cm eye height looking through the room toward floor-to-ceiling Schuco sliding glass doors and terrace. Honed Fior di Bosco charcoal marble floor with subtle white veins and satin sheen, rift-cut European smoked oak wall paneling, low-profile modular sofa in dense cream bouclé wool, unpolished Roman Silver Travertine coffee table with natural open pores. Concealed 2700K 98 CRI ceiling cove lighting and snooted 2400K accent downlights. Through the panoramic glass, identical nautical civil twilight marina horizon with deep 9800K indigo sky, moored yachts, and distant shoreline lights. Perfectly balanced interior-exterior exposure, unedited 16-bit linear RAW, zero AI artifacts.
```

### SAHNE 3 (14. Kat Kaba İnşaat - Shell & Core Before-State):
```text
Architectural interior photograph of an unfinished 14th-floor raw shell and core penthouse at blue hour twilight, Phase One IQ4 150MP, Rodenstock HR Digaron-W 28mm f/4.5, f/8.0, ISO 64, +5mm vertical shift, zero keystoning, 90-degree plumb vertical lines. One-point axial perspective at 145cm eye height with EXACT spatial registration and horizon matching Scene 2. Exposed fair-faced C35/45 concrete ceiling slab with 1220x2440mm phenolic plywood formwork grid, sealed D22mm tie-rod cone holes, raw concrete shear columns with 15mm chamfered edges. Unfinished sand-cement screed floor with dry aggregate texture, contraction joints, and blue/red chalk snap layout lines. Coiled orange and grey flexible PVC electrical conduits hanging from ceiling sleeves. Dark bronze aluminum window frames with peeling blue protective tape and QC grease-pencil marks on Starphire glass. 4000K LED site task light on yellow tripod casting long shadows. Through the panoramic glass opening, the EXACT SAME nautical civil twilight marina horizon with deep 9800K indigo sky and yacht lights. Clean professional jobsite, unedited 16-bit linear RAW, zero AI artifacts.
```

### SAHNE 4 (14. Kat Japandi / Doğal Traverten Alternatif İç Mekan):
```text
Architectural interior photograph of a 14th-floor Japandi penthouse living room at blue hour twilight, Phase One IQ4 150MP, Rodenstock HR Digaron-W 28mm f/4.5, f/8.0, ISO 64, +5mm vertical shift, zero keystoning, 90-degree plumb vertical lines. One-point axial perspective at 145cm eye height looking through the room toward panoramic sliding glass doors and terrace. Hand-applied warm off-white Roman lime plaster (Marmorino) walls, floor-to-ceiling vertical slatted white oak screen, wide-plank 280mm European white oak floor. Monolithic Roman Silver Travertine fireplace plinth with natural open pores and integrated linear bioethanol flame. Low-slung solid oak platform sofa with heavy unbleached oat Belgian linen cushions. Sculptural Isamu Noguchi Akari washi paper floor lantern radiating a warm 2400K organic glow. Coarse black Raku ceramic bowl and dried pine branch in unglazed stoneware vase. Through the glass, the identical nautical civil twilight marina horizon with deep 9800K indigo sky and yacht lights. Unedited 16-bit linear RAW, zero AI artifacts, wabi-sabi luxury.
```
