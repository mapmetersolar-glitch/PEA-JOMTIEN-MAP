export interface SheetReader {
  seq: number;
  name: string;
  position: string;
  oldDevice: string;
  newDevice: string;
}

export interface SheetQuota {
  device: string;
  countCycle1: number;
  countCycle20_21: number;
  countCycle28_29: number;
  countTotal: number;
}

export interface SheetPeriodHistory {
  title: string;
  readers: SheetReader[];
}

export interface GoogleSheetData {
  sheetId: string;
  title: string;
  referenceMonth: string;
  lastUpdated: string;
  currentReaders: SheetReader[];
  quotas: SheetQuota[];
  totalSummary: {
    cycle1: number;
    cycle20_21: number;
    cycle28_29: number;
    grandTotal: number;
  };
  history: SheetPeriodHistory[];
}

export const DEFAULT_SHEET_ID = '1Cntab-FZbseWYGqmQlEyKpwGlqXw6xst3Ih5JNicsPQ';
