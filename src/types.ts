export type Item = {
  id: string;
  label: string;
};

export type Entry = {
  date: string;
  items: Item[];
};

export type SectionPayload = {
  name: string;
  entries: Entry[];
};

export type SectionRec = {
  id: string;
  name: string;
  payload: SectionPayload | null;
};

export type MasterDB = {
  sections: SectionRec[];
  meta: { version: 'v3' };
};