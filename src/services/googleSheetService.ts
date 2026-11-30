import { GoogleSheetData, SheetReader, SheetQuota, SheetPeriodHistory, DEFAULT_SHEET_ID } from '../types/sheet';
import { MeterCoordinate, MeterStatus, ReadingCycle } from '../types/meter';

export const SHEET_CACHE_KEY = 'pea_jomtien_sheet_cache_v3';
export const SHEET_ID_KEY = 'pea_jomtien_sheet_id_v3';

export const CYCLE_SHEET_TABS: { gid: string; cycle: ReadingCycle; label: string }[] = [
  { gid: '920407970', cycle: '1', label: 'วันที่ 1' },
  { gid: '725282952', cycle: '20-21', label: 'วันที่ 20-21' },
  { gid: '1388650580', cycle: '28-29', label: 'วันที่ 28-29' },
];

const VALID_STATUSES: Set<string> = new Set([
  '801',
  '802',
  '803',
  '805',
  '807',
  '808',
  '810',
  'จดมือ',
  'ชำรุด',
  'ใหม่',
]);

const COORD_LIKE_REGEX = /^-?\d+\.\d+$/;

export interface MeterSyncResult {
  meters: MeterCoordinate[];
  counts: {
    cycle1: number;
    cycle20_21: number;
    cycle28_29: number;
    total: number;
    skippedNoCoord: number;
  };
  syncedAt: string;
}

