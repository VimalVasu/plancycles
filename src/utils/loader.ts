import { MasterDB } from '../types';

export async function loadMasterDB(): Promise<MasterDB> {
  const response = await fetch('/data/master.json');
  if (!response.ok) {
    throw new Error(`Failed to load master.json: ${response.statusText}`);
  }
  return response.json();
}