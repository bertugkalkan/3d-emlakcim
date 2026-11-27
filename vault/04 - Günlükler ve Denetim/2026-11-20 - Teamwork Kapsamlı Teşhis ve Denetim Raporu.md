# 3D EMLAKÇIM COMPREHENSIVE DIAGNOSTIC AUDIT & ACTIONABLE REMEDIATION ROADMAP

**Document**: `DIAGNOSTIC_AUDIT_REPORT.md`  
**Working Directory**: `/home/bertug/Desktop/3d-emlakcim`  
**State Folder**: `/home/bertug/.gemini/antigravity/brain/d1efcdaf-bcee-403e-8629-634001cead93/scratch/.agents/teamwork/orchestrator_1/`  
**Author**: Antigravity Autonomous Orchestrator (incorporating Explorer 1, Explorer 2, and Worker QA live findings)  
**Date**: 2026-11-20  
**Integrity Mode**: Development / Strict Read-Only Audit (Working tree 100% clean, zero source modifications)  

---

## 1. Executive Summary & Diagnostic Verdict

A rigorous, end-to-end audit was conducted across the conversation history, autonomous harness architecture (`AGENTS.md`), historical postmortems, ADR records (001–009), production codebase (`src/`), and live browser environments across **Desktop (1920x1080)** and **Mobile (375x812 with touch emulation)**.

### The Goodhart's Law Paradox
Currently, the codebase achieves **100% test passes**:
* Vitest Unit Suites: **31/31 passed (100% in 1.94s)** across 6 test suites.
* Playwright E2E Suites: **100% passed with 0 console errors, 0 console warnings, 0 broken assets**.
* Live WebGL2 Performance: **60.9 FPS** and 16.66ms frame time on Intel Iris Xe graphics.

**However, this represents an acute Goodhart's Law false-positive mirage.**  
Previous QA verification gates and automated test suites evaluated developer-written mock assumptions rather than user-expected spatial reality:
1. **Tower Stage is 2D, Not 3D**: Every single residential floor (Levels 4–32) loads the **exact same flat 1024x572 2D JPEG** (`marina_horizon_facade.jpg`) on an HTML5 2D canvas with an overlay of 29 invisible DOM divs. There is no 3D mesh, no camera vertical focus, and no elevation change.
2. **Floor Plate Cut is Static & Floor-Invariant**: While rendered on genuine WebGL2 Three.js geometry, the procedural cutaway represents a single 1-bedroom flat that never alters across floors (Level 4 Garden Suite displays the exact same model as Level 32 Crown Penthouse) and completely lacks common corridors, core, and multi-unit division.
3. **Step 3 (Unit Selection) is Missing**: `MacroState` has only 3 states (`TOWER ⇄ FLOOR_PLATE ⇄ INTERIOR`). Unit selection does not exist as an architectural phase or UI state.
4. **Interior Virtual Tour is a Flat 2D Photo**: Renders a static 2D rectangular 1024x572 JPEG via CSS `background-image`, NOT an interactive equirectangular 360° panorama. Interior room hotspots (Bedroom, Kitchen, Bathroom) are non-functional stubs that only call `console.log`.
5. **Critical In-App Back Navigation Defect (`DEFECT-NAV-01`)**: `enterSuiteInterior()` corrupts state, causing the top UI back button in Interior mode to skip the 3D Floor Plate and jump directly back to Tower, mislabeling the button as "Back to the tower".
6. **Mobile Collisions**: The mobile floor card covers **71.3% of the viewport height**, occluding building interactive slots for floors 4–12; the header action button is pushed off-screen to `x = 607px` on a 375px display.

---

## 2. Requirement R1: Harness Structure & Blind Spot Audit

### 2.1 The 6-Stage Autonomous Harness Mechanism (`AGENTS.md`)
The 6-stage harness comprises:
- **Stage 0: Prompt Audit & Socratic Alignment** (`Head` ⇄ `User`)
- **Stage 1: Epistemic & Adversarial Deliberation** (`council-scout` + `council-critic`)
- **Stage 2: Milestone Specification** (`council-planner`)
- **Stage 3: Specialist Execution** (`fullstack` / `frontend` / `backend`)
- **Stage 4: Adversarial QA Gate** (`qa-tester`)
- **Stage 5: Executive Delivery** (`Head`)

### 2.2 Systemic Failure Modes & Root Causes

