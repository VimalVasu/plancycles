import { useApp } from '../state/AppContext';
import { validateSectionJSON } from '../utils/validation';
import { useState } from 'react';

export function TopBar() {
  const { master, currentSectionId, setMaster } = useApp();
  const [error, setError] = useState<string | null>(null);
  const [showJSONInput, setShowJSONInput] = useState(false);
  const [jsonInput, setJsonInput] = useState('');

  const handleUploadSectionJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          setError(null);
          const text = await file.text();
          const data = JSON.parse(text);
          
          const validation = validateSectionJSON(data);
          if (!validation.isValid) {
            setError(validation.error || 'Invalid JSON');
            return;
          }

          // Apply to current section
          if (!master || !currentSectionId || !validation.payload) return;

          const updatedSections = master.sections.map(section => {
            if (section.id === currentSectionId) {
              return {
                ...section,
                name: validation.payload!.name,
                payload: validation.payload!
              };
            }
            return section;
          });

          setMaster({
            ...master,
            sections: updatedSections
          });

        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to parse JSON');
        }
      }
    };
    input.click();
  };

  const handleJSONInput = () => {
    try {
      setError(null);
      const data = JSON.parse(jsonInput);
      
      const validation = validateSectionJSON(data);
      if (!validation.isValid) {
        setError(validation.error || 'Invalid JSON');
        return;
      }

      // Apply to current section
      if (!master || !currentSectionId || !validation.payload) return;

      const updatedSections = master.sections.map(section => {
        if (section.id === currentSectionId) {
          return {
            ...section,
            name: validation.payload!.name,
            payload: validation.payload!
          };
        }
        return section;
      });

      setMaster({
        ...master,
        sections: updatedSections
      });

      setShowJSONInput(false);
      setJsonInput('');

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse JSON');
    }
  };

  const handleExportMasterJSON = () => {
    if (!master) return;

    const blob = new Blob([JSON.stringify(master, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'master.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '15px', borderBottom: '1px solid #ccc' }}>
      <div>
        <button 
          onClick={() => setShowJSONInput(!showJSONInput)}
          style={{ 
            marginRight: '15px',
            padding: '12px 20px',
            fontSize: '18px',
            backgroundColor: showJSONInput ? '#007bff' : undefined,
            color: showJSONInput ? 'white' : undefined
          }}
        >
          Input JSON String
        </button>
        <button 
          onClick={handleUploadSectionJSON} 
          style={{ 
            marginRight: '15px',
            padding: '12px 20px',
            fontSize: '18px'
          }}
        >
          Upload Section JSON
        </button>
        <button 
          onClick={handleExportMasterJSON}
          style={{
            padding: '12px 20px',
            fontSize: '18px'
          }}
        >
          Export Master JSON
        </button>
      </div>
      
      {showJSONInput && (
        <div style={{ marginTop: '15px' }}>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder="Paste your JSON string here..."
            style={{
              width: '100%',
              height: '200px',
              padding: '12px',
              fontSize: '14px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              resize: 'vertical'
            }}
          />
          <div style={{ marginTop: '10px' }}>
            <button
              onClick={handleJSONInput}
              style={{
                marginRight: '10px',
                padding: '12px 20px',
                fontSize: '16px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Apply JSON
            </button>
            <button
              onClick={() => {
                setShowJSONInput(false);
                setJsonInput('');
              }}
              style={{
                padding: '12px 20px',
                fontSize: '16px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {error && (
        <div style={{ 
          color: 'red', 
          marginTop: '10px', 
          fontSize: '18px', // Much larger error text
          padding: '12px',
          backgroundColor: '#fee',
          borderRadius: '6px',
          border: '1px solid #fcc'
        }}>
          {error}
          <button 
            onClick={() => setError(null)}
            style={{ 
              marginLeft: '15px', 
              fontSize: '16px',
              padding: '4px 8px'
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}