# tasks.md — Development Task Plan

> **Instruction to Claude Code:** Follow this file *top to bottom*. For each task and subtask you complete, prepend `[x]` to its checkbox. Run the app after each subtask and execute the listed **Tests** before moving on. Keep code barebones with no fancy styling.

---

## 0) Repo Scaffolding & Conventions

* [x] **0.1 Create project**

  * Vite + React + TypeScript app (no backend). Directory layout:

    * `/src` components/hooks/utils
    * `/data/master.json` (seeded master DB file)
    * `/public` for static assets
  * **Tests:** `npm run dev` boots; app renders a blank page.

* [x] **0.2 Add base dependencies**

  * None required beyond React; optional tiny helpers allowed.
  * **Tests:** Build succeeds with no unused packages.

* [x] **0.3 Commit hygiene**

  * Set up ESLint + Prettier defaults (optional).
  * **Tests:** `npm run build` passes.

---

## 1) Data Contracts

* [x] **1.1 Define TypeScript types**

  * `SectionPayload`: `{ name: string; entries: { date: string; items: { id: string; label: string }[] }[] }`
  * `SectionRec`: `{ id: string; name: string; payload: SectionPayload | null }`
  * `MasterDB`: `{ sections: SectionRec[]; meta: { version: 'v3' } }`
  * **Tests:** Types compile; sample objects type-check.

* [x] **1.2 Create `/data/master.json` seed**

  * Minimal content:

    ```json
    { "sections": [ { "id": "sec-1", "name": "Section 1", "payload": null } ], "meta": { "version": "v3" } }
    ```
  * **Tests:** File is accessible via HTTP (dev server) at `/data/master.json`.

---

## 2) App Bootstrapping

* [x] **2.1 App state loader**

  * On startup, **always** fetch `/data/master.json`. Do **not** read localStorage for initial source of truth.
  * Keep in-memory state; allow user to export updated master later.
  * **Tests:** Network tab shows fetch; state reflects file contents.

* [x] **2.2 Global state store**

  * Minimal React Context or Zustand to hold `master: MasterDB` and `currentSectionId`.
  * **Tests:** Changing `currentSectionId` re-renders consumers.

---

## 3) Layout Shell

* [x] **3.1 Sidebar**

  * Render list of sections by `name` (defaults like “Section 1”).
  * Click selects section.
  * Buttons: **Add Section** (append new `{id, name: 'Section N', payload:null}`) and **Delete Section** (remove current).
  * **Tests:** Add/Delete/Select work and update central state.

* [x] **3.2 TopBar**

  * Buttons: **Upload Section JSON**, **Export Master JSON**.
  * **Tests:** Buttons render; clicking opens file chooser / triggers download stub.

* [x] **3.3 Main panel skeleton**

  * Placeholder `Calendar` component renders beneath TopBar.
  * **Tests:** No console errors.

---

## 4) Upload & Validation (Section-scoped)

* [x] **4.1 Implement upload parsing**

  * Accepts a JSON file; parse into `SectionPayload`.
  * Validate:

    * `name` non-empty string.
    * `entries.length` between 1 and 28.
    * Each `date` is ISO `YYYY-MM-DD`.
    * Item IDs: if duplicates within this payload, **keep first and drop subsequent**.
  * **Tests:** Invalid files show error; valid payload passes.

* [x] **4.2 Apply to current section**

  * Set `sections[current].payload = payload` and `sections[current].name = payload.name`.
  * **Tests:** Sidebar label updates to uploaded `name`; state updated only for current section.

---

## 5) Calendar Grid (4×7, Sun→Sat)

* [x] **5.1 Static grid**

  * Always render a 4-row × 7-col grid with headers **Sun, Mon, Tue, Wed, Thu, Fri, Sat** (Sunday first column).
  * **Tests:** With no payload, grid shows headers only and all 28 cells empty with a subtle hint text above (e.g., “Upload JSON to bind dates”).

* [x] **5.2 Date binding from payload**

  * If the selected section has a payload:

    * Let `firstDate = entries[0].date`.
    * For `i in 0..27`, expected date = `firstDate + i days`.
    * Map `entries[i]` to cell `i`. If `entries.length < 28`, remaining cells stay blank. If `entries.length > 28`, ignore extras.
  * **Tests:** With a crafted payload, cell mapping aligns row-major from Sunday.

* [x] **5.3 Date label rendering & errors**

  * Each cell shows a small date label (top-right). If `entries[i].date !== expected`, render the date label **red**; otherwise normal.
  * If there is **no entry** for the cell, **do not** show any date label (cell remains blank as per spec).
  * **Tests:** Provide one mismatched date; verify red label. Provide blank tail; verify empty cells.

* [x] **5.4 Items list & autosize**

  * Render `items[].label` as stacked lines within a cell. Start at **12px**; wrap long labels; shrink as needed down to **8px** to avoid overflow. If still overflow, ellipsize the last visible line.
  * **Tests:** Long labels shrink; multiple items stack without overflow.

---

## 6) Export Master JSON

* [x] **6.1 Implement export**

  * Download the in-memory `master` as `master.json` via `URL.createObjectURL`.
  * **Tests:** File downloads; re-importing it into a fresh dev session reproduces state.

---

## 7) Delete Section

* [x] **7.1 Remove current section**

  * Confirm dialog; on accept, remove by `id`. If list becomes empty, auto-create a new `Section 1` placeholder.
  * **Tests:** Deleting switches selection appropriately; no crashes.

---

## 8) Polishing & QA

* [x] **8.1 Error handling**

  * Non-blocking inline error banner for upload/parse issues.
  * **Tests:** Invalid JSON shows banner; closing banner clears state only if intended.

* [x] **8.2 Minimal accessibility**

  * Buttons have labels; grid cells are focusable; keyboard navigation not required but no traps.
  * **Tests:** Tab order reasonable; no ARIA violations in console.

* [x] **8.3 README & usage**

  * Add `README.md` with run instructions and the **section JSON example**.
  * **Tests:** Teammate can run from scratch successfully.

---

## 9) Non-Goals (ensure not implemented in v3)

* No inline edit UI for items/dates (upload-only for now).
* No localStorage boot-time hydration (startup **always** uses `/data/master.json`).
* No styling framework; no drag-and-drop; no recurrence rules; no time parsing.

---

## 10) Manual Test Scenarios (End-to-End)

* [x] **T1 Basic flow**: Start app → blank grid for Section 1 → Upload valid Gym payload → calendar binds to first Sunday; items render; sidebar renames to Gym → Export master → Restart app (still loads repo file) → Replace `/data/master.json` manually with exported file → Restart → State matches exported.
* [x] **T2 Mismatch & truncation**: Upload payload with one wrong date (not `+i` days) and 30 entries → red date appears at the mismatched cell; only first 28 cells populated.
* [x] **T3 Short payload**: Upload 27-entry payload → last cell remains blank; no ghost date labels.
* [x] **T4 Multiple items/day**: Upload day with 6 long labels → text wraps and shrinks (to ≥8px) without overflow.
* [x] **T5 Sections mgmt**: Add Section 2 → upload distinct payload → switch between sections shows isolated calendars → delete Section 1 → Section 2 remains intact.

---

**Done criteria:** All tasks above are checked `[x]`, app behavior matches PRD v3, and README explains how to prepare and upload a section JSON.
