import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { MeterMap } from './components/MeterMap';
import { CoordinateList } from './components/CoordinateList';
import { BottomLegend } from './components/BottomLegend';
import { MeterDetailModal } from './components/MeterDetailModal';
import { AddMeterModal } from './components/AddMeterModal';
import { GoogleSheetModal } from './components/GoogleSheetModal';
import { MeterCoordinate, MeterStatus, ReadingCycle, getClosestReadingCycle } from './types/meter';
import { GoogleSheetData, DEFAULT_SHEET_ID } from './types/sheet';
import {
  fetchGoogleSheetData,
  fetchAllMeterCoordinatesFromSheet,
  loadSheetDataFromStorage,
  INITIAL_SHEET_DATA,
  getSavedSheetId,
} from './services/googleSheetService';
import { INITIAL_METERS } from './data/initialMeters';
import { Download, RefreshCw, Eye, Sparkles, Calendar, List } from 'lucide-react';

const STORAGE_KEY = 'pea_jomtien_meters_v3_live';

export default function App() {
  // Load meters from LocalStorage or use INITIAL_METERS
  const [meters, setMeters] = useState<MeterCoordinate[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load meters from storage:', e);
    }
    return INITIAL_METERS;
  });

  // Google Sheet integration state (ID: 1Cntab-FZbseWYGqmQlEyKpwGlqXw6xst3Ih5JNicsPQ)
  const [sheetData, setSheetData] = useState<GoogleSheetData>(() => {
    return loadSheetDataFromStorage() || INITIAL_SHEET_DATA;
  });
  const [isSheetLoading, setIsSheetLoading] = useState(false);
  const [isSheetModalOpen, setIsSheetModalOpen] = useState(false);

  // Auto-fetch and update Google Sheet summary + all 3 cycle meter tabs on mount
  useEffect(() => {
    let isMounted = true;
    const loadLiveSheet = async () => {
      try {
        setIsSheetLoading(true);
        const sheetId = getSavedSheetId();
        const [freshSummary, meterSync] = await Promise.all([
          fetchGoogleSheetData(sheetId),
          fetchAllMeterCoordinatesFromSheet(sheetId),
        ]);
        if (!isMounted) return;
        if (freshSummary) {
          setSheetData(freshSummary);
        }
        if (meterSync && meterSync.meters.length > 0) {
          setMeters((prev) => {
            const customLocalMeters = prev.filter((m) => m.id.startsWith('meter-'));
            return [...customLocalMeters, ...meterSync.meters];
          });
        }
      } catch (err) {
        console.warn('Initial Google Sheet sync error:', err);
      } finally {
        if (isMounted) setIsSheetLoading(false);
      }
    };
    loadLiveSheet();
    return () => {
      isMounted = false;
    };
  }, []);

  // Save to LocalStorage whenever meters change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(meters));
    } catch (e) {
      console.error('Failed to save meters to storage:', e);
    }
  }, [meters]);

  // Initial cycle dynamically determined by closest day to current date (e.g. Day 5 -> '1', Day 19 -> '20-21')
  const [selectedCycle, setSelectedCycle] = useState<ReadingCycle>(() => getClosestReadingCycle());
  const [activeStatusFilter, setActiveStatusFilter] = useState<MeterStatus | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMeterId, setSelectedMeterId] = useState<string | null>(null);

  // UI Panels
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isZoneMode, setIsZoneMode] = useState(true);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMeter, setEditingMeter] = useState<MeterCoordinate | null>(null);
  const [inspectingMeter, setInspectingMeter] = useState<MeterCoordinate | null>(null);

  // Map click-to-pick location state
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Filtered Meters: strictly by the selected cycle (no 'all' mode)
  const filteredMeters = useMemo(() => {
    return meters.filter((meter) => {
      // Must match the selected reading cycle
      if (meter.readingCycle !== selectedCycle) {
        return false;
      }

      // Filter by status/device if clicked in legend
      if (activeStatusFilter && meter.status !== activeStatusFilter) {
        return false;
      }

      // Filter by search query (CA, PEA No, Customer Name, Address, Transformer)
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchesPea = meter.peaNo.toLowerCase().includes(query);
        const matchesCa = meter.ca.toLowerCase().includes(query);
        const matchesName = meter.customerName.toLowerCase().includes(query);
        const matchesAddr = meter.address.toLowerCase().includes(query);
        const matchesTR = meter.transformerId?.toLowerCase().includes(query) ?? false;
        const matchesNotes = meter.notes?.toLowerCase().includes(query) ?? false;

        return matchesPea || matchesCa || matchesName || matchesAddr || matchesTR || matchesNotes;
      }

      return true;
    });
  }, [meters, selectedCycle, activeStatusFilter, searchQuery]);

  // All meters in currently selected cycle (without pin status or search filter)
  const currentCycleAllMeters = useMemo(() => {
    return meters.filter((m) => m.readingCycle === selectedCycle);
  }, [meters, selectedCycle]);

  const selectedMeter = useMemo(() => {
    return meters.find((m) => m.id === selectedMeterId) || null;
  }, [meters, selectedMeterId]);

  // Handlers
  const handleSelectMeter = (meter: MeterCoordinate) => {
    setSelectedMeterId(meter.id);
  };

  const handleSelectStatusFilter = (status: MeterStatus | null) => {
    setActiveStatusFilter(status);
    setSelectedMeterId(null);
  };

  const handleOpenDetailModal = (meter: MeterCoordinate) => {
    setInspectingMeter(meter);
  };

  const handleSaveMeter = (meterData: Omit<MeterCoordinate, 'id'> & { id?: string }) => {
    if (meterData.id) {
      // Editing existing meter
      setMeters((prev) =>
        prev.map((m) => (m.id === meterData.id ? ({ ...m, ...meterData } as MeterCoordinate) : m))
      );
      if (inspectingMeter?.id === meterData.id) {
        setInspectingMeter((prev) => (prev ? ({ ...prev, ...meterData } as MeterCoordinate) : null));
      }
    } else {
      // Adding new meter
      const newMeter: MeterCoordinate = {
        ...meterData,
        id: `meter-${Date.now()}`,
        routeSeq: meters.length + 1,
      };
      setMeters((prev) => [newMeter, ...prev]);
      setSelectedMeterId(newMeter.id);
    }
    setEditingMeter(null);
    setPickedLocation(null);
  };

  const handleUpdateStatus = (id: string, newStatus: MeterStatus) => {
    setMeters((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: newStatus } : m))
    );
    if (inspectingMeter?.id === id) {
      setInspectingMeter((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const handleLocationPickedOnMap = (lat: number, lng: number) => {
    setIsPickingLocation(false);
    setPickedLocation({ lat, lng });
    setIsAddModalOpen(true);
  };

  const handleExportCSV = () => {
    const headers = [
      'PEA_No',
      'Customer_Name',
      'CA_No',
      'Status_Device',
      'Reading_Cycle',
      'Meter_Brand',
      'Latitude',
      'Longitude',
      'Address',
      'Phone',
      'Transformer_ID',
      'Last_Reading_kWh',
      'Previous_Reading_kWh',
      'Last_Read_Date'
    ];

    const rows = filteredMeters.map((m) => [
      `"${m.peaNo}"`,
      `"${m.customerName}"`,
      `"${m.ca}"`,
      `"${m.status}"`,
      `"${m.readingCycle}"`,
      `"${m.meterBrand || 'Mitsubishi'}"`,
      m.lat,
      m.lng,
      `"${m.address.replace(/"/g, '""')}"`,
      `"${m.phone || ''}"`,
      `"${m.transformerId || ''}"`,
      m.lastReading ?? '',
      m.prevReading ?? '',
      `"${m.lastReadDate || ''}"`
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PEA_Jomtien_Coordinates_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetToDefault = () => {
    if (confirm('คุณต้องการรีเซ็ตข้อมูลพิกัดมิเตอร์กลับเป็นค่าเริ่มต้นตามหน้าจอ กฟส.จอมเทียน หรือไม่?')) {
      setMeters(INITIAL_METERS);
      setSelectedMeterId(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleRefreshSheet = async (customId?: string) => {
    setIsSheetLoading(true);
    try {
      const idToFetch = customId || sheetData.sheetId || DEFAULT_SHEET_ID;
      const [updatedSummary, meterSync] = await Promise.all([
        fetchGoogleSheetData(idToFetch),
        fetchAllMeterCoordinatesFromSheet(idToFetch),
      ]);
      setSheetData(updatedSummary);
      if (meterSync && meterSync.meters.length > 0) {
        setMeters((prev) => {
          const customLocalMeters = prev.filter((m) => m.id.startsWith('meter-'));
          return [...customLocalMeters, ...meterSync.meters];
        });
      }
    } catch (e) {
      console.error('Failed to update Google Sheet data:', e);
      throw e;
    } finally {
      setIsSheetLoading(false);
    }
  };

  const handleFilterByDevice = (device: MeterStatus) => {
    setActiveStatusFilter(device);
    setSelectedMeterId(null);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-100 font-sans">
      {/* Top Application Header */}
      <Header
        selectedCycle={selectedCycle}
        onSelectCycle={(cycle) => {
          setSelectedCycle(cycle);
          setSelectedMeterId(null);
          setActiveStatusFilter(null);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAddModal={() => {
          setEditingMeter(null);
          setIsPickingLocation(false);
          setIsAddModalOpen(true);
        }}
        onOpenSheetModal={() => setIsSheetModalOpen(true)}
        isSheetLoading={isSheetLoading}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isZoneMode={isZoneMode}
        onToggleZoneMode={() => setIsZoneMode(!isZoneMode)}
        totalMetersCount={filteredMeters.length}
        todayDay={new Date().getDate()}
        autoSelectedCycle={getClosestReadingCycle()}
      />

      {/* Main Workspace: Map & Right Sidebar */}
      <main className="flex-1 relative flex overflow-hidden">
        {/* Interactive Map View */}
        <div className="flex-1 relative h-full">
          <MeterMap
            meters={filteredMeters}
            allCycleMeters={currentCycleAllMeters}
            selectedMeter={selectedMeter}
            onSelectMeter={(meter) => {
              handleSelectMeter(meter);
            }}
            onOpenDetailModal={handleOpenDetailModal}
            isZoneMode={isZoneMode}
            selectedCycle={selectedCycle}
            activeStatusFilter={activeStatusFilter}
            isPickingLocation={isPickingLocation}
            onLocationPicked={handleLocationPickedOnMap}
            isSidebarOpen={isSidebarOpen}
          />

          {/* Floating Bottom Legend matching screenshot */}
          <BottomLegend
            activeStatusFilter={activeStatusFilter}
            onSelectStatusFilter={handleSelectStatusFilter}
            sheetData={sheetData}
            selectedCycle={selectedCycle}
          />

          {/* Floating Utilities (Export CSV, Google Sheet sync & Reset) at Bottom-Right */}
          <div className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 landscape:bottom-1 landscape:right-2 z-20 hidden sm:flex landscape:hidden md:landscape:flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-2.5 py-1.5 rounded-lg shadow-md border border-slate-200/80 text-xs">
            <button
              onClick={() => setIsSheetModalOpen(true)}
              className="flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-semibold px-2 py-1 rounded hover:bg-emerald-50 transition-colors cursor-pointer"
              title="ดูข้อมูลสายจดหน่วยจาก Google Sheet"
            >
              <RefreshCw className={`w-3 h-3 text-emerald-600 ${isSheetLoading ? 'animate-spin' : ''}`} />
              <span>ชีตสายจด</span>
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1 text-slate-700 hover:text-purple-900 font-medium px-2 py-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
              title="ส่งออกรายการเป็นไฟล์ CSV"
            >
              <Download className="w-3.5 h-3.5 text-purple-700" />
              <span>ส่งออก CSV</span>
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={handleResetToDefault}
              className="flex items-center gap-1 text-slate-500 hover:text-slate-700 font-medium px-1.5 py-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
              title="คืนค่าพิกัดเริ่มต้น"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          {/* Quick Floating Button on Mobile to view Coordinate List */}
          {!isSidebarOpen && (
            <button
              onClick={() => setIsSidebarOpen(true)}
              style={{ zIndex: 1100 }}
              className="sm:hidden absolute bottom-14 right-2.5 z-[1100] bg-[#4e1666] hover:bg-[#5e1b7c] text-white px-3 py-2 rounded-full shadow-xl border border-purple-300/40 flex items-center gap-1.5 text-xs font-bold active:scale-95 transition-transform backdrop-blur-md cursor-pointer"
              title="เปิดรายการพิกัด"
            >
              <List className="w-4 h-4 text-amber-300" />
              <span>รายการ ({filteredMeters.length})</span>
            </button>
          )}
        </div>

        {/* Right Sidebar List matching screenshot */}
        {isSidebarOpen && (
          <CoordinateList
            meters={filteredMeters}
            selectedMeterId={selectedMeterId}
            onSelectMeter={handleSelectMeter}
            onClose={() => setIsSidebarOpen(false)}
            selectedCycle={selectedCycle}
            onOpenDetailModal={handleOpenDetailModal}
          />
        )}
      </main>

      {/* Detail Inspection Modal */}
      {inspectingMeter && (
        <MeterDetailModal
          meter={inspectingMeter}
          onClose={() => setInspectingMeter(null)}
          onEdit={(m) => {
            setEditingMeter(m);
            setIsAddModalOpen(true);
          }}
          onUpdateStatus={handleUpdateStatus}
        />
      )}

      {/* Add / Edit Meter Modal */}
      {isAddModalOpen && (
        <AddMeterModal
          initialMeter={editingMeter}
          initialLat={pickedLocation?.lat}
          initialLng={pickedLocation?.lng}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingMeter(null);
            setPickedLocation(null);
          }}
          onSave={handleSaveMeter}
          onRequestPickLocation={() => {
            setIsPickingLocation(true);
          }}
        />
      )}

      {/* Google Sheet Data & Live Sync Modal */}
      {isSheetModalOpen && (
        <GoogleSheetModal
          sheetData={sheetData}
          isLoading={isSheetLoading}
          onRefresh={handleRefreshSheet}
          onClose={() => setIsSheetModalOpen(false)}
          onFilterByDevice={handleFilterByDevice}
          mapCounts={{
            cycle1: meters.filter((m) => m.readingCycle === '1').length,
            cycle20_21: meters.filter((m) => m.readingCycle === '20-21').length,
            cycle28_29: meters.filter((m) => m.readingCycle === '28-29').length,
            total: meters.length,
          }}
        />
      )}
    </div>
  );
}
