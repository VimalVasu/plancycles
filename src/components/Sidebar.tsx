import { useApp } from '../state/AppContext';
import { MasterDB, SectionRec } from '../types';

export function Sidebar() {
  const { master, currentSectionId, setMaster, setCurrentSectionId } = useApp();

  if (!master) return null;

  const handleSelectSection = (sectionId: string) => {
    setCurrentSectionId(sectionId);
  };

  const handleAddSection = () => {
    const newSectionNum = master.sections.length + 1;
    const newSection: SectionRec = {
      id: `sec-${Date.now()}`, // Simple ID generation
      name: `Section ${newSectionNum}`,
      payload: null,
    };

    const updatedMaster: MasterDB = {
      ...master,
      sections: [...master.sections, newSection],
    };

    setMaster(updatedMaster);
    setCurrentSectionId(newSection.id);
  };

  const handleDeleteSection = () => {
    if (!currentSectionId) return;

    const confirmed = window.confirm('Are you sure you want to delete this section?');
    if (!confirmed) return;

    const updatedSections = master.sections.filter(s => s.id !== currentSectionId);
    
    // If list becomes empty, create a new Section 1
    if (updatedSections.length === 0) {
      const newSection: SectionRec = {
        id: 'sec-1',
        name: 'Section 1',
        payload: null,
      };
      updatedSections.push(newSection);
    }

    const updatedMaster: MasterDB = {
      ...master,
      sections: updatedSections,
    };

    // Update current section to the first one if needed
    const newCurrentId = updatedSections[0].id;
    
    setMaster(updatedMaster);
    setCurrentSectionId(newCurrentId);
  };

  return (
    <div style={{ width: '240px', borderRight: '1px solid #ccc', padding: '15px' }}>
      <h3 style={{ fontSize: '24px', margin: '0 0 20px 0' }}>Sections</h3>
      
      <div style={{ marginBottom: '20px' }}>
        {master.sections.map((section) => (
          <div
            key={section.id}
            style={{
              padding: '12px',
              cursor: 'pointer',
              backgroundColor: section.id === currentSectionId ? '#e0e0e0' : 'transparent',
              borderRadius: '6px',
              marginBottom: '8px',
              fontSize: '18px', // Much larger section names
            }}
            onClick={() => handleSelectSection(section.id)}
          >
            {section.name}
          </div>
        ))}
      </div>

      <div>
        <button 
          onClick={handleAddSection} 
          style={{ 
            marginRight: '10px', 
            marginBottom: '10px',
            padding: '12px 16px',
            fontSize: '16px' // Larger button text
          }}
        >
          Add Section
        </button>
        <br />
        <button 
          onClick={handleDeleteSection} 
          disabled={!currentSectionId}
          style={{
            padding: '12px 16px',
            fontSize: '16px' // Larger button text
          }}
        >
          Delete Section
        </button>
      </div>
    </div>
  );
}