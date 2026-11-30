import React from 'react';
import { Search, MapPin, Zap, X, List, Layers, FileSpreadsheet } from 'lucide-react';
import { ReadingCycle } from '../types/meter';

interface HeaderProps {
  selectedCycle: ReadingCycle;
  onSelectCycle: (cycle: ReadingCycle) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenAddModal: () => void;
  onOpenSheetModal?: () => void;
  isSheetLoading?: boolean;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  isZoneMode: boolean;
  onToggleZoneMode: () => void;
  totalMetersCount: number;
  todayDay?: number;
  autoSelectedCycle?: ReadingCycle;
}

export const Header: React.FC<HeaderProps> = ({
  selectedCycle,
  onSelectCycle,
  searchQuery,
  onSearchChange,
  onOpenAddModal,
  onOpenSheetModal,
  isSheetLoading = false,
  isSidebarOpen,
  onToggleSidebar,
  isZoneMode,
  onToggleZoneMode,
  totalMetersCount,
}) => {
  return (
    <header className="relative z-30 bg-[#4e1666] bg-gradient-to-r from-[#441259] via-[#54186e] to-[#601a7c] text-white shadow-md border-b border-purple-900/40 select-none shrink-0">
      {/* =========================================================================
          DESKTOP, TABLET & LANDSCAPE SMARTPHONES (>= sm: 640px)
          Compact single row (low profile in landscape mode to maximize map height)
          ========================================================================= */}
      <div className="hidden sm:flex px-2 sm:px-3 lg:px-4 py-1 sm:py-1.5 landscape:py-0.5 items-center justify-between gap-1.5 sm:gap-2.5 landscape:gap-1.5 flex-nowrap w-full min-h-[36px] sm:min-h-[44px] landscape:min-h-[36px]">
        {/* Left: PEA Brand Lockup */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="w-6 h-6 sm:w-8 sm:h-8 landscape:w-6 landscape:h-6 rounded-full bg-amber-400 text-[#441259] flex items-center justify-center font-black shadow-xs shrink-0">
            <Zap className="w-3.5 h-3.5 sm:w-5 sm:h-5 landscape:w-3.5 landscape:h-3.5 fill-[#441259]" />
          </div>
          <div className="shrink-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="text-xs sm:text-base landscape:text-xs font-bold tracking-tight text-white leading-tight whitespace-nowrap">
                PEA JOMTIEN
              </span>
              <span className="px-1 py-0.2 sm:px-1.5 sm:py-0.5 text-[8px] sm:text-[10px] landscape:text-[8px] font-black bg-amber-400 text-purple-950 rounded leading-none shadow-xs tracking-wide whitespace-nowrap">
                MAP
              </span>
            </div>
            <div className="text-[10px] text-purple-200/90 font-light leading-tight tracking-tight hidden lg:block whitespace-nowrap">
              ระบบค้นหาและแสดงพิกัดจดหน่วยไฟฟ้า กฟส.จอมเทียน
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 landscape:gap-1 flex-nowrap ml-auto shrink min-w-0">
          {/* Cycle filter pills */}
          <div className="flex items-center gap-0.5 bg-purple-950/40 p-0.5 rounded-lg border border-purple-400/20 text-xs shrink-0">
            <span className="text-purple-200/80 px-1 text-[10px] sm:text-[11px] font-medium hidden md:inline landscape:hidden lg:landscape:inline whitespace-nowrap">
              รอบจดหน่วย:
            </span>
            <button
              onClick={() => onSelectCycle('1')}
              title="รอบวันที่ 1"
              className={`px-1.5 sm:px-2 py-0.5 sm:py-1 landscape:py-0.5 landscape:px-1.5 rounded-md text-[11px] sm:text-xs landscape:text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCycle === '1'
                  ? 'bg-amber-400 text-purple-950 font-bold shadow-xs'
                  : 'text-purple-200 hover:text-white hover:bg-white/10'
              }`}
            >
              วันที่ 1
            </button>
            <button
              onClick={() => onSelectCycle('20-21')}
              title="รอบวันที่ 20-21"
              className={`px-1.5 sm:px-2 py-0.5 sm:py-1 landscape:py-0.5 landscape:px-1.5 rounded-md text-[11px] sm:text-xs landscape:text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCycle === '20-21'
                  ? 'bg-amber-400 text-purple-950 font-bold shadow-xs'
                  : 'text-purple-200 hover:text-white hover:bg-white/10'
              }`}
            >
              20-21
            </button>
            <button
              onClick={() => onSelectCycle('28-29')}
              title="รอบวันที่ 28-29"
              className={`px-1.5 sm:px-2 py-0.5 sm:py-1 landscape:py-0.5 landscape:px-1.5 rounded-md text-[11px] sm:text-xs landscape:text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCycle === '28-29'
                  ? 'bg-amber-400 text-purple-950 font-bold shadow-xs'
                  : 'text-purple-200 hover:text-white hover:bg-white/10'
              }`}
            >
              28-29
            </button>
          </div>

          {/* Search bar */}
          <div className="relative min-w-[95px] sm:min-w-[130px] landscape:min-w-[100px] max-w-[140px] sm:max-w-[200px] shrink transition-all duration-200">
            <div className="absolute inset-y-0 left-0 pl-2 sm:pl-2.5 flex items-center pointer-events-none text-purple-300">
              <Search className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหา..."
              className="w-full pl-6 sm:pl-7.5 pr-5 sm:pr-6 py-0.5 sm:py-1.5 landscape:py-0.5 bg-purple-950/50 hover:bg-purple-950/70 focus:bg-purple-950/90 focus:ring-1 focus:ring-amber-400 text-white placeholder-purple-300/70 text-[11px] sm:text-xs rounded-md border border-purple-400/25 focus:border-amber-400 focus:outline-none transition-all truncate"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-1 sm:pr-1.5 flex items-center text-purple-300 hover:text-white cursor-pointer"
                title="ล้างข้อความค้นหา"
              >
                <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            )}
          </div>

          {/* Responsibility Zone Mode Toggle */}
          <button
            onClick={onToggleZoneMode}
            title={isZoneMode ? 'คลิกเพื่อซ่อนขอบเขตพื้นที่รับผิดชอบ' : 'คลิกเพื่อแสดงขนาดพื้นที่รับผิดชอบ'}
            className={`flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 sm:py-1.5 landscape:py-0.5 rounded-md text-[11px] sm:text-xs font-medium border transition-all cursor-pointer shrink-0 whitespace-nowrap active:scale-95 ${
              isZoneMode
                ? 'bg-emerald-600 border-emerald-400 text-white font-bold shadow-xs'
                : 'bg-purple-900/40 border-purple-400/30 text-purple-100 hover:bg-purple-800/60'
            }`}
          >
            <Layers className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span className="hidden md:inline landscape:hidden lg:landscape:inline">{isZoneMode ? 'พื้นที่รับผิดชอบ: เปิด' : 'พื้นที่รับผิดชอบ'}</span>
            <span className="md:hidden landscape:inline lg:landscape:hidden">พื้นที่</span>
          </button>

          {/* Google Sheet Data & Sync Button */}
          {onOpenSheetModal && (
            <button
              onClick={onOpenSheetModal}
              title="ดูข้อมูลสายจดหน่วย & สถิติจำนวนรายจาก Google Sheet"
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1.5 landscape:py-0.5 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white font-bold text-[11px] sm:text-xs rounded-md shadow-xs border border-emerald-400/40 transition-all cursor-pointer shrink-0 whitespace-nowrap"
            >
              <FileSpreadsheet className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-200 shrink-0 ${isSheetLoading ? 'animate-bounce' : ''}`} />
              <span className="hidden md:inline landscape:hidden lg:landscape:inline">ข้อมูลสายจด</span>
              <span className="md:hidden landscape:inline lg:landscape:hidden">ชีต</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
            </button>
          )}

          {/* Add Coordinate button */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1.5 landscape:py-0.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-purple-950 font-bold text-[11px] sm:text-xs rounded-md shadow-xs transition-transform cursor-pointer shrink-0 whitespace-nowrap"
          >
            <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-purple-950 shrink-0" />
            <span>เพิ่มพิกัด</span>
          </button>

          {/* Toggle Sidebar button */}
          <button
            onClick={onToggleSidebar}
            title={isSidebarOpen ? 'ปิดแถบรายการ' : 'เปิดแถบรายการพิกัด'}
            className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1.5 landscape:py-0.5 border rounded-md text-[11px] sm:text-xs font-medium transition-all shrink-0 whitespace-nowrap cursor-pointer active:scale-95 ${
              isSidebarOpen
                ? 'bg-amber-400 border-amber-400 text-purple-950 font-bold shadow-xs'
                : 'bg-purple-900/60 hover:bg-purple-800 border-purple-400/30 text-white'
            }`}
          >
            <List className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="hidden xs:inline">รายการ</span>
            <span className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.2 bg-purple-950/30 text-inherit rounded-full font-bold tabular-nums">
              {totalMetersCount}
            </span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          PORTRAIT MOBILE PHONES (< sm: 640px) - 2-tier ergonomic layout
          ========================================================================= */}
      <div className="sm:hidden flex flex-col gap-1.5 px-2.5 py-1.5">
        {/* Mobile Row 1: Brand Logo & Top Actions */}
        <div className="flex items-center justify-between gap-1 w-full">
          {/* Brand */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-7 h-7 rounded-full bg-amber-400 text-[#441259] flex items-center justify-center font-black shadow-xs shrink-0">
              <Zap className="w-4 h-4 fill-[#441259]" />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm font-bold tracking-tight text-white leading-tight">
                PEA JOMTIEN
              </span>
              <span className="px-1 py-0.2 text-[8px] font-black bg-amber-400 text-purple-950 rounded leading-none shadow-xs">
                MAP
              </span>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Zone Toggle */}
            <button
              onClick={onToggleZoneMode}
              title={isZoneMode ? 'ซ่อนพื้นที่รับผิดชอบ' : 'แสดงพื้นที่รับผิดชอบ'}
              className={`p-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer flex items-center gap-1 active:scale-95 ${
                isZoneMode
                  ? 'bg-emerald-600 border-emerald-400 text-white shadow-xs'
                  : 'bg-purple-950/60 border-purple-400/30 text-purple-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold">พื้นที่</span>
            </button>

            {/* Google Sheet Button (Mobile) */}
            {onOpenSheetModal && (
              <button
                onClick={onOpenSheetModal}
                title="ข้อมูลสายจดหน่วย Google Sheet"
                className="p-1.5 rounded-lg border border-emerald-400/60 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white shadow-xs cursor-pointer flex items-center gap-1"
              >
                <FileSpreadsheet className={`w-3.5 h-3.5 text-emerald-200 ${isSheetLoading ? 'animate-bounce' : ''}`} />
                <span className="text-[10px] font-bold">ชีต</span>
              </button>
            )}

            {/* Add Meter Button */}
            <button
              onClick={onOpenAddModal}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-400 active:scale-95 text-purple-950 font-bold text-xs rounded-lg shadow-xs cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 fill-purple-950 shrink-0" />
              <span>เพิ่ม</span>
            </button>

            {/* Sidebar Toggle Button */}
            <button
              onClick={onToggleSidebar}
              className={`flex items-center gap-1 px-2 py-1.5 border rounded-lg text-xs font-medium transition-all shrink-0 cursor-pointer active:scale-95 ${
                isSidebarOpen
                  ? 'bg-amber-400 border-amber-400 text-purple-950 font-bold shadow-xs'
                  : 'bg-purple-950/60 border-purple-400/30 text-white'
              }`}
            >
              <List className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[10px] px-1 py-0.2 bg-purple-950/30 text-inherit rounded-full font-bold">
                {totalMetersCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Row 2: Reading Cycle Filter + Search Input */}
        <div className="flex items-center gap-1.5 w-full">
          {/* Segmented Cycle Selector */}
          <div className="flex items-center bg-purple-950/60 p-0.5 rounded-lg border border-purple-400/25 shrink-0">
            <button
              onClick={() => onSelectCycle('1')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCycle === '1'
                  ? 'bg-amber-400 text-purple-950 shadow-xs'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              วันที่ 1
            </button>
            <button
              onClick={() => onSelectCycle('20-21')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCycle === '20-21'
                  ? 'bg-amber-400 text-purple-950 shadow-xs'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              20-21
            </button>
            <button
              onClick={() => onSelectCycle('28-29')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCycle === '28-29'
                  ? 'bg-amber-400 text-purple-950 shadow-xs'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              28-29
            </button>
          </div>

          {/* Search bar */}
          <div className="relative flex-1 min-w-0">
            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-purple-300">
              <Search className="w-3.5 h-3.5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหา: CA, PEA, ชื่อ..."
              className="w-full pl-6.5 pr-6 py-1 bg-purple-950/60 focus:bg-purple-950/90 text-white placeholder-purple-300/70 text-xs rounded-lg border border-purple-400/25 focus:border-amber-400 focus:outline-none truncate"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-1.5 flex items-center text-purple-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