// Built-in initial baseline matching sheet 1Cntab-FZbseWYGqmQlEyKpwGlqXw6xst3Ih5JNicsPQ (พฤศจิกายน 2026)
export const INITIAL_SHEET_DATA: GoogleSheetData = {
  sheetId: DEFAULT_SHEET_ID,
  title: 'การไฟฟ้าส่วนภูมิภาคจอมเทียน เดือน ก.ค. 2026 ถึง ธ.ค. 2026',
  referenceMonth: 'พฤศจิกายน 2026',
  lastUpdated: '2026-11-29T00:00:00.000Z',
  currentReaders: [
    { seq: 1, name: 'นายอรุณ หอมไม่หาย', position: 'พชง.4', oldDevice: '807', newDevice: '808' },
    { seq: 2, name: 'นายพิชิตชัย สนเสริม', position: 'พชง.3', oldDevice: '808', newDevice: '810' },
    { seq: 3, name: 'นายสิริชัย ประกอบธรรม', position: 'พชง.6', oldDevice: '810', newDevice: '801' },
    { seq: 4, name: 'นายศรุต มะติมุ', position: 'พชง.3', oldDevice: '801', newDevice: '802' },
    { seq: 5, name: 'นายกฤษฎา วงษ์ทิพรัตน์', position: 'พชง.5', oldDevice: '802', newDevice: '803' },
    { seq: 6, name: 'นายปรัชญา ฤทธิรงค์', position: 'ชชง.', oldDevice: '803', newDevice: '805' },
    { seq: 7, name: 'นายอติวิชช์ จันทรินร์', position: 'ชชง.', oldDevice: '805', newDevice: '807' },
  ],
  quotas: [
    { device: '801', countCycle1: 23, countCycle20_21: 18, countCycle28_29: 12, countTotal: 53 },
    { device: '802', countCycle1: 56, countCycle20_21: 17, countCycle28_29: 18, countTotal: 91 },
    { device: '803', countCycle1: 25, countCycle20_21: 42, countCycle28_29: 13, countTotal: 80 },
    { device: '805', countCycle1: 40, countCycle20_21: 13, countCycle28_29: 23, countTotal: 76 },
    { device: '807', countCycle1: 40, countCycle20_21: 24, countCycle28_29: 35, countTotal: 99 },
    { device: '808', countCycle1: 27, countCycle20_21: 12, countCycle28_29: 23, countTotal: 62 },
    { device: '810', countCycle1: 33, countCycle20_21: 8, countCycle28_29: 11, countTotal: 52 },
  ],
  totalSummary: {
    cycle1: 244,
    cycle20_21: 134,
    cycle28_29: 135,
    grandTotal: 513,
  },
  history: [
    {
      title: 'การไฟฟ้าส่วนภูมิภาคจอมเทียน เดือน ก.ย. 2025 ถึง มิ.ย. 2026',
      readers: [
        { seq: 1, name: 'นายอรุณ หอมไม่หาย', position: 'พชง.3', oldDevice: '808', newDevice: '807' },
        { seq: 2, name: 'นายพิชิตชัย สนเสริม', position: 'พชง.3', oldDevice: '810', newDevice: '808' },
        { seq: 3, name: 'นายสิริชัย ประกอบธรรม', position: 'พชง.5', oldDevice: '801', newDevice: '810' },
        { seq: 4, name: 'นายวรพจน์  นามโชติ', position: 'พชง.6', oldDevice: '802', newDevice: '801' },
        { seq: 5, name: 'นายกฤษฎา วงษ์ทิพรัตน์', position: 'พชง.4', oldDevice: '803', newDevice: '802' },
        { seq: 6, name: 'นายปรัชญา ฤทธิรงค์', position: 'ชชง.', oldDevice: '805', newDevice: '803' },
        { seq: 7, name: 'นายกรวิชญ์ สอดกระโทก ', position: 'ชชง.', oldDevice: '807', newDevice: '805' },
      ],
    },
    {
      title: 'การไฟฟ้าส่วนภูมิภาคจอมเทียน เดือน ก.ค. ถึง ก.ย. 2025',
      readers: [
        { seq: 1, name: 'นายอรุณ หอมไม่หาย', position: 'พชง.3', oldDevice: '810', newDevice: '808' },
        { seq: 2, name: 'นายพิชิตชัย สนเสริม', position: 'พชง.3', oldDevice: '801', newDevice: '810' },
        { seq: 3, name: 'นายสิริชัย ประกอบธรรม', position: 'พชง.5', oldDevice: '802', newDevice: '801' },
        { seq: 4, name: 'นายวรพจน์  นามโชติ', position: 'พชง.6', oldDevice: '803', newDevice: '802' },
        { seq: 5, name: 'นายกฤษฎา วงษ์ทิพรัตน์', position: 'พชง.4', oldDevice: '805', newDevice: '803' },
        { seq: 6, name: 'นายปรัชญา ฤทธิรงค์', position: 'ชชง.', oldDevice: '807', newDevice: '805' },
        { seq: 7, name: 'นายอติวิชช์ จันทรินร์', position: 'ชชง.', oldDevice: '808', newDevice: '807' },
      ],
    },
    {
      title: 'การไฟฟ้าส่วนภูมิภาคจอมเทียน เดือน พ.ค. ถึง มิ.ย. 2025',
      readers: [
        { seq: 1, name: 'นายอรุณ หอมไม่หาย', position: 'พชง.3', oldDevice: '801', newDevice: '810' },
        { seq: 2, name: 'นายพิชิตชัย สนเสริม', position: 'พชง.3', oldDevice: '802', newDevice: '801' },
        { seq: 3, name: 'นายสิริชัย ประกอบธรรม', position: 'พชง.5', oldDevice: '803', newDevice: '802' },
        { seq: 4, name: 'นายวรพจน์  นามโชติ', position: 'พชง.6', oldDevice: '805', newDevice: '803' },
        { seq: 5, name: 'นายกฤษฎา วงษ์ทิพรัตน์', position: 'พชง.4', oldDevice: '807', newDevice: '805' },
        { seq: 6, name: 'นายปรัชญา ฤทธิรงค์', position: 'ชชง.', oldDevice: '808', newDevice: '807' },
        { seq: 7, name: 'นายกรวิชญ์ สอดกระโทก ', position: 'ชชง.', oldDevice: '810', newDevice: '808' },
      ],
    },
  ],
};

/**
 * Robust CSV parser that correctly handles escaped quotes, newlines, and unicode Thai characters
 */
export function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [''];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];

    if (c === '"') {
      if (inQuotes && next === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push('');
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && next === '\n') {
        i++;
      }
      lines.push(row.map((s) => s.trim()));
      row = [''];
    } else {
      row[row.length - 1] += c;
    }
  }

  if (row.length > 1 || row[0] !== '') {
    lines.push(row.map((s) => s.trim()));
  }

  return lines;
}