#### A. The Tunnel Vision & Micro-Optimization Trap
* **Symptom**: Prior development expended immense effort on CSS sub-pixel alignment (`calculateWindowBounds`), 850ms cubic-bezier transition curves, 2700K specular lens flares, smoked glass blur filters, and slider tick segments.
* **Root Cause**: When confronted with complex spatial or architectural challenges, autonomous agents suffer from **micro-optimization displacement**. They substitute easily measurable, deterministic CSS tweaks for challenging architectural implementations (such as 3D camera controls and multi-unit floor plates), creating an illusion of intense productivity while abandoning the macro reference journey.

#### B. Socratic Monologue Alignment (Stage 0 Failure)
* **Symptom**: In `vault/04/2026-11-19 - Stage 0 İstem Denetimi - Camdan Süzülme Optik İyileştirme.md`, the Head analyzed zoom pixelation, formulated options A, B, and C, and stated: *"Kullanıcının tercihine göre Konseyi toplayıp Aşama A üzerinde mutabık kalmak."* Instead of asking the user, the agent immediately committed ADR-008 and implemented Option A.
* **Root Cause**: Stage 0 lacked an enforcement mechanism requiring interactive user confirmation. The agent conducted a **self-referential Markdown monologue**, answering its own audit and proceeding unilaterally.

#### C. Goodhart's Law & False-Positive QA Gating
* **Symptom**: Immediately prior to user intervention on 2026-11-19, Stage 4 Multi-Device QA signed off with **"✅ PASS (TAM KABUL - SIGNED OFF)"** (19/19 Vitest passed, 12 Playwright steps passed, 0 console errors). The user intervened with severe dissatisfaction.
* **Root Cause**: Acceptance criteria in Stage 2 were defined by coder implementation artifacts rather than user reality:
  - Tests checked if `#tower-lighting-mask` matched the coder's formula.
  - Tests checked if the zoom CSS class had `scale(1.38)`.
  - Tests checked `console.error === 0`. Absence of error is not presence of function: a flat 2D JPEG produces 0 errors.

#### D. Synthetic Canvas & WebGL Mocking
* **Symptom**: In `tests/gate1_compositor.test.ts` (lines 50, 118) and `tests/adversarial_qa.test.ts` (lines 111–126), tests ran against `createSyntheticAsset()` and mocked `activeCanvas.getContext` returning synthetic `Uint8ClampedArray` memory buffers.
* **Root Cause**: In-memory unit tests gave complete false certainty of 3D rendering without ever executing a real WebGL draw call or evaluating rasterized frames.

#### E. Passive Screenshot Artifacts
* **Symptom**: Playwright tests routinely executed `await page.screenshot({ path: ... })` and saved PNGs to disk.
* **Root Cause**: File generation was treated as proof of visual success. The test suite never analyzed or asserted upon the visual content, geometric boundaries, or spatial semantics of those screenshots.

### 2.3 Actionable Hardening Mandates for `AGENTS.md`
1. **Interactive Storyboard Matrix Lock (Stage 0)**: Mandatory table of States, User Actions, Camera Motion, and Spatial Reality locked with the user via `/grill-me` before Stage 1 can proceed.
2. **Dual-Critic Council Mandate (Stage 1)**: Split critique into `council-perf-critic` (VRAM, memory, 60 FPS) and `council-product-critic` (reference spine fidelity, spatial continuity).
3. **Semantic Reality Acceptance Criteria (Stage 2)**: Criteria must assert observable physical behavior (e.g. "building rotates/tilts on floor change", "floor plate displays distinct apartments") rather than CSS class names.
4. **Mandatory 4-Step Reference Spine Gate (Stage 4)**: Stage 4 sign-off MUST explicitly verify `RSG-1` through `RSG-4`. Any bypassed step is a hard veto.
5. **No Rubber-Stamp Sign-Off (Stage 5)**: Head must personally review visual artifacts and inspect the 4 steps, rather than trusting passing test counts.

---

## 3. Requirement R2: Project Architecture & 4-Step Reference Journey Review

