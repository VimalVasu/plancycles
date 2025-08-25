import { SectionPayload } from '../types';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  payload?: SectionPayload;
}

export function validateSectionJSON(data: any): ValidationResult {
  try {
    // Check if it's an object
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      return { isValid: false, error: 'JSON must be an object' };
    }

    // Check name
    if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
      return { isValid: false, error: 'name must be a non-empty string' };
    }

    // Check entries
    if (!Array.isArray(data.entries)) {
      return { isValid: false, error: 'entries must be an array' };
    }

    if (data.entries.length < 1 || data.entries.length > 28) {
      return { isValid: false, error: 'entries must have between 1 and 28 items' };
    }

    // Validate each entry
    for (let i = 0; i < data.entries.length; i++) {
      const entry = data.entries[i];
      
      // Check date format
      if (!entry.date || typeof entry.date !== 'string') {
        return { isValid: false, error: `Entry ${i}: date must be a string` };
      }

      // Check if date is valid ISO format
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(entry.date)) {
        return { isValid: false, error: `Entry ${i}: date must be in YYYY-MM-DD format` };
      }

      // Check if it's a valid date
      const parsedDate = new Date(entry.date);
      if (isNaN(parsedDate.getTime())) {
        return { isValid: false, error: `Entry ${i}: invalid date` };
      }

      // Check items
      if (!Array.isArray(entry.items)) {
        return { isValid: false, error: `Entry ${i}: items must be an array` };
      }

      for (let j = 0; j < entry.items.length; j++) {
        const item = entry.items[j];
        
        if (!item.id || typeof item.id !== 'string') {
          return { isValid: false, error: `Entry ${i}, Item ${j}: id must be a non-empty string` };
        }

        if (!item.label || typeof item.label !== 'string') {
          return { isValid: false, error: `Entry ${i}, Item ${j}: label must be a non-empty string` };
        }
      }
    }

    // Remove duplicate item IDs within this payload
    const cleanedEntries = data.entries.map((entry: any) => ({
      ...entry,
      items: removeDuplicateItems(entry.items)
    }));

    const cleanedPayload: SectionPayload = {
      name: data.name.trim(),
      entries: cleanedEntries
    };

    return { isValid: true, payload: cleanedPayload };

  } catch (error) {
    return { isValid: false, error: `Validation error: ${error instanceof Error ? error.message : 'Unknown error'}` };
  }
}

function removeDuplicateItems(items: any[]): any[] {
  const seen = new Set<string>();
  return items.filter(item => {
    if (seen.has(item.id)) {
      return false; // Skip duplicate
    }
    seen.add(item.id);
    return true;
  });
}