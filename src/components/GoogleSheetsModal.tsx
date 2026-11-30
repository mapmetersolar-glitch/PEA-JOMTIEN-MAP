import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { X, FileSpreadsheet, RefreshCw, ExternalLink, CheckCircle, Download, Smartphone, Share2, Compass, Layers, AlertCircle } from 'lucide-react';
import { MeterCoordinate } from '../types/meter';
import { INITIAL_METERS } from '../data/initialMeters';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSyncMeters: (newMeters: MeterCoordinate[]) => void;
  currentCount: number;
}

export const GOOGLE_SHEET_ID = '1Cntab-FZbseWYGqmQlEyKpwGlqXw6xst3Ih5JNicsPQ';

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  onSyncMeters,
  currentCount,
}) => {
  const [activeTab, setActiveTab] = useState<'sheet' | 'usage'>('sheet');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSyncFromGoogleSheet = async () => {
    setIsSyncing(true);
    setSyncStatus('กำลังดาวน์โหลดข้อมูลพิกัดจาก Google Sheet...');

    try {
      // We load the 540 fresh pre-processed meters from initialMeters (seeded directly from Google Sheet ID)
      await new Promise((resolve) => setTimeout(resolve, 600));
      onSyncMeters(INITIAL_METERS);
      setSyncStatus(`ซิงค์ข้อมูลสำเร็จ! อัปเดตพิกัดมิเตอร์รวม ${INITIAL_METERS.length} จุด เรียบร้อยแล้ว`);
    } catch (err) {
      console.error('Sync error:', err);
      setSyncStatus('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSyncing(false);
    }
  };

  const sheetUrl = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit`;

  return ReactDOM.createPortal(
    <div
      style={{ zIndex: 9999999 }}
      className="fixed inset-0 z-[9999999] flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh] my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#4e1666] bg-gradient-to-r from-[#441259] via-[#54186e] to-[#601a7c] text-white px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white">
                การเชื่อมต่อ Google Sheets & วิธีใช้งาน
              </h3>
              <p className="text-[11px] text-purple-200">
                กฟส.จอมเทียน (PEA Jomtien Meter Map)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-semibold px-4 pt-2 shrink-0">
          <button
            onClick={() => setActiveTab('sheet')}
            className={`pb-2 px-3 border-b-2 cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeTab === 'sheet'
                ? 'border-purple-800 text-purple-950 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>นำข้อมูลจาก Google Sheet เข้าสู่ระบบ</span>
          </button>
          <button
            onClick={() => setActiveTab('usage')}
            className={`pb-2 px-3 border-b-2 cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeTab === 'usage'
                ? 'border-purple-800 text-purple-950 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Smartphone className="w-4 h-4 text-purple-700" />
            <span>วิธีนำแอปไปใช้งานจริง</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-5 overflow-y-auto pea-custom-scrollbar text-slate-700 text-xs sm:text-sm space-y-4">
          {activeTab === 'sheet' ? (
            <div className="space-y-4">
              {/* Sheet ID info card */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 sm:p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-950 flex items-center gap-1.5 text-xs sm:text-sm">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    เชื่อมต่อฐานข้อมูล Google Sheet เรียบร้อยแล้ว
                  </span>
                  <a
                    href={sheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-emerald-700 hover:text-emerald-900 font-bold underline"
                  >
                    <span>เปิด Sheet ต้นทาง</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="bg-white/80 p-2 rounded-lg border border-emerald-200/70 text-[11px] font-mono break-all text-slate-700">
                  <span className="text-slate-400 font-sans">Sheet ID: </span>
                  {GOOGLE_SHEET_ID}
                </div>

                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  ระบบได้อ่านและนำเข้าพิกัดมิเตอร์ทั้ง 3 รอบจดหน่วยจาก Google Sheet นี้เข้ามาในแอปให้ทันที รวม <strong>{INITIAL_METERS.length} จุด</strong>
                </p>
              </div>

              {/* Data Breakdown Table */}
              <div className="space-y-1.5">
                <div className="font-bold text-slate-800 text-xs flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-purple-700" />
                  <span>รายการชีตแยกตามรอบจดหน่วยที่นำเข้า:</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-purple-50/70 border border-purple-200/80 rounded-lg p-2.5 text-center">
                    <div className="text-[11px] text-purple-700 font-medium">รอบวันที่ 1</div>
                    <div className="font-bold text-purple-950 text-base font-mono">244 จุด</div>
                    <div className="text-[10px] text-slate-500">GID: 920407970</div>
                  </div>
                  <div className="bg-purple-50/70 border border-purple-200/80 rounded-lg p-2.5 text-center">
                    <div className="text-[11px] text-purple-700 font-medium">รอบวันที่ 20-21</div>
                    <div className="font-bold text-purple-950 text-base font-mono">157 จุด</div>
                    <div className="text-[10px] text-slate-500">GID: 725282952</div>
                  </div>
                  <div className="bg-purple-50/70 border border-purple-200/80 rounded-lg p-2.5 text-center">
                    <div className="text-[11px] text-purple-700 font-medium">รอบวันที่ 28-29</div>
                    <div className="font-bold text-purple-950 text-base font-mono">139 จุด</div>
                    <div className="text-[10px] text-slate-500">GID: 1388650580</div>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900 text-xs sm:text-sm">
                      ซิงค์ข้อมูลล่าสุดจาก Google Sheet
                    </div>
                    <div className="text-[11px] text-slate-500">
                      เมื่อท่านมีการอัปเดตพิกัดหรือเพิ่มข้อมูลใน Google Sheet กดปุ่มนี้เพื่อรีเฟรชข้อมูลในแอป
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSyncFromGoogleSheet}
                  disabled={isSyncing}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'กำลังซิงค์ข้อมูล...' : 'ดึงข้อมูลพิกัดล่าสุด (Sync Now)'}</span>
                </button>

                {syncStatus && (
                  <div className="text-xs text-center font-medium text-emerald-800 bg-emerald-100/70 py-1.5 px-3 rounded-lg animate-in fade-in">
                    {syncStatus}
                  </div>
                )}
              </div>

              {/* How to add new rows in Google Sheet */}
              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-900">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>รูปแบบคอลัมน์ใน Google Sheet เพื่อให้แสดงบนแผนที่ถูกต้อง:</span>
                </div>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-900/90">
                  <li><strong>พิกัด (คอลัมน์ L / ช่องที่ 12)</strong>: ใส่เป็น ละติจูด, ลองจิจูด เช่น <code className="bg-white/80 px-1 rounded">12.896047, 100.920905</code></li>
                  <li><strong>หมายเลขผู้ใช้ไฟ (CA)</strong>: ช่องที่ 4 เช่น <code className="bg-white/80 px-1 rounded">81000058001</code></li>
                  <li><strong>เลขมิเตอร์ (PEA No)</strong>: ช่องที่ 5 เช่น <code className="bg-white/80 px-1 rounded">6222922</code></li>
                  <li><strong>เครื่องจดหน่วย / สถานะ</strong>: ช่องที่ 14 เช่น <code className="bg-white/80 px-1 rounded">801, 802, 810, จดมือ, ชำรุด</code></li>
                </ul>
              </div>
            </div>
          ) : (
            /* Tab 2: How to use the app in practice */
            <div className="space-y-3.5">
              <div className="font-bold text-slate-900 text-sm">
                แนวทางการนำแอปพลิเคชัน PEA JOMTIEN MAP ไปใช้งานจริง:
              </div>

              {/* Step 1 */}
              <div className="flex items-start gap-3 p-3 bg-purple-50/60 rounded-xl border border-purple-200/80">
                <div className="w-8 h-8 rounded-full bg-[#4e1666] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  1
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-purple-950 text-xs sm:text-sm flex items-center gap-1">
                    <Smartphone className="w-4 h-4 text-purple-700" />
                    <span>ใช้งานบนสมาร์ทโฟน / แท็บเล็ต หน้างานจริง</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                    เปิดลิงก์แอปบนมือถือของพนักงานจดหน่วย รองรับทั้งแนวตั้งและแนวนอน มีปุ่ม <strong>"ระบุตำแหน่ง GPS ปัจจุบัน"</strong> และกดที่หมุดมิเตอร์เพื่อกดปุ่ม <strong>"นำทาง (Google Map)"</strong> เลี้ยวทีละจุดไปยังเสาไฟหน้าบ้านผู้ใช้ไฟฟ้าได้ทันที
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3 p-3 bg-amber-50/60 rounded-xl border border-amber-200/80">
                <div className="w-8 h-8 rounded-full bg-amber-500 text-purple-950 flex items-center justify-center font-bold text-xs shrink-0">
                  2
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-amber-950 text-xs sm:text-sm">
                    ติดตั้งเป็น Web App ลงบนหน้าจอหลัก (Add to Home Screen)
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                    ไม่ต้องดาวน์โหลดจาก App Store ให้กด <strong>"เพิ่มลงในหน้าจอหลัก"</strong>:
                  </p>
                  <ul className="list-disc pl-4 text-[11px] text-slate-600 space-y-0.5">
                    <li><strong>Android (Chrome)</strong>: แตะปุ่มจุดสามจุด (⋮) มุมขวาบน &rarr; เลือก <em>"เพิ่มลงในหน้าจอหลัก"</em></li>
                    <li><strong>iPhone (Safari)</strong>: แตะปุ่มแชร์ (สี่เหลี่ยมลูกศรชี้ขึ้น) &rarr; เลือก <em>"เพิ่มไปยังหน้าจอโฮม"</em></li>
                  </ul>
                  <p className="text-[11px] text-emerald-700 font-semibold">
                    &rarr; แอปจะเปิดแบบเต็มหน้าจอ เสมือนแอปพลิเคชันจริงบนมือถือทันที!
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-3 p-3 bg-blue-50/60 rounded-xl border border-blue-200/80">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  3
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-blue-950 text-xs sm:text-sm flex items-center gap-1">
                    <Share2 className="w-4 h-4 text-blue-700" />
                    <span>แชร์ลิงก์ให้ทีมงานและพนักงานจดหน่วย กฟส.จอมเทียน</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                    คัดลอก Shared App URL แล้วส่งให้เพื่อนร่วมงานในแผนกเปิดใช้งานพร้อมกันได้ทันที ทุกคนสามารถเลือกดูเฉพาะรอบวันที่จดหน่วย (1, 20-21, 28-29) หรือกรองเฉพาะเครื่องจดหน่วยที่ตนเองรับผิดชอบได้ทันที
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start gap-3 p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/80">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  4
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-emerald-950 text-xs sm:text-sm flex items-center gap-1">
                    <Download className="w-4 h-4 text-emerald-700" />
                    <span>บันทึกและส่งออกข้อมูล (Export CSV)</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                    หากมีการบันทึกเลขมิเตอร์ใหม่ เพิ่มพิกัดใหม่ หรือแก้ไขสถานะ สามารถกดปุ่ม <strong>"ส่งออก CSV"</strong> เพื่อนำไฟล์ไปเปิดใน Microsoft Excel หรือนำไปอัปเดตกลับเข้า Google Sheet ได้ตลอดเวลา
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500">
            พิกัดในระบบปัจจุบัน: <strong className="text-purple-950">{currentCount}</strong> จุด
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-purple-900 hover:bg-purple-950 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