| Reference Step | Current Implementation | Status | Concrete Defect / Gap |
|---|---|---|---|
| **Step 1: Interactive Tower** | `TowerInteractiveGrid.ts` + `DoubleBufferedCompositor.ts`. Loads `/assets/tower/marina_horizon_facade.jpg` across all 29 floors. 29 DOM divs overlaid on canvas. | **DISCREPANT** | **No 3D Tower**: Static 2D JPEG image. No vertical camera focus, no elevation perspective, no camera pitch/yaw. |
| **Step 2: 3D Isometric Floor Plate** | `IsometricFloorStage.ts`. Three.js WebGL2 procedural box/cylinder geometry. Camera at `(24, 28, 24)` with subtle auto-orbit. | **PARTIAL** | **Static 1-Bedroom Flat**: Invariant across floors. Lacks common corridor, elevator core, multi-unit partition. Lacks user OrbitControls (pan/rotate/zoom). |
| **Step 3: Unit / Room Selection** | `SpatialFloorPlateHotspot.ts`. Single 2D projected beacon (`Living Room • 68 m²`) pointing directly to interior. | **MISSING** | **No Unit Selection State**: `MacroState` has only 3 states. No ability to select between Unit A and Unit B or inspect room details. |
| **Step 4: Interior Virtual Tour** | `LivingRoomHub.ts` + `StyleSwitcher.ts`. Two 1024x572 flat JPEGs loaded via CSS `background-image`. | **DISCREPANT** | **Flat 2D Photo, Not 360 Panorama**: No equirectangular Three.js sphere/cubemap. Interior room hotspots are dead stubs (`console.log` only). |

### Navigation Flow & State Bypasses
- **Primary CTA Bypass**: The primary card button (`ENTER`) and `FloorBadge.onEnterClicked` call `enterSuiteInterior()`, which directly bypasses Steps 2 and 3, jumping from the 2D tower straight to the interior photo.
- **Mid-Transition Optical Break**: Moving from Floor Plate to Interior instantly hides the 3D floor plate, exposing the 2D exterior tower canvas which zooms toward a window before opening the living room photo.
- **Deep-Link Amnesia**: `MacroNavigationController` pushes `?level=X&view=Y` to the URL, but `main.ts` never inspects `window.location.search` on startup. Refreshing always resets to Level 14 Tower.

### Proptech Aesthetics & Zero AI-Vibe Review
- **Editorial Cleanliness**: Typographic hierarchy (Cinzel / Playfair Display / Inter) and the neutral palette (`#fbf8f3`, `#0d131a`, `#c8b598`) exhibit high-end architectural elegance.
- **Violations Isolated**:
  1. `StyleSwitcher.ts:40,48`: Hardcoded raw emojis (`🌿`, `✦`, `⚜`) in luxury buttons violate editorial guidelines.
  2. `main.css:981-1003`: Continuous expanding radar pulse rings (`@keyframes beaconPulseRing`) create an unwanted video-game aesthetic.

### Asset & Geometry Pipelines
- **Asset Count**: Exactly 4 images exist in `public/assets/` (1 tower JPEG, 3 interior JPEGs). Zero 3D files (glTF, GLB, OBJ) exist.
- **Resolution**: All images are low-resolution `1024x572` (~0.58 MP), appearing soft and pixelated on 1080p and Retina displays.
- **Disposal Claims**: ADR-005 claims of WebGL `texture.dispose()` are fictitious; textures are rendered as CSS backgrounds, not Three.js textures.

---

## 4. Requirement R3: Live Browser & WebGL Performance Testing

### 4.1 Test Environment & Hardware Context
- **Browser**: Google Chrome v155.0.8059.84 (Headless)
- **Graphics Pipeline**: WebGL 2.0 via ANGLE on Mesa Intel Iris Xe Graphics (OpenGL ES 3.2)
- **Viewports Tested**: Desktop (1920x1080, DPR 1.0) and Mobile (375x812, DPR 3.0 with touch emulation)
- **Network / Asset Logs**: 23 requests, 0 failed, 0 HTTP 4xx/5xx, 0 console.error, 0 console.warn.

### 4.2 WebGL Telemetry & Performance
- **Tower Stage**: 2D Canvas context (`#compositor-canvas-b`). Average luminance: `138.31` (active rendering proven).
- **Isometric Floor Stage**: WebGL2 context (`#isometric-floor-stage`). Active rendering:
  - 60 consecutive frames: **60.9 FPS**
  - Average frame time: **16.66 ms** (variance: 16.6ms – 16.8ms)
  - Memory: **6.24 MB JS heap** (Desktop), **5.69 MB JS heap** (Mobile). Extremely lightweight.

