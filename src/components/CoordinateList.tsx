import React from 'react';
import { X, AlignLeft, Navigation, AlertCircle } from 'lucide-react';
import { MeterCoordinate, ReadingCycle, STATUS_CONFIG } from '../types/meter';

interface CoordinateListProps {
  meters: MeterCoordinate[];
  selectedMeterId: string | null;
  onSelectMeter: (meter: MeterCoordinate) => void;
  onClose: () => void;
  selectedCycle: ReadingCycle;
  onOpenDetailModal: (meter: MeterCoordinate) => void;
}

export const CoordinateList: React.FC<CoordinateListProps> = ({
  meters,
  selectedMeterId,
  onSelectMeter,
  onClose,
  selectedCycle,
  onOpenDetailModal,
}) => {
  const getCycleLabel = (cycle: ReadingCycle) => {
    switch (cycle) {
      case '1':
        return 'รอบวันที่ 1';
      case '20-21':
        return 'รอบวันที่ 20-21';
      case '28-29':
        return 'รอบวันที่ 28-29';
    }
  };

  return (
    <>
      {/* Mobile backdrop for slide-over drawer behavior on small screens */}
      <div
        style={{ zIndex: 1250 }}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-[1250] sm:hidden transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar with reduced compact width (250px in landscape, 265px-285px in portrait/desktop) */}
      <aside
        style={{ zIndex: 1300 }}
        className="fixed sm:relative inset-y-0 right-0 z-[1300] sm:z-20 w-[82vw] landscape:w-[250px] sm:w-[265px] md:w-[275px] lg:w-[285px] max-w-[290px] h-full bg-white flex flex-col shadow-2xl border-l border-slate-200 shrink-0 select-none animate-in slide-in-from-right duration-200"
      >
        {/* Sidebar Header */}
        <div className="bg-[#4e1666] bg-gradient-to-r from-[#441259] to-[#591a75] text-white px-3 py-2 sm:py-2.5 landscape:py-1.5 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <AlignLeft className="w-4 h-4 text-amber-300 shrink-0" />
            <h2 className="font-bold text-xs sm:text-sm tracking-tight text-white truncate">
              รายการพิกัดจอมเทียน
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/10 p-1 rounded-md transition-colors cursor-pointer shrink-0 ml-1"
            title="ปิดแถบรายการ"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Subheader bar */}
        <div className="bg-[#f5eef8] px-3 py-1.5 landscape:py-1 border-b border-purple-100 flex items-center justify-between text-[11px] text-slate-700 shrink-0">
          <div className="text-purple-900 font-medium truncate">
            รอบ: <span className="font-bold text-[#591a75]">{getCycleLabel(selectedCycle)}</span>
          </div>
          <div className="text-slate-600 font-medium shrink-0 ml-1">
            <span className="font-bold text-slate-900 tabular-nums">{meters.length}</span> จุด
          </div>
        </div>

        {/* Scrollable list with exact 2-line layout per item */}
        <div className="flex-1 overflow-y-auto pea-custom-scrollbar divide-y divide-slate-100 bg-white">
          {meters.length === 0 ? (
            <div className="p-6 text-center text-slate-400">
              <AlertCircle className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-medium text-slate-600">ไม่พบรายการพิกัดมิเตอร์</p>
              <p className="text-[11px] text-slate-400 mt-0.5">ลองเปลี่ยนรอบจดหน่วยหรือคำค้นหา</p>
            </div>
          ) : (
            meters.map((meter) => {
              const isSelected = selectedMeterId === meter.id;
              const statusInfo = STATUS_CONFIG[meter.status] || {
                label: meter.status,
                hexColor: '#64748b',
                bgTailwind: 'bg-slate-500',
                textClass: 'text-white',
              };

              return (
                <div
                  key={meter.id}
                  onClick={() => {
                    onSelectMeter(meter);
                    // On mobile touch screens in portrait, auto-close the drawer so user sees map centered on the meter
                    if (typeof window !== 'undefined' && window.innerWidth < 640) {
                      onClose();
                    }
                  }}
                  className={`px-3 py-2 landscape:py-1.5 cursor-pointer transition-colors flex items-center justify-between gap-2 group active:bg-purple-100/60 ${
                    isSelected
                      ? 'bg-purple-50/90 border-l-3 border-[#591a75]'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Left: Exact 2 lines (Line 1: PEA No, Line 2: Customer Name) */}
                  <div className="min-w-0 flex-1">
                    {/* Line 1: PEA No (without #seq) */}
                    <div className="font-bold text-slate-900 text-xs sm:text-[13px] tracking-tight truncate leading-tight">
                      PEA: {meter.peaNo}
                    </div>
                    {/* Line 2: Customer Name (without CA line) */}
                    <div className="text-[11px] sm:text-xs text-slate-600 truncate mt-0.5 leading-tight">
                      {meter.customerName}
                    </div>
                  </div>

                  {/* Right: Exact 2 lines (Line 1: Status Badge, Line 2: Actions without reading cycle text) */}
                  <div className="text-right shrink-0 flex flex-col items-end gap-1">
                    {/* Line 1: Status Badge */}
                    <div
                      style={{
                        backgroundColor: statusInfo.hexColor,
                        color: statusInfo.textHexColor || '#ffffff',
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-bold shadow-2xs leading-none min-w-[38px] text-center"
                    >
                      {statusInfo.label}
                    </div>

                    {/* Line 2: Actions (Details button & Google Maps Nav) */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetailModal(meter);
                        }}
                        className="text-[10px] text-purple-700 hover:text-purple-950 font-bold px-1.5 py-0.5 rounded bg-purple-50 hover:bg-purple-100 transition-colors leading-none"
                        title="ดูรายละเอียดมิเตอร์"
                      >
                        รายละเอียด
                      </button>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${meter.lat},${meter.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-0.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                        title="เปิด Google Maps นำทาง"
                      >
                        <Navigation className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar bottom summary bar */}
        <div className="p-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between shrink-0">
          <span className="truncate">
            {typeof window !== 'undefined' && window.innerWidth < 640
              ? 'แตะเพื่อดูบนแผนที่'
              : 'คลิกเพื่อเลื่อนแผนที่'}
          </span>
          {meters.length > 0 && (
            <button
              type="button"
              className="text-purple-700 font-bold cursor-pointer hover:underline shrink-0 ml-1"
              onClick={() => {
                onSelectMeter(meters[0]);
                if (typeof window !== 'undefined' && window.innerWidth < 640) {
                  onClose();
                }
              }}
            >
              ไปยังจุดแรก
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
