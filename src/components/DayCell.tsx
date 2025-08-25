import { Entry } from '../types';
import { formatDateForDisplay, isDateMismatch } from '../utils/dateUtils';
import { useEffect, useRef, useState } from 'react';

interface DayCellProps {
  entry?: Entry;
  expectedDate: string;
  cellIndex?: number;
}

export function DayCell({ entry, expectedDate }: DayCellProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState(18); // Much larger base font size

  // Auto-resize text to fit
  useEffect(() => {
    if (!entry || !containerRef.current || entry.items.length === 0) {
      return;
    }

    const container = containerRef.current;
    let currentSize = 18; // Much larger base size
    
    // Try decreasing font size until it fits or reaches minimum
    while (currentSize >= 14) { // Much higher minimum size for better readability
      container.style.fontSize = `${currentSize}px`;
      
      // Check if content overflows
      if (container.scrollHeight <= container.clientHeight) {
        setFontSize(currentSize);
        break;
      }
      
      currentSize -= 1;
    }
    
    if (currentSize < 14) {
      setFontSize(14); // Much higher minimum for readability
    }
  }, [entry]);

  if (!entry) {
    // No entry for this cell - leave completely blank
    return (
      <div style={{ 
        padding: '8px',
        border: '1px solid #ddd',
        backgroundColor: 'white',
        display: 'flex',
        flexDirection: 'column'
      }}>
      </div>
    );
  }

  const hasDateMismatch = isDateMismatch(expectedDate, entry.date);

  return (
    <div style={{ 
      padding: '8px',
      border: '1px solid #ddd',
      backgroundColor: 'white',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Date label */}
      <div style={{
        fontSize: '16px', // Much larger date labels
        color: hasDateMismatch ? 'red' : '#666',
        fontWeight: hasDateMismatch ? 'bold' : 'normal',
        marginBottom: '8px',
        flexShrink: 0
      }}>
        {formatDateForDisplay(entry.date)}
      </div>

      {/* Items */}
      <div 
        ref={containerRef}
        style={{ 
          fontSize: `${fontSize}px`,
          lineHeight: '1.4', // Better line spacing for larger text
          flex: 1,
          overflow: 'hidden'
        }}
      >
        {entry.items.map((item) => (
          <div key={item.id} style={{ marginBottom: '6px' }}>
            • {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}