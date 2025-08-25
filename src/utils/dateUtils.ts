export function addDays(date: string, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0]; // Return YYYY-MM-DD format
}

export function formatDateForDisplay(date: string): string {
  // Parse the YYYY-MM-DD format manually to avoid timezone issues
  const [, month, day] = date.split('-').map(Number);
  return `${month}/${day}`;
}

export function isDateMismatch(expectedDate: string, actualDate: string): boolean {
  return expectedDate !== actualDate;
}