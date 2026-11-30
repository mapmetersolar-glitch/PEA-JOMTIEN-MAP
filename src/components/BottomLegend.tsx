import React, { useRef, useState, useEffect } from 'react';
import L from 'leaflet';
import { Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { MeterStatus, STATUS_CONFIG, STATUS_LIST, ReadingCycle } from '../types/meter';
import { GoogleSheetData } from '../types/sheet';

interface BottomLegendProps {
  activeStatusFilter: MeterStatus | null;
  onSelectStatusFilter: (status: MeterStatus | null) => void;
  sheetData?: GoogleSheetData;
  selectedCycle?: ReadingCycle;
}

export const BottomLegend: React.FC<BottomLegendProps> = ({
  activeStatusFilter,
  onSelectStatusFilter,
  sheetData,
  selectedCycle,
}) => {
  const legendRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Disable Leaflet's map-drag interception so native touch-scroll and clicks work 100% reliably
  useEffect(() => {
    if (legendRef.current) {
      L.DomEvent.disableClickPropagation(legendRef.current);
      L.DomEvent.disableScrollPropagation(legendRef.current);
    }
  }, []);

  const checkScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    checkScroll();
    const handleResize = () => checkScroll();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleScrollBy = (offset: number) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(checkScroll, 200);
    }
  };

  return (
    <div
      ref={legendRef}
      style={{ zIndex: 1200 }}
      className="absolute bottom-1.5 landscape:bottom-1 sm:bottom-2.5 left-2 landscape:left-2 sm:left-3 right-2 sm:right-auto max-w-[calc(100vw-16px)] sm:max-w-max pointer-events-auto select-none"
    >
      <div className="flex items-center bg-white/95 backdrop-blur-md px-2 sm:px-3 landscape:px-2 py-0.5 landscape:py-0.5 sm:py-1 rounded-full shadow-lg border border-slate-200/90 text-xs text-slate-700 min-w-0">
        {/* Pinned Label on the left: สีหมุด: */}
        <div className="flex items-center gap-1 font-bold text-slate-800 shrink-0 mr-1 sm:mr-1.5 landscape:mr-1 pr-1.5 landscape:pr-1 border-r border-slate-200">
          <Filter className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-700 shrink-0" />
          <span className="whitespace-nowrap font-bold text-purple-950 text-[10px] sm:text-xs landscape:text-[10px]">สีหมุด:</span>
        </div>

        {/* Scroll Left Button (Visible on mobile when scrolled right) */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => handleScrollBy(-130)}
            className="sm:hidden flex items-center justify-center w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-950 shrink-0 mr-1 cursor-pointer transition-colors shadow-2xs"
            title="เลื่อนซ้าย"
          >
            <ChevronLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        )}

        {/* Scrollable button track with hardware touch-scroll enabled */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          style={{
            touchAction: 'pan-x',
            WebkitOverflowScrolling: 'touch',
            overscrollBehaviorX: 'contain',
          }}
          className="flex items-center flex-nowrap gap-1 sm:gap-1.5 landscape:gap-1 overflow-x-auto scroll-smooth py-0.5 min-w-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {STATUS_LIST.map((statusCode) => {
            const item = STATUS_CONFIG[statusCode];
            const isActive = activeStatusFilter === statusCode;
            const reader = sheetData?.currentReaders.find((r) => r.newDevice === statusCode);
            const quota = sheetData?.quotas.find((q) => q.device === statusCode);

            let tooltip = `${item.label} - ${item.description}`;
            if (reader) {
              tooltip = `เครื่อง ${item.label} (${reader.name} ${reader.position})`;
              if (quota) {
                tooltip += ` | รวม ${quota.countTotal} ราย (รอบ 1: ${quota.countCycle1}, 20-21: ${quota.countCycle20_21}, 28-29: ${quota.countCycle28_29})`;
              }
            }
            tooltip += ' • คลิกเพื่อซูมดูบริเวณนี้';

            return (
              <button
                key={statusCode}
                type="button"
                onClick={() => onSelectStatusFilter(isActive ? null : statusCode)}
                title={tooltip}
                className={`inline-flex items-center gap-1 sm:gap-1.5 landscape:gap-1 px-1.5 sm:px-2 landscape:px-1.5 py-0.5 landscape:py-0.2 sm:py-1 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-xs border text-[10px] sm:text-xs landscape:text-[10px] font-semibold active:scale-95 ${
                  isActive
                    ? 'bg-purple-700 text-white font-bold border-purple-800 ring-2 ring-purple-300 shadow-sm scale-105'
                    : 'bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-950 border-slate-200/90 hover:border-purple-300'
                }`}
              >
                <span
                  className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 shadow-2xs ring-1 ring-black/15"
                  style={{ backgroundColor: item.hexColor }}
                />
                <span className={isActive ? 'text-white font-bold' : 'font-medium'}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scroll Right Button (Visible on mobile when more items to the right) */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => handleScrollBy(130)}
            className="sm:hidden flex items-center justify-center w-6 h-6 rounded-full bg-purple-700 hover:bg-purple-800 text-white shrink-0 ml-1 cursor-pointer transition-colors shadow-xs animate-pulse"
            title="เลื่อนดูสีหมุดเพิ่มเติม"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
