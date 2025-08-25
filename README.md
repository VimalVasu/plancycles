# PlanCycles - 4-Week Cycle Dashboard

A barebones local dashboard for managing 4-week cycles with section-based planning.

## Features

- Local file-based data management (loads from `/data/master.json`)
- Section-based organization with sidebar navigation
- 4×7 calendar grid (Sunday to Saturday)
- JSON upload for section data binding
- Master JSON export functionality
- Date validation with mismatch highlighting
- Auto-resizing text (12px to 8px) for multiple items per day

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will be available at `http://localhost:5173/`

## Usage

1. **Initial State**: The app starts with "Section 1" and an empty calendar grid
2. **Upload Section Data**: Use the "Upload Section JSON" button to bind dates and items to the current section
3. **Navigation**: Use the sidebar to switch between sections, add new sections, or delete existing ones
4. **Export**: Use "Export Master JSON" to download the complete state as a JSON file

## Section JSON Format

Upload a JSON file with this structure for each section:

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
    },
    {
      "date": "2025-08-18",
      "items": [
        { "id": "g-3", "label": "Upper: Bench 3x8" }
      ]
    }
  ]
}
```

### Requirements

- `name`: Non-empty string (updates section name)
- `entries`: Array of 1-28 entries
- `date`: ISO format (YYYY-MM-DD), should start on a Sunday
- `items`: Array with `id` and `label` fields
- Duplicate IDs within a section are automatically removed (first occurrence kept)

### Calendar Behavior

- The first date anchors the 4-week grid starting from Sunday
- Each cell represents one day (28 total cells)
- Red date labels indicate date mismatches
- Missing entries leave cells blank (no ghost dates)
- Text auto-shrinks to fit multiple items per day
- Entries beyond 28 are ignored

## Example Section JSON

```json
{
  "name": "Example Workout Plan",
  "entries": [
    {
      "date": "2025-08-17",
      "items": [
        { "id": "w1", "label": "Warm-up 10min" },
        { "id": "w2", "label": "Squats 3×8" },
        { "id": "w3", "label": "Cool-down stretch" }
      ]
    },
    {
      "date": "2025-08-18",
      "items": [
        { "id": "w4", "label": "Rest day - light walk" }
      ]
    }
  ]
}
```

## Data Storage

- Startup loads from `/data/master.json` (never localStorage)
- All changes kept in memory until exported
- Sections are isolated - uploads only affect current section
- Delete section removes from master data