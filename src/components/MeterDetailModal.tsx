import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { X, Navigation, Edit, Zap, Phone, Home } from 'lucide-react';
import { MeterCoordinate, MeterStatus, STATUS_CONFIG, STATUS_LIST } from '../types/meter';

interface MeterDetailModalProps {
  meter: MeterCoordinate;
  onClose: () => void;
  onEdit: (meter: MeterCoordinate) => void;
  onUpdateStatus: (id: string, newStatus: MeterStatus) => void;
}

export const MeterDetailModal: React.FC<MeterDetailModalProps> = ({
  meter,
  onClose,
  onEdit,
  onUpdateStatus,
}) => {
  const [showStatusPicker, setShowStatusPicker] = useState(false);

  const statusInfo = STATUS_CONFIG[meter.status] || {
    label: meter.status,
    hexColor: '#64748b',
    description: '',
  };

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${meter.lat},${meter.lng}`;

  return ReactDOM.createPortal(
    <div
      style={{ zIndex: 9999998 }}
      className="fixed inset-0 z-[9999998] flex items-center justify-center p-2 sm:p-4 landscape:p-1.5 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-lg landscape:max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh] landscape:max-h-[96vh] my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#4e1666] bg-gradient-to-r from-[#441259] to-[#5a1b75] text-white px-4 sm:px-5 py-2.5 sm:py-3.5 landscape:py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="w-7 h-7 sm:w-8 sm:h-8 landscape:w-7 landscape:h-7 rounded-lg bg-amber-400 text-purple-950 flex items-center justify-center font-black">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-purple-950" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h3 className="font-bold text-sm sm:text-base text-white">PEA: {meter.peaNo}</h3>
                <span
                  style={{
                    backgroundColor: statusInfo.hexColor,
                    color: statusInfo.textHexColor || '#ffffff',
                  }}
                  className="px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded text-[10px] sm:text-xs font-bold shadow-xs"
                >
                  {statusInfo.label}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-purple-200/90 font-mono">CA: {meter.ca}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Content Body: In landscape mode, side-by-side 2-column layout */}
        <div className="p-3 sm:p-5 landscape:p-3 overflow-y-auto pea-custom-scrollbar text-xs sm:text-sm text-slate-700 landscape:grid landscape:grid-cols-2 landscape:gap-3 landscape:space-y-0 space-y-3 sm:space-y-4">
          {/* Column 1 in Landscape: Customer Info, GPS Nav & Notes */}
          <div className="space-y-2.5 sm:space-y-3 landscape:space-y-2">
            {/* Customer info card */}
            <div className="bg-slate-50 p-2.5 sm:p-3.5 landscape:p-2.5 rounded-lg border border-slate-200/80 space-y-1.5 sm:space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 font-medium">ชื่อผู้ใช้ไฟฟ้า</span>
                  <div className="font-bold text-slate-900 text-xs sm:text-sm">{meter.customerName}</div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-400 font-medium">รอบจดหน่วย</span>
                  <div className="font-bold text-purple-900 text-xs sm:text-sm">รอบวันที่ {meter.readingCycle}</div>
                </div>
              </div>

              <div className="flex items-start gap-1.5 pt-1 border-t border-slate-200/60 text-slate-600 text-xs">
                <Home className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{meter.address}</span>
              </div>

              {meter.phone && (
                <div className="flex items-center gap-1.5 text-slate-600 text-xs">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{meter.phone}</span>
                </div>
              )}
            </div>

            {/* GPS Coordinates & Navigation button */}
            <div className="bg-slate-50 p-2.5 sm:p-3 landscape:p-2.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] sm:text-[11px] text-slate-400 font-medium">พิกัด GPS (Lat, Lng)</div>
                <div className="font-mono text-xs font-semibold text-slate-800">
                  {meter.lat.toFixed(6)}, {meter.lng.toFixed(6)}
                </div>
              </div>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#1E88E5] hover:bg-blue-600 text-white font-semibold text-[11px] sm:text-xs rounded-md shadow-xs transition-colors shrink-0"
              >
                <Navigation className="w-3 h-3" />
                <span>นำทาง Google Maps</span>
              </a>
            </div>

            {/* Notes if any */}
            {meter.notes && (
              <div className="bg-amber-50 p-2 sm:p-2.5 rounded-lg border border-amber-200/80 text-xs text-amber-900">
                <span className="font-bold">หมายเหตุ: </span>
                {meter.notes}
              </div>
            )}
          </div>

          {/* Column 2 in Landscape: Tech Specs & Status Picker */}
          <div className="space-y-2.5 sm:space-y-3 landscape:space-y-2">
            {/* Meter technical specifications */}
            <div className="grid grid-cols-3 gap-1.5 text-[11px] sm:text-xs">
              <div className="bg-slate-50 p-1.5 sm:p-2 rounded border border-slate-200/70">
                <div className="text-slate-400 text-[10px]">ยี่ห้อมิเตอร์</div>
                <div className="font-semibold text-purple-950 mt-0.5 truncate">
                  {meter.meterBrand || 'Mitsubishi'}
                </div>
              </div>
              <div className="bg-slate-50 p-1.5 sm:p-2 rounded border border-slate-200/70">
                <div className="text-slate-400 text-[10px]">ระบบไฟ / เฟส</div>
                <div className="font-semibold text-slate-800 mt-0.5 truncate">
                  {meter.phaseType || '1-Phase'}
                </div>
              </div>
              <div className="bg-slate-50 p-1.5 sm:p-2 rounded border border-slate-200/70">
                <div className="text-slate-400 text-[10px]">รหัสหม้อแปลง</div>
                <div className="font-semibold text-slate-800 mt-0.5 font-mono truncate">
                  {meter.transformerId || 'TR-JOM-014'}
                </div>
              </div>
            </div>

            {/* Change Device / Status section */}
            <div className="bg-slate-50/70 p-2.5 sm:p-3 rounded-lg border border-slate-200/80">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-slate-700">
                  เครื่องจดหน่วย
                </span>
                <button
                  onClick={() => setShowStatusPicker(!showStatusPicker)}
                  className="text-[11px] text-purple-700 hover:text-purple-950 font-semibold cursor-pointer"
                >
                  {showStatusPicker ? 'ปิด' : 'เปลี่ยนสถานะ'}
                </button>
              </div>

              {showStatusPicker ? (
                <div className="grid grid-cols-5 gap-1 p-1.5 bg-slate-100 rounded-lg border border-slate-200">
                  {(['ใหม่', ...STATUS_LIST.filter((s) => s !== 'ใหม่')] as MeterStatus[]).map((status) => {
                    const cfg = STATUS_CONFIG[status];
                    const isCurrent = meter.status === status;
                    return (
                      <button
                        key={status}
                        onClick={() => {
                          onUpdateStatus(meter.id, status);
                          setShowStatusPicker(false);
                        }}
                        style={{
                          backgroundColor: isCurrent ? cfg.hexColor : '#ffffff',
                          color: isCurrent ? cfg.textHexColor || '#ffffff' : undefined,
                        }}
                        className={`py-0.5 px-1 rounded text-[10px] font-bold transition-all border cursor-pointer ${
                          isCurrent
                            ? 'border-transparent shadow-xs'
                            : 'text-slate-700 border-slate-200 hover:border-purple-400 hover:text-purple-900'
                        }`}
                      >
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-[11px] text-slate-500 italic truncate">
                  {statusInfo.description || 'มิเตอร์ในสายจดปกติ'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-2.5 sm:p-4 landscape:py-2 landscape:px-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
          <button
            onClick={() => {
              onEdit(meter);
              onClose();
            }}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-md transition-colors cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>แก้ไขข้อมูล</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-purple-900 hover:bg-purple-950 text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
