import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import {
  X,
  FileSpreadsheet,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Calendar,
  Users,
  BarChart3,
  History,
  Settings,
  MapPin,
  Check,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import { GoogleSheetData, SheetReader, SheetQuota, DEFAULT_SHEET_ID } from '../types/sheet';
import { MeterStatus, STATUS_CONFIG } from '../types/meter';

interface GoogleSheetModalProps {
  sheetData: GoogleSheetData;
  isLoading: boolean;
  onRefresh: (sheetId?: string) => Promise<void>;
  onClose: () => void;
  onFilterByDevice?: (device: MeterStatus) => void;
  mapCounts?: {
    cycle1: number;
    cycle20_21: number;
    cycle28_29: number;
    total: number;
  };
}

export const GoogleSheetModal: React.FC<GoogleSheetModalProps> = ({
  sheetData,
  isLoading,
  onRefresh,
  onClose,
  onFilterByDevice,
  mapCounts,
}) => {
  const [activeTab, setActiveTab] = useState<'current' | 'quotas' | 'history' | 'settings'>('current');
  const [customSheetId, setCustomSheetId] = useState(sheetData.sheetId || DEFAULT_SHEET_ID);
  const [isEditingId, setIsEditingId] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);

  const handleManualSync = async () => {
    try {
      setSyncStatusMsg('กำลังดึงข้อมูลล่าสุดจาก Google Sheets...');
      await onRefresh(customSheetId.trim());
      setSyncStatusMsg('อัปเดตข้อมูลสำเร็จ เรียบร้อยแล้ว!');
      setTimeout(() => setSyncStatusMsg(null), 3000);
    } catch (e: any) {
      setSyncStatusMsg('เกิดข้อผิดพลาดในการดึงข้อมูล กรุณาตรวจสอบอินเทอร์เน็ตหรือการแชร์ของชีต');
    }
  };

  const formatDateTime = (isoString?: string) => {
    if (!isoString) return 'ยังไม่ได้ระบุ';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  // Find reader responsible for device
  const getReaderForDevice = (device: string): SheetReader | undefined => {
    return sheetData.currentReaders.find((r) => r.newDevice === device);
  };

  const googleSheetUrl = `https://docs.google.com/spreadsheets/d/${sheetData.sheetId || DEFAULT_SHEET_ID}/edit`;

  return ReactDOM.createPortal(
    <div
      style={{ zIndex: 9999999 }}
      className="fixed inset-0 z-[9999999] flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh] my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#137333] via-[#0f9d58] to-[#4e1666] text-white px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/20 backdrop-blur-xs text-white flex items-center justify-center shadow-xs shrink-0">
              <FileSpreadsheet className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base text-white leading-tight">
                  ข้อมูลสายจดหน่วย กฟส.จอมเทียน (Google Sheet)
                </h3>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-emerald-400 text-emerald-950 leading-none shadow-2xs">
                  LIVE SYNC
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-emerald-100/90 leading-tight mt-0.5">
                {sheetData.title || 'การไฟฟ้าส่วนภูมิภาคจอมเทียน'}
                {sheetData.referenceMonth ? ` • อ้างอิง ${sheetData.referenceMonth}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              title="ปิดหน้าต่าง"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Action & Status Subheader */}
        <div className="bg-emerald-50/70 border-b border-emerald-100 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <span className="text-slate-500 font-medium">Sheet ID:</span>
            <span className="font-mono font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-emerald-200 truncate max-w-[200px] sm:max-w-none text-[11px]">
              {sheetData.sheetId}
            </span>
            <a
              href={googleSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-semibold hover:underline"
              title="เปิด Google Sheets ในแท็บใหม่"
            >
              <span>เปิดดูไฟล์ต้นฉบับ</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-slate-500 text-[11px] hidden sm:inline">
              อัปเดตล่าสุด: {formatDateTime(sheetData.lastUpdated)}
            </span>
            <button
              onClick={handleManualSync}
              disabled={isLoading}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold text-xs shadow-xs transition-all cursor-pointer ${
                isLoading
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'กำลังซิงค์...' : 'อัปเดตจาก Google Sheet'}</span>
            </button>
          </div>
        </div>

        {/* Feedback message banner if any */}
        {syncStatusMsg && (
          <div className="bg-emerald-600 text-white px-4 py-1.5 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{syncStatusMsg}</span>
            </div>
            <button
              onClick={() => setSyncStatusMsg(null)}
              className="text-white/80 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center px-4 sm:px-6 bg-slate-50 border-b border-slate-200 gap-1 overflow-x-auto [scrollbar-width:none]">
          <button
            onClick={() => setActiveTab('current')}
            className={`flex items-center gap-1.5 py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'current'
                ? 'border-emerald-600 text-emerald-800 bg-white shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-600" />
            <span>ผู้จดหน่วยปัจจุบัน (เครื่องใหม่)</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
              {sheetData.currentReaders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('quotas')}
            className={`flex items-center gap-1.5 py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'quotas'
                ? 'border-emerald-600 text-emerald-800 bg-white shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-purple-700" />
            <span>สถิติจำนวนรายที่จดหน่วย (ตามรอบ)</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-100 text-purple-900 font-bold">
              {sheetData.totalSummary.grandTotal} ราย
            </span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'history'
                ? 'border-emerald-600 text-emerald-800 bg-white shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-4 h-4 text-amber-600" />
            <span>ประวัติผลัดเปลี่ยนเครื่องย้อนหลัง</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-900 font-bold">
              {sheetData.history.length} ช่วงเวลา
            </span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-1.5 py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'settings'
                ? 'border-emerald-600 text-emerald-800 bg-white shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4 text-slate-500" />
            <span>ตั้งค่า Google Sheet</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto pea-custom-scrollbar flex-1 space-y-4">
          {/* TAB 1: Current Readers */}
          {activeTab === 'current' && (
            <div className="space-y-4">
              {/* Highlight summary cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 p-3 rounded-xl border border-emerald-200">
                  <div className="text-[11px] text-emerald-800 font-medium">รอบการผลัดเปลี่ยนปัจจุบัน</div>
                  <div className="text-sm sm:text-base font-bold text-emerald-950 mt-0.5">
                    ก.ค. 2026 ถึง ธ.ค. 2026
                  </div>
                  <div className="text-[10px] text-emerald-700 mt-1">อ้างอิงข้อมูล: พฤศจิกายน 2026</div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100/60 p-3 rounded-xl border border-purple-200">
                  <div className="text-[11px] text-purple-800 font-medium">หมุดพิกัดบนแผนที่ทั้งหมด (รวม จดมือ/ใหม่/ชำรุด)</div>
                  <div className="text-sm sm:text-base font-bold text-purple-950 mt-0.5">
                    <span className="text-xl">{mapCounts?.total ?? sheetData.totalSummary.grandTotal}</span> จุด
                  </div>
                  <div className="text-[10px] text-purple-700 mt-1">
                    วันที่ 1: {mapCounts?.cycle1 ?? sheetData.totalSummary.cycle1} | 20-21: {mapCounts?.cycle20_21 ?? sheetData.totalSummary.cycle20_21} | 28-29:{' '}
                    {mapCounts?.cycle28_29 ?? sheetData.totalSummary.cycle28_29}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-amber-100/60 p-3 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-medium">ยอดสายจดเครื่อง 801–810 (สรุปยอด)</div>
                  <div className="text-sm sm:text-base font-bold text-amber-950 mt-0.5">
                    <span className="text-xl">{sheetData.totalSummary.grandTotal}</span> ราย ({sheetData.currentReaders.length} นาย)
                  </div>
                  <div className="text-[10px] text-amber-700 mt-1">
                    วันที่ 1: {sheetData.totalSummary.cycle1} | 20-21: {sheetData.totalSummary.cycle20_21} | 28-29: {sheetData.totalSummary.cycle28_29}
                  </div>
                </div>
              </div>

              {/* Readers Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-100/90 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 text-center w-12">ลำดับ</th>
                        <th className="py-2.5 px-3">ผู้จดหน่วย</th>
                        <th className="py-2.5 px-3">ตำแหน่ง</th>
                        <th className="py-2.5 px-3 text-center">เครื่องเดิม</th>
                        <th className="py-2.5 px-3 text-center">เครื่องใหม่ (ปัจจุบัน)</th>
                        <th className="py-2.5 px-3 text-center">แผนที่</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {sheetData.currentReaders.map((reader) => {
                        const statusCfg = STATUS_CONFIG[reader.newDevice as MeterStatus];
                        const oldCfg = STATUS_CONFIG[reader.oldDevice as MeterStatus];
                        const quota = sheetData.quotas.find((q) => q.device === reader.oldDevice || q.device === reader.newDevice);

                        return (
                          <tr key={reader.seq} className="hover:bg-purple-50/40 transition-colors">
                            <td className="py-2.5 px-3 text-center font-bold text-slate-500">{reader.seq}</td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900">
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: statusCfg?.hexColor || '#888' }} />
                                <span>{reader.name}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">
                              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">
                                {reader.position}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span
                                style={{ backgroundColor: oldCfg?.hexColor || '#94a3b8' }}
                                className="inline-block px-2 py-0.5 rounded text-[11px] font-bold text-white shadow-2xs"
                              >
                                {reader.oldDevice}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span
                                style={{ backgroundColor: statusCfg?.hexColor || '#1e88e5' }}
                                className="inline-block px-2.5 py-0.5 rounded text-[11px] font-bold text-white shadow-xs ring-2 ring-emerald-400/40"
                              >
                                {reader.newDevice}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              {onFilterByDevice && (
                                <button
                                  onClick={() => {
                                    onFilterByDevice(reader.newDevice as MeterStatus);
                                    onClose();
                                  }}
                                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-md transition-colors cursor-pointer"
                                  title={`กรองหมุดเครื่อง ${reader.newDevice} บนแผนที่`}
                                >
                                  <MapPin className="w-3 h-3 text-purple-700" />
                                  <span>ดูกลุ่มหมุด</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Quotas and counts by cycle */}
          {activeTab === 'quotas' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">ตารางสรุปจำนวนรายที่จดหน่วยตามเครื่องและรอบวันที่</h4>
                  <p className="text-xs text-slate-500">อ้างอิงข้อมูลรายที่จดหน่วย เดือนพฤศจิกายน 2026 จาก Google Sheet</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500">รวมทั้งหมด:</span>
                  <span className="ml-1 text-base font-bold text-purple-900">{sheetData.totalSummary.grandTotal} ราย</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#4e1666] text-white font-semibold">
                      <tr>
                        <th className="py-2.5 px-3">เครื่องจดหน่วย</th>
                        <th className="py-2.5 px-3">ผู้รับผิดชอบเครื่อง</th>
                        <th className="py-2.5 px-3 text-center bg-purple-900/40">วันที่ 1</th>
                        <th className="py-2.5 px-3 text-center bg-purple-900/60">วันที่ 20 หรือ 21</th>
                        <th className="py-2.5 px-3 text-center bg-purple-900/80">วันที่ 28 หรือ 29</th>
                        <th className="py-2.5 px-3 text-center font-bold bg-amber-500 text-purple-950">รวม (ราย)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {sheetData.quotas.map((quota) => {
                        const statusCfg = STATUS_CONFIG[quota.device as MeterStatus];
                        const reader = getReaderForDevice(quota.device);

                        return (
                          <tr key={quota.device} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-2.5 px-3 font-bold">
                              <span
                                style={{ backgroundColor: statusCfg?.hexColor || '#1e88e5' }}
                                className="inline-block px-2.5 py-0.5 rounded text-[11px] font-bold text-white shadow-xs"
                              >
                                {quota.device}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-700 font-medium">
                              {reader ? `${reader.name} (${reader.position})` : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-800">
                              {quota.countCycle1}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-800">
                              {quota.countCycle20_21}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-800">
                              {quota.countCycle28_29}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-bold text-purple-950 bg-amber-50/60">
                              {quota.countTotal}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-purple-50 font-bold text-purple-950 border-t-2 border-purple-200">
                      <tr>
                        <td colSpan={2} className="py-2.5 px-3 text-right">
                          รวมทั้งสิ้น (ราย):
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-sm text-purple-900">
                          {sheetData.totalSummary.cycle1}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-sm text-purple-900">
                          {sheetData.totalSummary.cycle20_21}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-sm text-purple-900">
                          {sheetData.totalSummary.cycle28_29}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-base font-extrabold bg-amber-400 text-purple-950">
                          {sheetData.totalSummary.grandTotal}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: History of rotations */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">ประวัติการหมุนเวียนเครื่องจดหน่วยย้อนหลัง</h4>
                <p className="text-xs text-slate-500">ข้อมูลรอบการผลัดเปลี่ยนเครื่องและเจ้าหน้าที่ในอดีตที่บันทึกใน Google Sheet</p>
              </div>

              {sheetData.history.map((hist, idx) => (
                <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white">
                  <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-slate-800 text-xs sm:text-sm">
                      <Calendar className="w-4 h-4 text-purple-700" />
                      <span>{hist.title}</span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{hist.readers.length} ท่าน</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                        <tr>
                          <th className="py-1.5 px-3 text-center w-12">ลำดับ</th>
                          <th className="py-1.5 px-3">ผู้จดหน่วย</th>
                          <th className="py-1.5 px-3">ตำแหน่ง</th>
                          <th className="py-1.5 px-3 text-center">เครื่องเดิม</th>
                          <th className="py-1.5 px-3 text-center">เครื่องใหม่</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {hist.readers.map((r) => (
                          <tr key={r.seq} className="hover:bg-slate-50/60">
                            <td className="py-1.5 px-3 text-center text-slate-400 font-medium">{r.seq}</td>
                            <td className="py-1.5 px-3 font-semibold text-slate-800">{r.name}</td>
                            <td className="py-1.5 px-3 text-slate-600">{r.position}</td>
                            <td className="py-1.5 px-3 text-center">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-700">
                                {r.oldDevice}
                              </span>
                            </td>
                            <td className="py-1.5 px-3 text-center">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-900">
                                {r.newDevice}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: Settings & Sheet Connection */}
          {activeTab === 'settings' && (
            <div className="space-y-4 max-w-2xl">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <h4 className="font-bold text-slate-900 text-sm">การเชื่อมต่อ Google Spreadsheet</h4>
                </div>

                <p className="text-xs text-slate-600">
                  ระบบเชื่อมต่อและดึงข้อมูลอัตโนมัติจาก Google Sheet ID นี้
                  หากมีการอัปเดตข้อมูลบน Google Sheet สามารถกดปุ่ม &quot;อัปเดตจาก Google Sheet&quot; ได้ตลอดเวลา
                </p>

                <div className="space-y-1.5 pt-2">
                  <label className="text-xs font-semibold text-slate-700 block">Google Sheet ID:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customSheetId}
                      onChange={(e) => setCustomSheetId(e.target.value)}
                      placeholder="ใส่ Google Sheet ID"
                      className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      onClick={() => handleManualSync()}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      บันทึก & ซิงค์
                    </button>
                    {customSheetId !== DEFAULT_SHEET_ID && (
                      <button
                        onClick={() => {
                          setCustomSheetId(DEFAULT_SHEET_ID);
                          onRefresh(DEFAULT_SHEET_ID);
                        }}
                        className="px-2.5 py-1.5 text-slate-600 hover:text-slate-900 text-xs border border-slate-300 rounded-lg"
                      >
                        คืนค่าเริ่มต้น
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 text-xs text-blue-900 space-y-2">
                <div className="flex items-center gap-1.5 font-bold">
                  <HelpCircle className="w-4 h-4 text-blue-700" />
                  <span>คำแนะนำการใช้งาน Google Sheet:</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-blue-800 leading-relaxed">
                  <li>
                    ตั้งค่าการแชร์ใน Google Drive ให้เป็น <strong>&quot;ทุกคนที่มีลิงก์มีสิทธิ์ดู&quot; (Anyone with the link can view)</strong>
                  </li>
                  <li>เมื่อมีการเปลี่ยนแปลงผู้จดหน่วยหรือสลับเครื่องใน Google Sheet สามารถกดปุ่มอัปเดตข้อมูลได้ทันที</li>
                  <li>ระบบมีระบบแคชในตัว (Offline-first) ทำให้ใช้งานบนมือถือในพื้นที่สัญญาณไม่ดีได้ต่อเนื่อง</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="truncate">เชื่อมต่อ Google Sheet ID: {sheetData.sheetId}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleManualSync}
              disabled={isLoading}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>อัปเดตข้อมูล</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-purple-900 hover:bg-purple-950 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