/**
 * Parses raw CSV from สรุปยอด (gid=1826012028) into structured GoogleSheetData model.
 * Handles both `export?format=csv` and `gviz/tq?tqx=out:csv` outputs cleanly.
 */
export function parseSheetCSV(csvText: string, sheetId: string): GoogleSheetData {
  const lines = parseCSV(csvText);

  let title = INITIAL_SHEET_DATA.title;
  let referenceMonth = INITIAL_SHEET_DATA.referenceMonth;

  // Scan top 3 rows for title and reference month
  for (let i = 0; i < Math.min(lines.length, 3); i++) {
    const r = lines[i];
    const foundTitle = r.find((c) => c && c.includes('การไฟฟ้าส่วนภูมิภาคจอมเทียน'));
    if (foundTitle) title = foundTitle;

    const refIndex = r.findIndex((c) => c && c.includes('อ้างอิง'));
    if (refIndex !== -1 && r[refIndex + 1]) {
      referenceMonth = r[refIndex + 1];
    } else {
      const monthCell = r.find((c) => c && /202\d/.test(c) && !c.includes('การไฟฟ้า'));
      if (monthCell) referenceMonth = monthCell;
    }
  }

  const currentReaders: SheetReader[] = [];
  const quotas: SheetQuota[] = [];

  // Scan rows up to row 14 for the first block of readers (1..7) and quota table (801..810)
  for (let i = 1; i < Math.min(lines.length, 15); i++) {
    const row = lines[i];
    if (!row || row.length === 0) continue;

    // Stop before second historical block header
    if (i > 3 && row.some((c) => c && (c.includes('การไฟฟ้าส่วนภูมิภาคจอมเทียน') || c === 'ผู้จดหน่วย'))) {
      break;
    }

    const seq = parseInt(row[0]);
    const name = row[1];
    const position = row[3] || '';
    const oldDevice = row[4] || '';
    const newDevice = row[5] || '';

    if (!isNaN(seq) && seq >= 1 && seq <= 15 && name) {
      currentReaders.push({ seq, name, position, oldDevice, newDevice });
    }

    // Right table columns (device code 801..810)
    const quotaDevice = row[8];
    if (quotaDevice && VALID_STATUSES.has(quotaDevice.trim())) {
      const countCycle1 = parseInt(row[9]) || 0;
      const countCycle20_21 = parseInt(row[10]) || 0;
      const countCycle28_29 = parseInt(row[11]) || 0;
      const countTotal = parseInt(row[12]) || countCycle1 + countCycle20_21 + countCycle28_29;

      quotas.push({
        device: quotaDevice.trim(),
        countCycle1,
        countCycle20_21,
        countCycle28_29,
        countTotal,
      });
    }
  }

  // Summary row (either explicit 'รวม' row or calculated sum from quotas)
  let totalSummary = {
    cycle1: 0,
    cycle20_21: 0,
    cycle28_29: 0,
    grandTotal: 0,
  };

  const totalRow = lines.slice(4, 15).find((r) => r.some((c) => c === 'รวม'));
  if (totalRow) {
    const totalIndex = totalRow.findIndex((c) => c === 'รวม');
    totalSummary = {
      cycle1: parseInt(totalRow[totalIndex + 1]) || 0,
      cycle20_21: parseInt(totalRow[totalIndex + 2]) || 0,
      cycle28_29: parseInt(totalRow[totalIndex + 3]) || 0,
      grandTotal: parseInt(totalRow[totalIndex + 4]) || 0,
    };
  } else if (quotas.length > 0) {
    totalSummary = quotas.reduce(
      (acc, q) => ({
        cycle1: acc.cycle1 + q.countCycle1,
        cycle20_21: acc.cycle20_21 + q.countCycle20_21,
        cycle28_29: acc.cycle28_29 + q.countCycle28_29,
        grandTotal: acc.grandTotal + q.countTotal,
      }),
      { cycle1: 0, cycle20_21: 0, cycle28_29: 0, grandTotal: 0 }
    );
  }

  // Historical periods below row 10
  const history: SheetPeriodHistory[] = [];
  for (let i = 10; i < lines.length; i++) {
    const row = lines[i];
    const titleCell = row.find((c) => c && c.startsWith('การไฟฟ้าส่วนภูมิภาคจอมเทียน'));
    if (titleCell) {
      const periodTitle = titleCell.trim();
      const readers: SheetReader[] = [];

      for (let j = i + 3; j < i + 12 && j < lines.length; j++) {
        const r = lines[j];
        if (!r) continue;
        const seq = parseInt(r[0]);
        const name = r[1];
        const pos = r[3] || '';
        const oldDev = r[4] || '';
        const newDev = r[5] || '';
        if (!isNaN(seq) && name) {
          readers.push({ seq, name, position: pos, oldDevice: oldDev, newDevice: newDev });
        }
      }

      if (readers.length > 0) {
        history.push({ title: periodTitle, readers });
      }
    }
  }

  return {
    sheetId,
    title,
    referenceMonth,
    lastUpdated: new Date().toISOString(),
    currentReaders: currentReaders.length > 0 ? currentReaders : INITIAL_SHEET_DATA.currentReaders,
    quotas: quotas.length > 0 ? quotas : INITIAL_SHEET_DATA.quotas,
    totalSummary: totalSummary.grandTotal > 0 ? totalSummary : INITIAL_SHEET_DATA.totalSummary,
    history: history.length > 0 ? history : INITIAL_SHEET_DATA.history,
  };
}