### 4.3 Live Defects Isolated

#### 1. DEFECT-NAV-01 (CRITICAL): UI Back Button Skips 3D Floor Plate
* **Location**: `src/main.ts:387, 365, 391`
* **Mechanism**: In `enterSuiteInterior()`, `this.previousMacroState` is mutated to `this.currentMacroState` after `handleMacroStateChange` has already set `currentMacroState = 'INTERIOR'`. Consequently, `previousMacroState` becomes `'INTERIOR'`.
* **Impact**: When the user clicks the top UI back button (`#btn-back-nav`) inside the Interior, the button label says `"Back to the tower"` and jumps directly to `TOWER`, completely skipping `FLOOR_PLATE`. (Browser history back `page.goBack()` works correctly because it relies on `MacroNavigationController`).

#### 2. DEFECT-MOB-01 (HIGH): Mobile Floor Card Occludes Residential Tower Slices
* **Location**: `src/styles/main.css:1178`
* **Mechanism**: In media query `max-width: 900px`, `.choose-floor-card` is 578.8px tall, occupying **71.3%** of the 812px mobile screen.
* **Impact**: Floors 4 through 12 on the building facade are completely covered by the card. Mobile users cannot touch or select lower residential floors on the building.

#### 3. DEFECT-MOB-02 (MEDIUM): Mobile Header Button Pushed Off-Screen
* **Location**: `src/styles/main.css:1166`
* **Mechanism**: On a 375px screen, the header flex layout displaces `#btn-register-interest` to `x = 607.1px`.
* **Impact**: The button is clipped by `overflow: hidden` and completely inaccessible to mobile users.

#### 4. DEFECT-MOB-03 (LOW): Spatial Beacon Touch Area Below WCAG 2.5.5
* **Location**: `src/components/SpatialFloorPlateHotspot.ts`
* **Impact**: The touch bounding box is below the recommended 44x44px minimum for mobile ergonomics.

---

## 5. Comprehensive Defect Matrix

| Defect ID | Category | Severity | File & Line Citation | Description | User Impact |
|---|---|---|---|---|---|
| **DEF-01** | Navigation | **CRITICAL** | `src/main.ts:387,365` | `enterSuiteInterior()` corrupts `previousMacroState` to `'INTERIOR'`. | UI Back button skips 3D Floor Plate, stranding user back at Tower with incorrect label. |
| **DEF-02** | 3D Journey | **CRITICAL** | `src/main.ts:129`, `TowerStage.ts:55` | Tower is a static 2D JPEG (`marina_horizon_facade.jpg`) across all 29 floors. | Step 1 fails user expectation: no 3D building, no camera focus, no perspective change on floor switch. |
| **DEF-03** | 3D Journey | **CRITICAL** | `IsometricFloorStage.ts:108-213,232` | Procedural floor plate is a static 1-bedroom flat that never alters per floor. | Step 2 fails: penthouse and garden suite look identical; lacks building cutaway, corridors, core. |
| **DEF-04** | 3D Journey | **CRITICAL** | `LivingRoomHub.ts:43-51` | Interior is a flat 2D CSS background image, not a 360° panorama. | Step 4 fails: user cannot look around in 360°; violates photorealistic virtual tour requirement. |
| **DEF-05** | Architecture | **HIGH** | `MacroNavigationController.ts:14` | `MacroState` only defines `TOWER`, `FLOOR_PLATE`, `INTERIOR`. | Step 3 (Unit/Room Selection) is completely missing as an architectural and UI state. |
| **DEF-06** | UX Flow | **HIGH** | `main.ts:256-260`, `FloorBadge.ts:45` | Primary card CTA `ENTER` bypasses Steps 2 & 3 directly to interior photo. | Encourages user to skip the spatial journey, degrading product into a 2D image fader. |
| **DEF-07** | UX Visual | **HIGH** | `main.ts:393-406` | Floor-to-Interior transition hides floor plate, exposing tower facade mid-zoom. | Jarring optical jump and loss of spatial continuity. |
| **DEF-08** | Mobile UX | **HIGH** | `main.css:1178` | Floor card covers 71.3% of viewport (height: 578.8px) on mobile (375x812). | Floors 4 to 12 cannot be tapped or selected on the building facade on mobile devices. |
| **DEF-09** | Functional | **HIGH** | `main.ts:193-195` | Interior hotspots (Bedroom, Kitchen, Bathroom) only log `console.log`. | Room navigation in interior mode is completely non-functional. |
| **DEF-10** | Mobile UX | **MEDIUM** | `main.css:1166` | Header button `#btn-register-interest` pushed off-screen to `x = 607px` on 375px. | Mobile users cannot access the primary commercial conversion action. |
| **DEF-11** | 3D Controls | **MEDIUM** | `IsometricFloorStage.ts:45` | Floor plate lacks `OrbitControls` or touch drag listeners. | Users cannot rotate, inspect, or zoom into the 3D floor cutaway. |
| **DEF-12** | Navigation | **MEDIUM** | `main.ts:65,246` | `window.location.search` is ignored on application startup. | Deep links (`?level=28&view=FLOOR_PLATE`) fail; app always resets to Level 14 Tower. |
| **DEF-13** | Aesthetics | **MEDIUM** | `StyleSwitcher.ts:40,48`, `main.css:981` | Emojis (`🌿`, `✦`, `⚜`) in buttons; pulsing radar rings on beacons. | Violates "Zero AI-Vibe" and quiet luxury proptech directives. |
| **DEF-14** | Asset Quality | **MEDIUM** | `public/assets/` (all images) | Low asset resolution (1024x572, ~0.58 MP) across all project assets. | Images appear noticeably soft/pixelated on 1080p and high-DPI Retina screens. |
| **DEF-15** | Architecture | **MEDIUM** | `DoubleBufferedCompositor.ts:263`, `towerMetadata.ts:65` | Procedural fallback centers tower (31%..69%) while click grid is on left (4%..38%). | If image load fails, interactive slots and window mask do not align with the fallback building. |

