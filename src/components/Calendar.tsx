import { useApp } from '../state/AppContext';
import { DayCell } from './DayCell';
import { addDays } from '../utils/dateUtils';

export function Calendar() {
  const { master, currentSectionId } = useApp();

  if (!master || !currentSectionId) return null;

  const currentSection = master.sections.find(s => s.id === currentSectionId);
  const payload = currentSection?.payload;

  const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Calculate grid data
  let gridData: Array<{ entry?: any; expectedDate: string }> = [];
  
  if (payload && payload.entries.length > 0) {
    const firstDate = payload.entries[0].date;
    
    // Create a lookup map for entries by date for efficient searching
    const entriesByDate = new Map();
    payload.entries.forEach(entry => {
      entriesByDate.set(entry.date, entry);
    });
    
    // Create 28 cells, matching entries by date (not by array index)
    for (let i = 0; i < 28; i++) {
      const expectedDate = addDays(firstDate, i);
      const entry = entriesByDate.get(expectedDate);
      
      gridData.push({ entry, expectedDate });
    }
  } else {
    // Empty grid
    for (let i = 0; i < 28; i++) {
      gridData.push({ expectedDate: '' });
    }
  }

  return (
    <div style={{ padding: '20px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {!payload && (
        <div style={{ marginBottom: '20px', color: '#666', fontStyle: 'italic', fontSize: '24px' }}>
          Upload JSON to bind dates
        </div>
      )}
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(7, 1fr)', 
        gridTemplateRows: 'auto repeat(4, 1fr)',
        gap: '2px', 
        flex: 1,
        minHeight: 0 // Important for grid to respect flex container
      }}>
        {/* Headers */}
        {dayHeaders.map(day => (
          <div key={day} style={{ 
            padding: '20px', 
            textAlign: 'center', 
            fontWeight: 'bold',
            fontSize: '22px', // Much larger headers
            backgroundColor: '#f0f0f0',
            border: '1px solid #ddd'
          }}>
            {day}
          </div>
        ))}
        
        {/* Calendar cells - 28 cells (4 weeks) */}
        {gridData.map((cellData, i) => (
          <DayCell
            key={i}
            entry={cellData.entry}
            expectedDate={cellData.expectedDate}
          />
        ))}
      </div>
    </div>
  );
}