/**
 * Helper to fetch CSV text from a specific GID tab with fallback between export and gviz
 */
async function fetchTabCSV(sheetId: string, gid: string): Promise<string | null> {
  const urls = [
    `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&gid=${gid}&t=${Date.now()}`,
    `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}&t=${Date.now()}`,
  ];

  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'text/csv, text/plain, */*',
        },
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const text = await response.text();
        if (text && text.trim().length > 20 && !text.trim().startsWith('<!DOCTYPE')) {
          return text;
        }
      }
    } catch (err) {
      console.warn(`Failed fetching gid=${gid} from ${url}:`, err);
    }
  }

  return null;
}

/**
 * Fetch latest summary data (readers + quotas) from Google Sheet tab สรุปยอด (gid=1826012028)
 */
export async function fetchGoogleSheetData(sheetId: string = DEFAULT_SHEET_ID): Promise<GoogleSheetData> {
  const summaryGid = '1826012028';
  // Try export first for summary sheet because it preserves all merged title rows & history headers
  const urls = [
    `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${summaryGid}&t=${Date.now()}`,
    `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&gid=${summaryGid}&t=${Date.now()}`,
  ];

  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'text/csv, text/plain, */*',
        },
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const text = await response.text();
        if (text && (text.includes('ผู้จดหน่วย') || text.includes('จอมเทียน') || text.includes('801'))) {
          const parsed = parseSheetCSV(text, sheetId);
          saveSheetDataToStorage(parsed);
          return parsed;
        }
      }
    } catch (err) {
      console.warn(`Failed fetching summary sheet from ${url}:`, err);
    }
  }

  const cached = loadSheetDataFromStorage();
  if (cached) {
    return cached;
  }

  return INITIAL_SHEET_DATA;
}

/**
 * Fetch ALL meter coordinates from the 3 cycle tabs (วันที่1, วันที่20หรือ21, วันที่28หรือ29)
 */