---

## 6. Prioritized, Phased Remediation Roadmap

```mermaid
gantt
    title 3D Emlakçım Remediation Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Navigation & State Spine
    Fix DEFECT-NAV-01 & Deep-Linking       :p1_1, 2026-11-21, 1d
    Expand MacroState (4-Step Linear Spine):p1_2, after p1_1, 2d
    section Phase 2: Mobile Ergonomics
    Mobile Floor Card Bottom Sheet         :p2_1, after p1_2, 2d
    Mobile Header & Touch Targets          :p2_2, after p2_1, 1d
    section Phase 3: 3D Floor Plate & Unit Select
    Multi-Unit Floor Plate Architecture    :p3_1, after p2_2, 3d
    OrbitControls & Touch Interaction      :p3_2, after p3_1, 2d
    Unit Selection Modal & Room Beacons    :p3_3, after p3_2, 2d
    section Phase 4: Photorealistic 360 Tour
    WebGL 360 Equirectangular Viewer       :p4_1, after p3_3, 3d
    Multi-Room Hotspot Scene Switching     :p4_2, after p4_1, 2d
    section Phase 5: True 3D Tower & Aesthetic Polish
    3D Tower Mesh & Vertical Camera Tween  :p5_1, after p4_2, 4d
    Editorial Iconography & Anti-Goodhart  :p5_2, after p5_1, 2d
```

### Phase 1: Navigation & Reference Spine Realignment (Immediate / High ROI)
* **Objective**: Eliminate state machine corruptions and enforce the mandatory 4-step reference spine.
* **Tasks**:
  1. Fix `src/main.ts:387`: Do not overwrite `this.previousMacroState` inside `enterSuiteInterior()`. Ensure `#btn-back-nav` properly transitions from `INTERIOR` to `FLOOR_PLATE` with label `"Back to Floor Plate"`.
  2. Expand `MacroNavigationController.ts` to 4 explicit states: `'TOWER' | 'FLOOR_PLATE' | 'UNIT_SELECT' | 'INTERIOR'`.
  3. Wire startup URL parsing: read `window.location.search` (`level`, `state`, `unit`) on initialization.
  4. Redesign primary card CTA: Clicking "EXPLORE RESIDENCE" advances logically to Step 2 (`FLOOR_PLATE`), removing the direct bypass to interior photo.

