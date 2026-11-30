export type MeterStatus =
  | '801'
  | '802'
  | '803'
  | '805'
  | '807'
  | '808'
  | '810'
  | 'จดมือ'
  | 'ชำรุด'
  | 'ใหม่';

export type ReadingCycle = '1' | '20-21' | '28-29';

/**
 * Calculates the closest meter reading cycle ('1', '20-21', or '28-29')
 * based on the current calendar date for faster relevant data loading.
 * Example: Day 5 -> '1'
 */
export function getClosestReadingCycle(date: Date = new Date()): ReadingCycle {
  const day = date.getDate();
  const distTo1 = Math.min(Math.abs(day - 1), Math.abs(day - 32));
  const distTo20 = Math.abs(day - 20.5);
  const distTo28 = Math.abs(day - 28.5);

  if (distTo1 <= distTo20 && distTo1 <= distTo28) {
    return '1';
  }
  if (distTo20 <= distTo28) {
    return '20-21';
  }
  return '28-29';
}
export interface MeterCoordinate {
  id: string;
  peaNo: string;
  customerName: string;
  ca: string;
  status: MeterStatus;
  readingCycle: '1' | '20-21' | '28-29';
  lat: number;
  lng: number;
  address: string;
  phone?: string;
  phaseType?: string;
  meterBrand?: string;
  meterSerial?: string;
  transformerId?: string;
  routeSeq?: number;
  lastReading?: number;
  prevReading?: number;
  lastReadDate?: string;
  notes?: string;
}

export const METER_BRANDS = [
  'Mitsubishi',
  'Holley',
  'Secure',
  'Landis+Gyr',
  'EDMI',
  'Kaifa',
  'Waison'
];

export interface StatusConfigItem {
  code: MeterStatus;
  label: string;
  hexColor: string;
  bgTailwind: string;
  dotColor: string;
  textHexColor?: string;
  description: string;
}

export const STATUS_CONFIG: Record<MeterStatus, StatusConfigItem> = {
  'จดมือ': {
    code: 'จดมือ',
    label: 'จดมือ',
    hexColor: '#B25000',
    bgTailwind: 'bg-[#B25000]',
    dotColor: '#B25000',
    description: 'จดบันทึกด้วยมือ (สัญญาณขัดข้อง/เครื่องสแกนไม่รองรับ)'
  },
  'ชำรุด': {
    code: 'ชำรุด',
    label: 'ชำรุด',
    hexColor: '#D32F2F',
    bgTailwind: 'bg-[#D32F2F]',
    dotColor: '#D32F2F',
    description: 'มิเตอร์ชำรุด / หน้าปัดแตก / หยุดหมุน'
  },
  '801': {
    code: '801',
    label: '801',
    hexColor: '#1E88E5',
    bgTailwind: 'bg-[#1E88E5]',
    dotColor: '#1E88E5',
    description: 'เครื่องจดหน่วย 801 (โซนหาดจอมเทียนเหนือ)'
  },
  '802': {
    code: '802',
    label: '802',
    hexColor: '#F5A623',
    bgTailwind: 'bg-[#F5A623]',
    dotColor: '#F5A623',
    description: 'เครื่องจดหน่วย 802 (โซนทัพพระยา-จอมเทียน)'
  },
  '803': {
    code: '803',
    label: '803',
    hexColor: '#009688',
    bgTailwind: 'bg-[#009688]',
    dotColor: '#009688',
    description: 'เครื่องจดหน่วย 803 (โซนวัดบุณย์กัญจนาราม)'
  },
  '805': {
    code: '805',
    label: '805',
    hexColor: '#F57C00',
    bgTailwind: 'bg-[#F57C00]',
    dotColor: '#F57C00',
    description: 'เครื่องจดหน่วย 805 (โซนชัยพฤกษ์ 1-2)'
  },
  '807': {
    code: '807',
    label: '807',
    hexColor: '#7E57C2',
    bgTailwind: 'bg-[#7E57C2]',
    dotColor: '#7E57C2',
    description: 'เครื่องจดหน่วย 807 (โซนเลียบทางรถไฟจอมเทียน)'
  },
  '808': {
    code: '808',
    label: '808',
    hexColor: '#a2e211',
    bgTailwind: 'bg-[#a2e211]',
    dotColor: '#a2e211',
    textHexColor: '#0f172a',
    description: 'เครื่องจดหน่วย 808 (โซนสุขุมวิท-นาจอมเทียน)'
  },
  '810': {
    code: '810',
    label: '810',
    hexColor: '#391c83',
    bgTailwind: 'bg-[#391c83]',
    dotColor: '#391c83',
    description: 'เครื่องจดหน่วย 810 (โซนนาจอมเทียนใต้)'
  },
  'ใหม่': {
    code: 'ใหม่',
    label: 'ใหม่',
    hexColor: '#374151',
    bgTailwind: 'bg-[#374151]',
    dotColor: '#374151',
    description: 'มิเตอร์ติดตั้งใหม่ รอการตรวจรับและเข้าสายจดหน่วย'
  }
};

export const STATUS_LIST: MeterStatus[] = [
  'จดมือ',
  'ชำรุด',
  '801',
  '802',
  '803',
  '805',
  '807',
  '808',
  '810',
  'ใหม่'
];
