import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, Crosshair, Navigation, MapPin, X, Check } from 'lucide-react';
import { MeterCoordinate, MeterStatus, ReadingCycle, STATUS_CONFIG } from '../types/meter';
import { ZONE_BOUNDARIES, ZoneBoundaryItem } from '../data/zoneBoundaries';

type MapLayerId = 'streets' | 'google_streets' | 'google_hybrid' | 'google_terrain' | 'carto';

interface MapLayerOption {
  id: MapLayerId;
  label: string;
  shortLabel: string;
  url: string;
  attribution: string;
  previewUrl: string;
  fallbackBg: string;
}

const MAP_LAYER_OPTIONS: MapLayerOption[] = [
  {
    id: 'streets',
    label: 'ค่าเริ่มต้น (OSM)',
    shortLabel: 'ค่าเริ่มต้น',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap | PEA Jomtien',
    previewUrl: 'https://tile.openstreetmap.org/13/6392/3800.png',
    fallbackBg: 'linear-gradient(135deg, #e2ece9 0%, #cde0d8 50%, #f1efe7 100%)',
  },
  {
    id: 'google_streets',
    label: 'Google ถนน',
    shortLabel: 'Google Map',
    url: 'https://mt1.google.com/vt/lyrs=m&hl=th&x={x}&y={y}&z={z}',
    attribution: '© Google Maps | PEA Jomtien',
    previewUrl: 'https://mt1.google.com/vt/lyrs=m&hl=th&x=6392&y=3800&z=13',
    fallbackBg: 'linear-gradient(135deg, #e8f0fe 0%, #fef3c7 60%, #e5e7eb 100%)',
  },
  {
    id: 'google_hybrid',
    label: 'ดาวเทียม',
    shortLabel: 'ดาวเทียม',
    url: 'https://mt1.google.com/vt/lyrs=y&hl=th&x={x}&y={y}&z={z}',
    attribution: '© Google Satellite | PEA Jomtien',
    previewUrl: 'https://mt1.google.com/vt/lyrs=y&hl=th&x=6392&y=3800&z=13',
    fallbackBg: 'linear-gradient(135deg, #1b4332 0%, #2d6a4f 50%, #081c15 100%)',
  },
  {
    id: 'google_terrain',
    label: 'ภูมิประเทศ',
    shortLabel: 'ภูมิประเทศ',
    url: 'https://mt1.google.com/vt/lyrs=p&hl=th&x={x}&y={y}&z={z}',
    attribution: '© Google Terrain | PEA Jomtien',
    previewUrl: 'https://mt1.google.com/vt/lyrs=p&hl=th&x=6392&y=3800&z=13',
    fallbackBg: 'linear-gradient(135deg, #d8f3dc 0%, #b7e4c7 50%, #95d5b2 100%)',
  },
  {
    id: 'carto',
    label: 'โทนเรียบ',
    shortLabel: 'โทนเรียบ',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '© OpenStreetMap, © CartoDB | PEA Jomtien',
    previewUrl: 'https://a.basemaps.cartocdn.com/light_all/13/6392/3800.png',
    fallbackBg: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
  },
];

interface MeterMapProps {
  meters: MeterCoordinate[];
  allCycleMeters?: MeterCoordinate[];
  selectedMeter: MeterCoordinate | null;
  onSelectMeter: (meter: MeterCoordinate) => void;
  onOpenDetailModal: (meter: MeterCoordinate) => void;
  isZoneMode: boolean;
  selectedCycle: ReadingCycle;
  activeStatusFilter: MeterStatus | null;
  isPickingLocation: boolean;
  onLocationPicked: (lat: number, lng: number) => void;
  isSidebarOpen?: boolean;
}

const JOMTIEN_CENTER: [number, number] = [12.8750, 100.9400];

