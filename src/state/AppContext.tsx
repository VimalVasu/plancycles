import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { MasterDB } from '../types';
import { loadMasterDB } from '../utils/loader';

interface AppContextType {
  master: MasterDB | null;
  currentSectionId: string | null;
  loading: boolean;
  error: string | null;
  setMaster: (master: MasterDB) => void;
  setCurrentSectionId: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [master, setMaster] = useState<MasterDB | null>(null);
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMasterDB()
      .then((data) => {
        setMaster(data);
        // Set the first section as current by default
        if (data.sections.length > 0) {
          setCurrentSectionId(data.sections[0].id);
        }
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const value: AppContextType = {
    master,
    currentSectionId,
    loading,
    error,
    setMaster,
    setCurrentSectionId,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}