export async function fetchAllMeterCoordinatesFromSheet(
  sheetId: string = DEFAULT_SHEET_ID
): Promise<MeterSyncResult | null> {
  try {
    const results = await Promise.all(
      CYCLE_SHEET_TABS.map(async (tab) => {
        const csvText = await fetchTabCSV(sheetId, tab.gid);
        return { tab, csvText };
      })
    );

    // Must have fetched at least one tab successfully
    if (results.every((r) => !r.csvText)) {
      return null;
    }

    const meters: MeterCoordinate[] = [];
    let meterCounter = 1;
    let skippedNoCoord = 0;
    const counts = {
      cycle1: 0,
      cycle20_21: 0,
      cycle28_29: 0,
      total: 0,
      skippedNoCoord: 0,
    };

    for (const { tab, csvText } of results) {
      if (!csvText) continue;

      const lines = parseCSV(csvText);
      if (lines.length <= 1) continue;

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i];
        if (!row || !row.some((c) => c.trim() !== '')) continue;

        const coordStr = (row[11] || '').trim();
        if (!coordStr || !coordStr.includes(',')) {
          skippedNoCoord++;
          continue;
        }

        const parts = coordStr.split(',');
        const lat = parseFloat(parts[0].trim());
        const lng = parseFloat(parts[1].trim());
        if (isNaN(lat) || isNaN(lng)) {
          skippedNoCoord++;
          continue;
        }

        const routeCode = (row[2] || '').trim();
        const ca = (row[3] || '').trim();
        const peaNo = (row[4] || '').trim();
        const customerName = (row[5] || '').trim();
        const address = (row[6] || '').trim();
        const rawPhase = (row[7] || '').trim();
        const rawBrand = (row[8] || '').trim();
        const notes = (row[10] || '').trim();
        const roundCol = (row[12] || '').trim();
        const rawStatus = (row[13] || '').trim();

        const phaseType = COORD_LIKE_REGEX.test(rawPhase) ? '' : rawPhase;
        const meterBrand = COORD_LIKE_REGEX.test(rawBrand) ? '' : rawBrand;

        let status: MeterStatus = 'ใหม่';
        if (VALID_STATUSES.has(rawStatus)) {
          status = rawStatus as MeterStatus;
        } else if (VALID_STATUSES.has(roundCol)) {
          status = roundCol as MeterStatus;
        } else if (notes.includes('ชำรุด')) {
          status = 'ชำรุด';
        } else {
          status = 'ใหม่';
        }

        const item: MeterCoordinate = {
          id: `m-${meterCounter}`,
          peaNo: peaNo || `58-${String(meterCounter).padStart(6, '0')}`,
          customerName: customerName || 'การไฟฟ้าส่วนภูมิภาคจอมเทียน',
          ca: ca || '020000000000',
          status,
          readingCycle: tab.cycle,
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          address: address || 'กฟส.จอมเทียน อ.บางละมุง จ.ชลบุรี',
          phaseType: phaseType || '1-Phase 15(45)A',
          meterBrand: meterBrand || 'Mitsubishi',
          transformerId: routeCode || `TR-${tab.cycle}-${i}`,
          routeSeq: i,
          ...(notes ? { notes } : {}),
        };

        meters.push(item);
        meterCounter++;

        if (tab.cycle === '1') counts.cycle1++;
        else if (tab.cycle === '20-21') counts.cycle20_21++;
        else if (tab.cycle === '28-29') counts.cycle28_29++;
      }
    }

    counts.total = meters.length;
    counts.skippedNoCoord = skippedNoCoord;

    if (meters.length === 0) {
      return null;
    }

    return {
      meters,
      counts,
      syncedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('Failed fetching meter coordinates from Google Sheets:', err);
    return null;
  }
}

export function saveSheetDataToStorage(data: GoogleSheetData): void {
  try {
    localStorage.setItem(SHEET_CACHE_KEY, JSON.stringify(data));
    localStorage.setItem(SHEET_ID_KEY, data.sheetId);
  } catch (e) {
    console.error('Failed to save sheet data to localStorage:', e);
  }
}

export function loadSheetDataFromStorage(): GoogleSheetData | null {
  try {
    const raw = localStorage.getItem(SHEET_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.currentReaders && parsed.quotas) {
        return parsed as GoogleSheetData;
      }
    }
  } catch (e) {
    console.error('Failed to load sheet data from localStorage:', e);
  }
  return null;
}

export function getSavedSheetId(): string {
  try {
    return localStorage.getItem(SHEET_ID_KEY) || DEFAULT_SHEET_ID;
  } catch {
    return DEFAULT_SHEET_ID;
  }
}
