# Gujarat CGDCR Studio (2017–Dec 2026)

Cross-platform **Web App**, **Android `.apk`**, and **Windows Desktop App** for **Updated General Development Control Regulations (CGDCR), Gujarat**.

## Features Included
- **Plot Compliance Calculator** — D1–D10 authorities (AUDA/AMC, SUDA/SMC, VUDA/VMC, RUDA/RMC, GUDA/GMC, D2–D10), Zones (`R1`–`R3`, `C1`/`C2`/`C4`, `TOZ`, `GM`, `CW`, `I1`/`I2`), Base & Chargeable FSI, Height & Storeys, Margins/Setbacks, Corner Plot dual frontage, Ground Coverage, Common Plot, Parking/EV & Basement Ramps (`Table 13.5`), Staircase (`Reg. 15.9.6`) & Fire NOC checks.
- **Scaled 2D SVG Site Plan Envelope** — live dynamic setback/road/footprint drawing with narrow-plot warnings & PDF snapshot export.
- **Plot Data & Sketch Upload Studio** — deterministic `CSV / JSON / TXT` import (+ sample templates), image & PDF sketch preview (`pdfjs-dist`), built-in zero-key **2-step Scale Calibration & Polygon Tracer** (shoelace area & edge lengths), plus **Optional AI Auto-Read Sketch** (Gemini Vision using your own `sessionStorage`-only API key with mandatory human confirmation).
- **Development-Charge & Jantri Calculator** — synced live with the active plot's area, zone, Max BUA, and Chargeable FSI; active **15 April 2023 Jantri** status, **30% Chargeable FSI** (per 13.04.2023 CGDCR variation, toggleable to 40%/custom), **Stamp Duty (3.5% + 40% surcharge = 4.9%) + Registration (1.0%)** with women-buyer exemption toggle, editable Development Charges (`₹/sq m`), Scrutiny Fee, optional Betterment Levy & NA Conversion Premium.
- **Zone-Wise Negative-List Checker (Nov 25, 2026 Update)** — road-width gated permissible/conditional/prohibited matrix.
- **Searchable Bilingual CGDCR Library (Parts I–III & Definitions)** — instant search, bookmarking & one-click citation copy.
- **Amendment & Notification Timeline (2017 → Dec 2026)** — clearly tagged `In Force`, `Proposed / Draft`, and `Withdrawn` (including Dec 2026 withdrawal of mandatory 2 m commercial staircase rule & Jul/Aug 2026 proposed 12 m bungalow height cap).
- **Full English / ગુજરાતી / Bilingual Support** + **Dual PDF Export Pipeline**:
  - **English Vector PDF** (`jsPDF` + `jspdf-autotable`)
  - **Gujarati & Bilingual PDF** (bundled `Noto Sans Gujarati` + HarfBuzz-shaped A4 HTML → `html2canvas-pro` → `jsPDF`, plus `@media print` vector print-to-PDF)
- **Side-by-Side Comparison** — save and compare up to 3 plots locally (`localStorage`).

## Commands

### 1. Web App
```bash
npm install
npm run dev          # Local dev server on port 5173
npm run test:run     # Vitest unit tests
npm run build        # Type-check + production bundle -> dist/
```

### 2. Android `.apk` (Capacitor)
```bash
npm run build
npx cap add android          # First time only
npx cap sync android
cd android && ./gradlew assembleDebug
# APK output: android/app/build/outputs/apk/debug/app-debug.apk
```

### 3. Windows Desktop App (Electron)
```bash
npm run build
npx electron-builder --win zip dir
# Output: release-desktop/Gujarat CGDCR Studio-1.0.0-win-x64.zip
#         release-desktop/win-unpacked/Gujarat CGDCR Studio.exe
```

## Disclaimer
Pre-design reference only. Verify final FSI, margins, Jantri rates (`garvi.gujarat.gov.in`), and TP scheme schedules with the concerned Gujarat authority / licensed architect (POR) before formal submission.
