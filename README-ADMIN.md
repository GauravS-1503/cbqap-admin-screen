# EQAS Admin Console (Static)

This is a static admin console you can serve with `npx serve` or any static server.

## Run locally
```bash
cd participant_screens_admin
npx serve
# then open http://localhost:3000/admin/  (or the port shown)
```

## Features
- Manage Enrolments (Tumor Markers, Electrophoresis): filter, add, edit, delete, advance status
- Import Enrolments CSV (columns like: center, program, module, cycle, year, status, email)
- Results Visualization: import results CSVs and see bar/line charts
- Reports: choose center & program, auto-assemble preview, **Generate PDF**, or **Compose Email** (mailto)
- Import/Export JSON (save/load your admin data via localStorage)

Everything runs entirely in the browser (no backend). Data persists in `localStorage`. You can export/import JSON for backups or sharing.
