# PRD: 4-Week Cycle Dashboard (Local) — v3

## 1) Goal

A barebones local dashboard with a left sidebar of sections. Clicking a section shows a 4x7 (4 weeks x Sun–Sat) grid. The grid is empty until a section JSON is uploaded. Uploading JSON for a section binds the dates and populates items for that section only. A master JSON "database" (one giant JSON) stores all sections; per-section uploads rewrite only that section's blob.

## 2) Users & Environment

Single user. Local run via Vite (`npm run dev`). No backend, auth, or styling.

## 3) UI & Interaction

### 3.1 Layout

**Sidebar (left):** list of sections. Initial sections are "Section 1", "Section 2", ...
- Add Section button (appends "Section [n]").
- Delete Section button (removes current section from master JSON).

**Top bar (above calendar):**
- Upload Section JSON → replaces the current section in master JSON.
- Export Master JSON → downloads the entire master JSON.

**Main panel (calendar):**
- Always a 4x7 grid with Sun → Sat headers, Sunday first column.
- If the section has no JSON → show blank grid (no dates/items) and a hint "Upload JSON to bind dates."
- If the section has JSON → show date labels inside each cell and items for that date.

### 3.2 Rendering & Rules

**Multiple items per day:** allowed; render as stacked bullet lines.

**Font sizing:** items render at 12px initially and auto-shrink (down to 8px) to avoid overflow; wrap lines before shrinking; if still overflow, show ... at the end of the last visible line.

**28-cell alignment:**
- The app expects 28 sequential days starting from the first date in the JSON (which should be a Sunday).
- Each entry i (0-based) maps to cell i (row-major, Sun→Sat).
- The expected date for cell i is firstDate + i days.
- If the uploaded entry's date ≠ expected date, render that entry in its cell but paint the date label red (error signal).
- If there are >28 entries, ignore extras beyond the first 28.
- If there are <28 entries, leave the remaining cells blank (with correct expected dates still shown as gray ghost labels).

**Day headers:** hardcoded Sun–Sat.

## 4) Data Model

### 4.1 Master JSON (single file persisted locally)

```json
{
  "sections": [
    {
      "id": "sec-1",
      "name": "Section 1",
      "payload": null
    }
  ],
  "meta": { "version": "v3" }
}
```

- `sections[].id`: stable internal id.
- `sections[].name`: display label.
- `sections[].payload`: the section blob (see 4.2) or null if unbound.

### 4.2 Section JSON (what you UPLOAD for one section)

```json
{
  "name": "Gym",
  "entries": [
    {
      "date": "2025-08-17",
      "items": [
        { "id": "g-1", "label": "Lower: Squat 3x5" },
        { "id": "g-2", "label": "Leg press 3x12" }
      ]
    }
    // ... up to 28 entries total
  ]
}
```

**Notes:**
- `name`: updates the section's display name on upload.
- `entries`: ordered list of per-date buckets. Dates must be ISO YYYY-MM-DD.
- `items[].label`: free text; time is embedded in the label if desired.
- No explicit range is required; the first entry's date anchors the grid.

## 5) Behavior & Persistence

**Startup source of truth:** localStorage (`cycleDashboard.master.v3`) if present; otherwise load a repo file `/data/master.json` (shipped with the app), then persist to localStorage.

**Upload (section-scoped):**
Parse & validate. On success: set `sections[current].payload = uploadedJson`, set `sections[current].name = uploadedJson.name`, write whole master JSON to localStorage.
On error: show simple message; state unchanged.

**Edit UI (optional v3):** inline add/edit/delete items updates payload immediately and persists master JSON.

**Delete section:** removes the section element by id and persists.

## 6) Validation

- JSON parseable.
- `name`: non-empty string.
- `entries`: array length 1–28.
- `entries[i].date`: ISO; if i=0 it should be a Sunday (not enforced—only used for error hinting if mismatched later).
- Duplicate item IDs: keep first, drop subsequent duplicates within the section.
- Any extra fields are preserved but ignored.

## 7) Components (minimal)

- **App** — load/save master JSON; manage currentSectionId.
- **Sidebar** — render sections, add, delete, select.
- **TopBar** — upload current section JSON; export master.
- **Calendar** — 4x7 grid; computes expected date labels; renders entries; highlights mismatches in red.
- **DayCell** — items stack with autoshink.
- **useAutosizeText** — hook to shrink fonts from 12px→8px.

## 8) Acceptance Criteria

- **A1:** With no payload, selecting a section shows an empty 4x7 grid (Sun–Sat) and an upload hint.
- **A2:** Uploading a valid section JSON binds the grid to the first date (assumed Sunday) and renders up to 28 entries in order.
- **A3:** If any entry date ≠ expected, the date label is red in that cell; items still render.
- **A4:** If entries < 28, remaining cells stay blank; if > 28, extras are ignored.
- **A5:** Multiple items per day render; font autoshinks to avoid overflow.
- **A6:** Uploading again for the same section overwrites only that section; other sections untouched.
- **A7:** Deleting a section removes it from the master JSON and survives reload.
- **A8:** Export downloads the current master JSON exactly as in memory.