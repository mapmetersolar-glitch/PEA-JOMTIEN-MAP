import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, MapPin, Navigation, Save, Crosshair, AlertCircle } from 'lucide-react';
import { MeterCoordinate, MeterStatus, STATUS_CONFIG, STATUS_LIST } from '../types/meter';

interface AddMeterModalProps {
  isOpen?: boolean;
  onClose: () => void;
  onSave: (meter: Omit<MeterCoordinate, 'id'> & { id?: string }) => void;
  initialMeter?: MeterCoordinate | null;
  onRequestPickLocation?: () => void;
  initialLat?: number;
  initialLng?: number;
}

export const AddMeterModal: React.FC<AddMeterModalProps> = ({
  isOpen = true,
  onClose,
  onSave,
  initialMeter,
  onRequestPickLocation,
  initialLat,
  initialLng,
}) => {
  const [peaNo, setPeaNo] = useState(initialMeter?.peaNo || '');
  const [ca, setCa] = useState(initialMeter?.ca || '');
  const [customerName, setCustomerName] = useState(initialMeter?.customerName || '');
  const [address, setAddress] = useState(initialMeter?.address || '');
  const [status, setStatus] = useState<MeterStatus>(initialMeter?.status || 'ใหม่');
  const [readingCycle, setReadingCycle] = useState<'1' | '20-21' | '28-29'>(
    initialMeter?.readingCycle || '1'
  );
  const [lat, setLat] = useState<number>(
    initialMeter?.lat ?? initialLat ?? 12.8915
  );
  const [lng, setLng] = useState<number>(
    initialMeter?.lng ?? initialLng ?? 100.8790
  );
  const [notes, setNotes] = useState(initialMeter?.notes || '');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPickingOnMap, setIsPickingOnMap] = useState(false);

  // Sync coords if picked on map externally
  useEffect(() => {
    if (initialLat !== undefined && initialLng !== undefined) {
      setLat(initialLat);
      setLng(initialLng);
      setIsPickingOnMap(false);
    }
  }, [initialLat, initialLng]);

  // Sync when initialMeter changes (editing mode)
  useEffect(() => {
    if (initialMeter) {
      setPeaNo(initialMeter.peaNo);
      setCa(initialMeter.ca);
      setCustomerName(initialMeter.customerName);
      setAddress(initialMeter.address);
      setStatus(initialMeter.status);
      setReadingCycle(initialMeter.readingCycle);
      setLat(initialMeter.lat);
      setLng(initialMeter.lng);
      setNotes(initialMeter.notes || '');
      setIsPickingOnMap(false);
    } else {
      setPeaNo('');
      setCa('');
      setCustomerName('');
      setAddress('');
      setStatus('ใหม่');
      setReadingCycle('1');
      if (initialLat !== undefined && initialLng !== undefined) {
        setLat(initialLat);
        setLng(initialLng);
      } else {
        setLat(12.8915);
        setLng(100.8790);
      }
      setNotes('');
      setIsPickingOnMap(false);
    }
  }, [initialMeter]);

  if (!isOpen) return null;

  const handleFetchCurrentGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('อุปกรณ์นี้ไม่รองรับการดึงพิกัด GPS');
      return;
    }

    setGpsLoading(true);
    setErrorMsg('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        setErrorMsg('ไม่สามารถเข้าถึงพิกัด GPS ได้ กรุณาอนุญาตตำแหน่งบนเบราว์เซอร์');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleStartPickOnMap = () => {
    setIsPickingOnMap(true);
    if (onRequestPickLocation) {
      onRequestPickLocation();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!peaNo.trim() || !ca.trim() || !customerName.trim()) {
      setErrorMsg('กรุณากรอกข้อมูลสำคัญที่มีเครื่องหมายดอกจัน (*) ให้ครบถ้วน');
      return;
    }

    onSave({
      ...(initialMeter ? { id: initialMeter.id } : {}),
      peaNo: peaNo.trim(),
      ca: ca.trim(),
      customerName: customerName.trim(),
      address: address.trim(),
      phone: initialMeter?.phone,
      status,
      readingCycle,
      lat,
      lng,
      phaseType: initialMeter?.phaseType || '1-Phase 15(45)A',
      meterBrand: initialMeter?.meterBrand || 'Mitsubishi',
      transformerId: initialMeter?.transformerId,
      lastReading: initialMeter?.lastReading ?? 0,
      prevReading: initialMeter?.prevReading ?? 0,
      lastReadDate: initialMeter?.lastReadDate || new Date().toISOString().split('T')[0],
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  // If in picking mode, show only top floating instruction bar so map is fully interactive
  if (isPickingOnMap) {
    return ReactDOM.createPortal(
      <div
        style={{ zIndex: 9999999 }}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999999] pointer-events-auto"
      >
        <div className="bg-amber-400 text-purple-950 font-bold px-4 py-2 rounded-full shadow-2xl flex items-center gap-3 border-2 border-white animate-pulse text-xs sm:text-sm">
          <Crosshair className="w-4 h-4 text-purple-950" />
          <span>คลิกบนแผนที่ ณ จุดที่ต้องการปักหมุดมิเตอร์</span>
          <button
            type="button"
            onClick={() => setIsPickingOnMap(false)}
            className="px-2.5 py-1 bg-purple-950 hover:bg-purple-900 text-white rounded-full text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            กลับฟอร์ม
          </button>
        </div>
      </div>,
      document.body
    );
  }

  // Full top-level modal mounted directly on document.body to ensure it is always above the map
  return ReactDOM.createPortal(
    <div
      style={{ zIndex: 9999999 }}
      className="fixed inset-0 z-[9999999] flex items-center justify-center p-2 sm:p-4 landscape:p-1.5 bg-slate-900/70 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="relative w-full max-w-lg landscape:max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[94vh] landscape:max-h-[96vh] my-auto animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#4e1666] bg-gradient-to-r from-[#441259] to-[#591a75] text-white px-4 sm:px-5 py-2.5 sm:py-3.5 landscape:py-2 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            <h3 className="font-bold text-xs sm:text-base tracking-tight text-white">
              {initialMeter ? 'แก้ไขข้อมูลพิกัดมิเตอร์' : 'เพิ่มพิกัดมิเตอร์ไฟฟ้าใหม่'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/10 p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-5 landscape:p-2.5 space-y-2.5 sm:space-y-3.5 landscape:space-y-2 overflow-y-auto pea-custom-scrollbar">
          {errorMsg && (
            <div className="p-2 sm:p-3 bg-red-50 border border-red-200 rounded-md text-red-700 flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Row 1: PEA No & CA No */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 landscape:gap-2">
            <div>
              <label className="block text-slate-700 font-semibold mb-0.5 sm:mb-1 text-xs">
                PEA No. (หมายเลขมิเตอร์) *
              </label>
              <input
                type="text"
                value={peaNo}
                onChange={(e) => setPeaNo(e.target.value)}
                placeholder="กรอกหมายเลขมิเตอร์"
                required
                className="w-full px-2.5 sm:px-3 py-1 sm:py-1.5 landscape:py-1 border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-600 focus:outline-none font-mono text-base sm:text-sm landscape:text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-0.5 sm:mb-1 text-xs">
                CA No. (หมายเลขผู้ใช้ไฟ) *
              </label>
              <input
                type="text"
                value={ca}
                onChange={(e) => setCa(e.target.value)}
                placeholder="เช่น 020018475621"
                required
                className="w-full px-2.5 sm:px-3 py-1 sm:py-1.5 landscape:py-1 border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-600 focus:outline-none font-mono text-base sm:text-sm landscape:text-xs"
              />
            </div>
          </div>

          {/* Row 2: Customer Name & Address (side-by-side in landscape) */}
          <div className="grid grid-cols-1 landscape:grid-cols-2 gap-2.5 sm:gap-3 landscape:gap-2">
            <div>
              <label className="block text-slate-700 font-semibold mb-0.5 sm:mb-1 text-xs">
                ชื่อผู้ใช้ไฟฟ้า *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="ชื่อ - นามสกุล หรือ นิติบุคคล"
                required
                className="w-full px-2.5 sm:px-3 py-1 sm:py-1.5 landscape:py-1 border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-600 focus:outline-none text-base sm:text-sm landscape:text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-0.5 sm:mb-1 text-xs">
                ที่อยู่
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-2.5 sm:px-3 py-1 sm:py-1.5 landscape:py-1 border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-600 focus:outline-none text-base sm:text-sm landscape:text-xs"
              />
            </div>
          </div>

          {/* Row 3: Reading Cycle & Device/Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 landscape:gap-2">
            <div>
              <label className="block text-slate-700 font-semibold mb-0.5 sm:mb-1 text-xs">
                รอบจดหน่วย *
              </label>
              <select
                value={readingCycle}
                onChange={(e) => setReadingCycle(e.target.value as any)}
                className="w-full px-2.5 sm:px-3 py-1 sm:py-1.5 landscape:py-1 border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-600 focus:outline-none text-base sm:text-sm landscape:text-xs bg-white"
              >
                <option value="1">รอบวันที่ 1</option>
                <option value="20-21">รอบวันที่ 20-21</option>
                <option value="28-29">รอบวันที่ 28-29</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-0.5 sm:mb-1 text-xs">
                เครื่องจดหน่วย *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MeterStatus)}
                className="w-full px-2.5 sm:px-3 py-1 sm:py-1.5 landscape:py-1 border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-600 focus:outline-none text-base sm:text-sm landscape:text-xs bg-white"
              >
                {/* เรียงลำดับตัวเลือก เริ่มจาก 'ใหม่', 'จดมือ', 'ชำรุด', '801', ... โดยแสดงเฉพาะชื่อ ไม่ต้องมีข้อความหลัง '-' */}
                <option value="ใหม่">ใหม่</option>
                <option value="จดมือ">จดมือ</option>
                <option value="ชำรุด">ชำรุด</option>
                {STATUS_LIST.filter((s) => !['ใหม่', 'จดมือ', 'ชำรุด'].includes(s)).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_CONFIG[s].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: GPS Coordinates & Notes (side-by-side in landscape) */}
          <div className="grid grid-cols-1 landscape:grid-cols-2 gap-2.5 sm:gap-3 landscape:gap-2 items-start">
            {/* GPS Coordinates Picker */}
            <div className="bg-slate-50 p-2.5 sm:p-3 landscape:p-2 rounded-lg border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-semibold text-slate-800">
                  พิกัด GPS (Lat, Lng)
                </span>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={handleFetchCurrentGps}
                    disabled={gpsLoading}
                    className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded text-[10px] sm:text-[11px] font-medium text-slate-700 flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Navigation className="w-3 h-3 text-emerald-600" />
                    <span>{gpsLoading ? 'กำลังดึง...' : 'ดึงพิกัด'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartPickOnMap}
                    className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-amber-400 hover:bg-amber-300 text-purple-950 font-bold rounded text-[10px] sm:text-[11px] flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Crosshair className="w-3 h-3" />
                    <span>คลิกบนแผนที่</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:gap-2 font-mono">
                <div>
                  <span className="text-[9px] sm:text-[10px] text-slate-400">ละติจูด (Lat)</span>
                  <input
                    type="number"
                    step="any"
                    value={lat}
                    onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-0.5 sm:py-1 bg-white border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
                <div>
                  <span className="text-[9px] sm:text-[10px] text-slate-400">ลองจิจูด (Lng)</span>
                  <input
                    type="number"
                    step="any"
                    value={lng}
                    onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-0.5 sm:py-1 bg-white border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Notes (หมายเหตุ) */}
            <div>
              <label className="block text-slate-700 font-semibold mb-0.5 sm:mb-1 text-xs">
                หมายเหตุ
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="เช่น เสาหน้าปากซอย 2 มีสุนัขดุ..."
                className="w-full px-2.5 sm:px-3 py-1 sm:py-1.5 landscape:py-1 border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-600 focus:outline-none text-base sm:text-sm landscape:text-xs resize-none"
              />
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-2 sm:pt-3 landscape:pt-1.5 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 sm:px-4 py-1.5 sm:py-2 landscape:py-1 border border-slate-300 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-4 sm:px-5 py-1.5 sm:py-2 landscape:py-1 bg-purple-900 hover:bg-purple-950 text-white rounded-md text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>บันทึกข้อมูลพิกัด</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