export const MeterMap: React.FC<MeterMapProps> = ({
  meters,
  allCycleMeters,
  selectedMeter,
  onSelectMeter,
  onOpenDetailModal,
  isZoneMode,
  selectedCycle,
  activeStatusFilter,
  isPickingLocation,
  onLocationPicked,
  isSidebarOpen,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const layerControlRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Map<string, L.Marker>>(new Map());

  const [tileLayerType, setTileLayerType] = useState<MapLayerId>('streets');
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [activeZoneHover, setActiveZoneHover] = useState<string | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Initialize map with ResizeObserver to prevent any gray tile gaps when containers resize
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: JOMTIEN_CENTER,
      zoom: 12,
      zoomControl: false,
    });

    // Custom zoom control in top-left
    L.control.zoom({ position: 'topleft' }).addTo(map);

    // Initial tile layer (OpenStreetMap)
    const streetsLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors | กฟส.จอมเทียน',
    });
    streetsLayer.addTo(map);
    tileLayerRef.current = streetsLayer;

    // Layer group for responsibility zone polygons (added beneath markers)
    const zonesGroup = L.layerGroup().addTo(map);
    zonesLayerRef.current = zonesGroup;

    // Layer group for meter markers (rendered on top of polygons)
    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;

    mapInstanceRef.current = map;

    // Observe container size changes (e.g. sidebar open/close, responsive orientation change)
    const resizeObserver = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize({ pan: false });
      }
    });
    resizeObserver.observe(mapContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Invalidate map size when sidebar opens or closes to immediately re-render tiles across full width
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.invalidateSize();
    const t1 = setTimeout(() => map.invalidateSize(), 50);
    const t2 = setTimeout(() => map.invalidateSize(), 150);
    const t3 = setTimeout(() => map.invalidateSize(), 300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isSidebarOpen]);

  // Prevent Leaflet from capturing clicks/scrolls inside the Google Maps-style layer switcher
  useEffect(() => {
    if (layerControlRef.current) {
      L.DomEvent.disableClickPropagation(layerControlRef.current);
      L.DomEvent.disableScrollPropagation(layerControlRef.current);
    }
  }, []);

  // Handle tile layer change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const selectedOption =
      MAP_LAYER_OPTIONS.find((opt) => opt.id === tileLayerType) || MAP_LAYER_OPTIONS[0];

    const newLayer = L.tileLayer(selectedOption.url, {
      maxZoom: 19,
      attribution: selectedOption.attribution,
    });
    newLayer.addTo(map);
    tileLayerRef.current = newLayer;
  }, [tileLayerType]);

  // Handle map click for picking location
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      setShowLayerMenu(false);
      if (isPickingLocation) {
        onLocationPicked(e.latlng.lat, e.latlng.lng);
      }
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [isPickingLocation, onLocationPicked]);

  // Render Responsibility Zone Polygons (พื้นที่รับผิดชอบ 8 เขต/วัน)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const zonesGroup = zonesLayerRef.current;
    if (!map || !zonesGroup) return;

    zonesGroup.clearLayers();

    if (!isZoneMode) return;

    const zones: ZoneBoundaryItem[] = ZONE_BOUNDARIES[selectedCycle] || [];

    zones.forEach((zone) => {
      // Create polygon with dashed border and shaded fill (fillOpacity: 0.28) so map details underneath remain clearly visible
      const polygon = L.polygon(zone.coords, {
        color: zone.color,
        fillColor: zone.fillColor,
        fillOpacity: 0.28,
        weight: 2.5,
        dashArray: '6, 6',
        lineCap: 'round',
        lineJoin: 'round',
      });

      // Hover interaction for enhanced shading feedback
      polygon.on('mouseover', () => {
        polygon.setStyle({
          fillOpacity: 0.45,
          weight: 3.5,
        });
        setActiveZoneHover(zone.id);
      });

      polygon.on('mouseout', () => {
        polygon.setStyle({
          fillOpacity: 0.28,
          weight: 2.5,
        });
        setActiveZoneHover(null);
      });

      // Tooltip displaying Zone ID with HCTH label
      polygon.bindTooltip(
        `
        <div style="font-family: 'Prompt', sans-serif; font-size: 11px; font-weight: 700; color: #1e293b; padding: 2px;">
          HCTH: <span style="color: ${zone.color}; font-weight: 800;">${zone.id}</span>
        </div>
      `,
        { sticky: true, opacity: 0.95, direction: 'top' }
      );

      polygon.addTo(zonesGroup);
    });
  }, [isZoneMode, selectedCycle]);

  // Update meter markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();
    markerMapRef.current.clear();

    meters.forEach((meter) => {
      const isSelected = selectedMeter?.id === meter.id;
      const statusInfo = STATUS_CONFIG[meter.status] || {
        hexColor: '#64748b',
        label: meter.status,
        textHexColor: '#ffffff',
      };
      const pinTextColor = statusInfo.textHexColor || '#ffffff';

      // DivIcon with compact circular pin size (25px) so high-density data doesn't clutter map view
      const isLongText = statusInfo.label.length > 3;
      const fontSize = isLongText ? '8px' : '9.5px';
      const pinSize = 25; // Compact size, clean visibility even with high density
      const halfSize = pinSize / 2;

      const icon = L.divIcon({
        className: 'custom-pea-pin-container',
        html: `
          <div class="pea-map-pin ${isSelected ? 'is-selected' : ''}" style="background-color: ${statusInfo.hexColor}; color: ${pinTextColor}; width: ${pinSize}px; height: ${pinSize}px; font-size: ${fontSize};">
            <span style="line-height: 1; letter-spacing: ${isLongText ? '-0.04em' : 'normal'}; display: inline-block;">${statusInfo.label}</span>
          </div>
        `,
        iconSize: [pinSize, pinSize],
        iconAnchor: [halfSize, halfSize],
        popupAnchor: [0, -halfSize - 3],
      });

      const marker = L.marker([meter.lat, meter.lng], { icon });

      // Popup on click: Line 1 = PEA + status badge, Line 2 = CA (bold), Line 3 = Customer name, Line 4 = Address
      marker.bindPopup(`
        <div style="font-family: 'Prompt', sans-serif; min-width: 220px; padding: 2px;">
          <!-- บรรทัดที่ 1: PEA No และ Badge รหัสสถานะ -->
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px;">
            <strong style="color: #441259; font-size: 13px;">PEA: ${meter.peaNo}</strong>
            <span style="background-color: ${statusInfo.hexColor}; color: ${pinTextColor}; padding: 1px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">
              ${statusInfo.label}
            </span>
          </div>

          <!-- บรรทัดที่ 2: เลื่อน CA ขึ้นมาบรรทัดที่ 2 พร้อมทำตัวหนังสือเข้ม -->
          <div style="font-size: 12.5px; color: #0f172a; font-weight: 700; font-family: 'JetBrains Mono', 'Prompt', monospace; margin-bottom: 3px;">
            CA: <strong>${meter.ca}</strong>
          </div>

          <!-- บรรทัดที่ 3: ชื่อผู้ใช้ไฟฟ้า -->
          <div style="font-size: 12px; color: #334155; font-weight: 600; margin-bottom: 2px;">${meter.customerName}</div>

          <!-- บรรทัดที่ 4: ที่อยู่ -->
          <div style="font-size: 10.5px; color: #64748b; margin-top: 2px; line-height: 1.35;">${meter.address}</div>

          <!-- รายละเอียดเพิ่มเติม: ยี่ห้อมิเตอร์ & รอบวันที่ -->
          <div style="font-size: 11px; color: #475569; margin-top: 5px; border-top: 1px solid #f1f5f9; padding-top: 4px;">
            ยี่ห้อมิเตอร์: <strong style="color: #4e1666;">${meter.meterBrand || 'Mitsubishi'}</strong>
          </div>
          <div style="font-size: 11px; color: #475569; margin-top: 2px;">
            รอบวันที่: <strong>${meter.readingCycle}</strong>
          </div>
          
          <!-- ปุ่มนำทาง Google Map -->
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=${meter.lat},${meter.lng}"
            target="_blank"
            rel="noopener noreferrer"
            style="display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 8px; padding: 7px 10px; background-color: #1a73e8; color: #ffffff; border-radius: 8px; font-size: 11px; font-weight: 600; text-decoration: none; box-shadow: 0 1px 3px rgba(0,0,0,0.15);"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="3 11 22 2 13 21 11 13 3 11"/>
            </svg>
            <span>นำทาง (Google Map)</span>
          </a>
        </div>
      `, {
        autoPan: true,
        autoPanPaddingTopLeft: L.point(12, 44),
        autoPanPaddingBottomRight: L.point(12, 40),
        maxWidth: 260,
      });

      marker.on('click', () => {
        onSelectMeter(meter);
      });

      marker.addTo(markersGroup);
      markerMapRef.current.set(meter.id, marker);
    });
  }, [meters, selectedMeter, onSelectMeter]);

  // Dedicated viewport effect: Zooms into pin color filter or zooms out to full overview
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // If an individual meter pin was explicitly clicked by the user, let its dedicated handler manage it
    if (selectedMeter) return;

    if (activeStatusFilter) {
      // 1. "เวลากด ฟังก์ชั่น "กรองสีหมุด" ให้ซูมแผนที่ ให้มองบริเวณนั้นง่ายและสะดวก"
      const matchingMeters = (allCycleMeters || meters).filter(
        (m) => m.status === activeStatusFilter && m.readingCycle === selectedCycle
      );

      if (matchingMeters.length > 0) {
        if (matchingMeters.length === 1) {
          // Exactly 1 pin: Zoom directly into that meter with street-level view (zoom 17) and open popup
          const singleMeter = matchingMeters[0];
          map.flyTo([singleMeter.lat, singleMeter.lng], 17, {
            duration: 0.85,
          });
          const marker = markerMapRef.current.get(singleMeter.id);
          if (marker) {
            setTimeout(() => {
              marker.openPopup();
            }, 550);
          }
        } else {
          // Multiple pins: Frame all matching pins in the viewport comfortably
          const bounds = L.latLngBounds(matchingMeters.map((m) => [m.lat, m.lng]));
          if (typeof map.flyToBounds === 'function') {
            map.flyToBounds(bounds, {
              padding: [60, 60],
              maxZoom: 16,
              duration: 0.85,
            });
          } else {
            map.fitBounds(bounds, {
              padding: [60, 60],
              maxZoom: 16,
            });
          }
        }
      }
    } else {
      // 2. "เวลาไม่กด ฟังก์ชั่น "กรองสีหมุด" ให้เห็นแผนที่ ภาพรวมทั้งหมด"
      // Show total overview map of current cycle
      const zones = ZONE_BOUNDARIES[selectedCycle] || [];
      if (isZoneMode && zones.length > 0) {
        const allZoneCoords: [number, number][] = zones.flatMap((z) => z.coords);
        const bounds = L.latLngBounds(allZoneCoords);
        if (typeof map.flyToBounds === 'function') {
          map.flyToBounds(bounds, {
            padding: [35, 35],
            maxZoom: 13,
            duration: 0.85,
          });
        } else {
          map.fitBounds(bounds, {
            padding: [35, 35],
            maxZoom: 13,
          });
        }
      } else {
        const targetCycleMeters = allCycleMeters && allCycleMeters.length > 0 ? allCycleMeters : meters;
        if (targetCycleMeters.length > 0) {
          const bounds = L.latLngBounds(targetCycleMeters.map((m) => [m.lat, m.lng]));
          if (typeof map.flyToBounds === 'function') {
            map.flyToBounds(bounds, {
              padding: [45, 45],
              maxZoom: 13,
              duration: 0.85,
            });
          } else {
            map.fitBounds(bounds, {
              padding: [45, 45],
              maxZoom: 13,
            });
          }
        } else {
          map.flyTo(JOMTIEN_CENTER, 12, { duration: 0.85 });
        }
      }
    }
  }, [activeStatusFilter, selectedCycle, isZoneMode, selectedMeter, allCycleMeters, meters]);

  // Pan to selected meter if changed
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedMeter) return;

    const marker = markerMapRef.current.get(selectedMeter.id);
    if (marker) {
      map.flyTo([selectedMeter.lat, selectedMeter.lng], 16, {
        duration: 0.8,
      });
      marker.openPopup();
    }
  }, [selectedMeter]);

  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const zones = ZONE_BOUNDARIES[selectedCycle] || [];
    if (isZoneMode && zones.length > 0) {
      const allZoneCoords: [number, number][] = zones.flatMap((z) => z.coords);
      const bounds = L.latLngBounds(allZoneCoords);
      if (typeof map.flyToBounds === 'function') {
        map.flyToBounds(bounds, { padding: [35, 35], maxZoom: 13, duration: 0.85 });
      } else {
        map.fitBounds(bounds, { padding: [35, 35], maxZoom: 13 });
      }
    } else {
      map.flyTo(JOMTIEN_CENTER, 12, { duration: 0.85 });
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('เบราว์เซอร์ไม่รองรับการระบุพิกัด GPS');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const map = mapInstanceRef.current;
        if (map) {
          map.flyTo([latitude, longitude], 17);
          L.circleMarker([latitude, longitude], {
            radius: 8,
            color: '#1E88E5',
            fillColor: '#60a5fa',
            fillOpacity: 0.8,
          })
            .addTo(map)
            .bindPopup('พิกัดปัจจุบันของคุณ')
            .openPopup();
        }
      },
      (err) => {
        console.warn('Geolocation error:', err);
      }
    );
  };

  return (
    <div className="relative w-full h-full flex-1 overflow-hidden">
      {/* Map Container */}
      <div
        ref={mapContainerRef}
        className={`w-full h-full ${isPickingLocation ? 'cursor-crosshair' : ''}`}
      />

      {/* Picking Location Banner */}
      {isPickingLocation && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-amber-500 text-purple-950 font-bold text-xs sm:text-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2 border-2 border-white animate-pulse">
          <MapPin className="w-4 h-4 fill-purple-950" />
          <span>คลิกบนแผนที่ ณ จุดที่ต้องการปักหมุดมิเตอร์</span>
        </div>
      )}

      {/* Google Maps-Style Layer Switcher (Bottom-Left above Legend) */}
      <div
        ref={layerControlRef}
        style={{ zIndex: 1150 }}
        className="absolute bottom-11 sm:bottom-13 landscape:bottom-9 left-2 sm:left-3 z-[1150] select-none"
      >
        {/* Expanded Google Maps "Map Type" Visual Picker Card */}
        {showLayerMenu && (
          <div className="mb-2 bg-white/98 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200 p-3 w-[272px] sm:w-[330px] animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Layers className="w-3.5 h-3.5 text-purple-800" />
                <span>ประเภทแผนที่</span>
              </div>
              <button
                type="button"
                onClick={() => setShowLayerMenu(false)}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                title="ปิด"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {MAP_LAYER_OPTIONS.map((opt) => {
                const isActive = tileLayerType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTileLayerType(opt.id);
                      setShowLayerMenu(false);
                    }}
                    className="flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
                  >
                    <div
                      style={{ background: opt.fallbackBg }}
                      className={`relative w-14 h-14 sm:w-[54px] sm:h-[54px] rounded-xl overflow-hidden border-2 transition-all shadow-xs ${
                        isActive
                          ? 'border-[#1a73e8] ring-2 ring-[#1a73e8]/30 scale-105'
                          : 'border-slate-200 group-hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={opt.previewUrl}
                        alt={opt.label}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      {isActive && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#1a73e8] text-white flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] leading-tight text-center ${
                        isActive ? 'font-bold text-[#1a73e8]' : 'font-medium text-slate-600 group-hover:text-slate-900'
                      }`}
                    >
                      {opt.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Square Google Maps Preview Button */}
        {(() => {
          const alternateOption =
            tileLayerType === 'google_hybrid'
              ? MAP_LAYER_OPTIONS.find((o) => o.id === 'google_streets')!
              : MAP_LAYER_OPTIONS.find((o) => o.id === 'google_hybrid')!;
          const activeOption =
            MAP_LAYER_OPTIONS.find((o) => o.id === tileLayerType) || MAP_LAYER_OPTIONS[0];

          return (
            <button
              type="button"
              onClick={() => setShowLayerMenu((prev) => !prev)}
              title={`เปลี่ยนรูปแบบแผนที่ (ปัจจุบัน: ${activeOption.label})`}
              style={{ background: alternateOption.fallbackBg }}
              className={`relative w-12 h-12 sm:w-14 sm:h-14 landscape:w-11 landscape:h-11 rounded-xl overflow-hidden border-2 shadow-lg transition-all active:scale-95 cursor-pointer group ${
                showLayerMenu ? 'border-[#1a73e8] ring-2 ring-[#1a73e8]/35' : 'border-white hover:border-slate-100'
              }`}
            >
              <img
                src={alternateOption.previewUrl}
                alt="เปลี่ยนรูปแบบแผนที่"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <span className="absolute top-1 right-1 w-4.5 h-4.5 rounded bg-white/90 text-slate-700 flex items-center justify-center shadow-2xs">
                <Layers className="w-3 h-3" />
              </span>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-1 py-0.5 text-center">
                <span className="text-[9px] sm:text-[10px] font-bold text-white leading-none drop-shadow">
                  {tileLayerType === 'google_hybrid' ? 'แผนที่' : 'เลเยอร์'}
                </span>
              </div>
            </button>
          );
        })()}
      </div>

      {/* Floating Map Controls in Top-Right */}
      <div className="absolute top-2.5 sm:top-4 right-2.5 sm:right-4 landscape:top-1.5 landscape:right-1.5 z-20 flex flex-col gap-1.5 sm:gap-2 landscape:gap-1">
        {/* Recenter Jomtien */}
        <button
          onClick={handleRecenter}
          title="กลับจุดศูนย์กลาง กฟส.จอมเทียน"
          className="w-9 h-9 sm:w-9 sm:h-9 landscape:w-8 landscape:h-8 bg-white/95 hover:bg-white text-slate-700 hover:text-purple-900 rounded-lg shadow-md border border-slate-200/80 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
        >
          <Crosshair className="w-4.5 h-4.5 sm:w-4.5 sm:h-4.5 landscape:w-4 landscape:h-4" />
        </button>

        {/* GPS Current Location */}
        <button
          onClick={handleGetCurrentLocation}
          title="ระบุตำแหน่งปัจจุบัน GPS"
          className="w-9 h-9 sm:w-9 sm:h-9 landscape:w-8 landscape:h-8 bg-white/95 hover:bg-white text-slate-700 hover:text-purple-900 rounded-lg shadow-md border border-slate-200/80 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
        >
          <Navigation className="w-4.5 h-4.5 sm:w-4 sm:h-4 landscape:w-3.5 landscape:h-3.5 text-emerald-600" />
        </button>
      </div>
    </div>
  );
};
