export type Grade = 'basic' | 'standard' | 'premium' | 'custom';

export interface MaterialOption {
  grade: Grade;
  label: string;
  pricePerSqft: number;
}

export interface WorkItem {
  id: string;
  name: string;
  category: string;
  unit: 'sqft' | 'unit' | 'lnft';
  unitLabel: string;
  materials: MaterialOption[];
  laborPerUnit: number;
}

export interface LineItem {
  workItem: WorkItem;
  quantity: number;
  grade: Grade;
  customPrice?: number;
  notes: string;
}

export interface Estimate {
  title: string;
  clientName: string;
  address: string;
  date: string;
  items: LineItem[];
}