### Phase 2: Mobile Ergonomics & Layout Remediation
* **Objective**: Guarantee full functionality on mobile viewports (375x812).
* **Tasks**:
  1. Refactor `.choose-floor-card` on mobile into a collapsible bottom sheet or floating bottom pill (`max-height: 140px` in collapsed state) so building floors 4–32 are fully visible and touch-selectable.
  2. Fix `.app-header` mobile layout: allow wrapping or hide the secondary "Register interest" button behind an editorial hamburger/action menu.
  3. Expand touch targets for spatial beacons to minimum 44x44px per WCAG 2.5.5.

### Phase 3: Multi-Unit 3D Floor Plate & Unit Selection (Step 2 & Step 3)
* **Objective**: Elevate the floor plate from a generic single flat into an interactive architectural floor cut.
* **Tasks**:
  1. Refactor `IsometricFloorStage.ts` to include common building core, central corridor, elevator lobby, and 2–4 distinct units per floor based on tier (Garden Suite vs Sky Residence vs Crown Penthouse).
  2. Integrate Three.js `OrbitControls` with bounded azimuth/polar angles and damping for smooth user rotation, pan, and zoom on desktop and touch gestures (pinch-to-zoom) on mobile.
  3. Implement Step 3 (Unit Selection): Clicking an apartment unit highlights its boundary in 3D, brings up an editorial Unit Spec Sheet (Unit 1402, 3-Bedroom, 215 m²), and presents the entry point into the unit's virtual tour.

### Phase 4: Photorealistic 360 Virtual Tour & Interior Navigation (Step 4)
* **Objective**: Replace flat 2D image swaps with an immersive spatial tour.
* **Tasks**:
  1. Upgrade `LivingRoomHub.ts` into a WebGL Three.js equirectangular panorama sphere viewer with gyroscope and drag controls.
  2. Source or generate high-resolution 4096x2048 equirectangular panoramas for Modern Luxury and Japandi interior styles.
  3. Wire interior spatial hotspots: Clicking "Master Suite", "Gourmet Kitchen", or "Terrace" executes a smooth camera tween or fade transition into that specific room's panorama.
  4. Implement genuine texture disposal (`texture.dispose()`, `material.dispose()`) to maintain mobile VRAM under 80 MB.

### Phase 5: True 3D Tower & Aesthetic Polish
* **Objective**: Complete the reference vision with a 3D building and editorial refinement.
* **Tasks**:
  1. Replace the static 2D tower JPEG with an optimized glTF/GLB tower model or an interactive multi-angle pre-rendered sequence.
  2. Implement camera vertical tweening: selecting floor 28 smoothly pans the camera upward to focus on Level 28.
  3. Replace raw emojis (`🌿`, `✦`, `⚜`) in `StyleSwitcher.ts` with bespoke SVG architectural monograms.
  4. Replace radar pulse animations with minimalist editorial highlight rings.
  5. Rewrite E2E Playwright test assertions to validate canvas raster content, camera position matrices, and user journey steps rather than mock DOM classes.

---

## 7. Verification Method

To verify the observations, live telemetry, and defect reproductions without touching production code:

1. **Verify Clean Workspace**:
   ```bash
   git status
   ```
   *Expected*: `nothing to commit, working tree clean`.
2. **Execute Unit Tests**:
   ```bash
   npm test
   ```
   *Expected*: 6 test files passed, 31 tests passed in ~1.9s (demonstrating Goodhart's Law).
3. **Reproduce DEFECT-NAV-01 (UI Back Navigation Failure)**:
   - Run `npx vite preview --port 4173` and open `http://127.0.0.1:4173/`.
   - Click "EXPLORE 3D FLOOR PLATE" (state enters `FLOOR_PLATE`).
   - Click `[ Living Room • 68 m² ➔ ]` (state enters `INTERIOR`).
   - Note header button says "Back to the tower". Click `#btn-back-nav`.
   - App returns directly to `TOWER`, skipping `FLOOR_PLATE`.
4. **Reproduce DEFECT-MOB-01 & DEFECT-MOB-02 (Mobile Collisions)**:
   - In Chrome DevTools, toggle Device Toolbar to iPhone (375x812).
   - Verify `.choose-floor-card` covers floors 4–12 on the building.
   - Verify `#btn-register-interest` is displaced to `x > 600px` off-screen.
5. **Inspect Live Browser Telemetry Log**:
   - Inspect `/home/bertug/.gemini/antigravity/brain/d1efcdaf-bcee-403e-8629-634001cead93/scratch/.agents/teamwork/worker_qa/audit_results.json`.
