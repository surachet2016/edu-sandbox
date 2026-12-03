import React, { useEffect, useRef, useState } from 'react';
import type { School } from '../types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  RotateCcw, 
  MapPin
} from 'lucide-react';

interface NarathiwatGISMapProps {
  schools: School[];
  selectedSchool?: School | null;
  onSelectSchool?: (school: School) => void;
  heightClass?: string;
}

export const NarathiwatGISMap: React.FC<NarathiwatGISMapProps> = ({
  schools,
  selectedSchool,
  onSelectSchool,
  heightClass = 'h-[440px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const [mapTile, setMapTile] = useState<'street' | 'osm' | 'satellite'>('street');

  // Center of Narathiwat Province
  const defaultCenter: L.LatLngExpression = [6.32, 101.78];
  const defaultZoom = 10;

  const getTileConfig = (type: string) => {
    switch (type) {
      case 'satellite':
        return {
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          options: { maxZoom: 18 }
        };
      case 'osm':
        return {
          url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
          options: { maxZoom: 18, subdomains: ['a', 'b', 'c'] }
        };
      case 'street':
      default:
        return {
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
          options: { maxZoom: 18 }
        };
    }
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: defaultCenter,
        zoom: defaultZoom,
        zoomControl: true,
        attributionControl: false,
      });

      // Base tile layer (100% Free - No API Key Required)
      const config = getTileConfig(mapTile);
      L.tileLayer(config.url, config.options).addTo(map);

      // Invalidate size to ensure immediate complete rendering
      setTimeout(() => {
        map.invalidateSize();
      }, 250);

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Handle Tile Switch
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Remove existing tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    const config = getTileConfig(mapTile);
    L.tileLayer(config.url, config.options).addTo(map);
  }, [mapTile]);

  // Update Markers when schools change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Clear existing markers
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    const bounds = L.latLngBounds([]);

    schools.forEach((sch) => {
      if (!sch.lat || !sch.lng) return;

      const isOpec = sch.affiliation?.includes('เอกชน') || sch.affiliation?.includes('สช');
      const isSpm = sch.affiliation?.includes('มัธยม');
      
      const bgColor = isOpec 
        ? '#9333ea' // Purple
        : isSpm 
        ? '#2563eb' // Blue
        : '#059669'; // Emerald

      const iconSymbol = sch.isCoreSchool ? '★' : isOpec ? '🕌' : '🏫';

      // Custom DivIcon
      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div style="
            background-color: ${bgColor};
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: 2.5px solid white;
            box-shadow: 0 4px 10px rgba(0,0,0,0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 14px;
            font-weight: bold;
            cursor: pointer;
            transition: transform 0.2s;
          " onmouseover="this.style.transform='scale(1.2)'" onmouseout="this.style.transform='scale(1)'">
            ${iconSymbol}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18],
      });

      const marker = L.marker([sch.lat, sch.lng], { icon: customIcon }).addTo(map);

      // Popup Content
      const popupHtml = `
        <div style="font-family: system-ui, sans-serif; min-width: 210px; max-width: 260px; line-height: 1.4;">
          <div style="font-size: 13px; font-weight: 800; color: #0f172a; margin-bottom: 3px;">
            ${sch.name}
          </div>
          ${sch.nameJawi ? `<div style="font-size: 12px; color: #059669; font-family: serif; text-align: right; margin-bottom: 4px;" dir="rtl">${sch.nameJawi}</div>` : ''}
          <div style="font-size: 11px; font-weight: 600; color: ${bgColor}; margin-bottom: 6px;">
            ${sch.affiliation || 'สังกัดกระทรวงศึกษาธิการ'}
          </div>
          <div style="font-size: 11px; color: #475569; margin-bottom: 4px;">
            📍 อ.${sch.district} จ.${sch.province} (รหัส: ${sch.code})
          </div>
          ${sch.directorName ? `<div style="font-size: 10px; color: #64748b; margin-bottom: 2px;">👤 ผอ.: ${sch.directorName}</div>` : ''}
          ${sch.coordinatorName ? `<div style="font-size: 10px; color: #64748b; margin-bottom: 6px;">📞 ประสานงาน: ${sch.coordinatorName}</div>` : ''}
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px; display: flex; justify-content: space-between; font-size: 11px; margin-top: 6px;">
            <div>
              <span style="color: #64748b;">นักเรียน:</span>
              <strong style="color: #0f172a;"> ${sch.studentCount.toLocaleString()}</strong>
            </div>
            <div>
              <span style="color: #64748b;">ความเสี่ยง:</span>
              <strong style="color: #e11d48;"> ${sch.dropoutRiskRate}%</strong>
            </div>
          </div>
          <div style="font-size: 9px; color: #94a3b8; font-family: monospace; margin-top: 6px; text-align: right;">
            GPS: ${sch.lat.toFixed(5)}, ${sch.lng.toFixed(5)}
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        onSelectSchool?.(sch);
      });

      markersRef.current[sch.id] = marker;
      bounds.extend([sch.lat, sch.lng]);
    });

    // Auto-fit to all schools if we have markers
    if (schools.length > 0 && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 12 });
    }
  }, [schools]);

  // Pan to selected school if passed
  useEffect(() => {
    if (!selectedSchool || !mapInstanceRef.current) return;
    const marker = markersRef.current[selectedSchool.id];
    if (marker && selectedSchool.lat && selectedSchool.lng) {
      mapInstanceRef.current.flyTo([selectedSchool.lat, selectedSchool.lng], 13, { duration: 1.2 });
      marker.openPopup();
    }
  }, [selectedSchool]);

  const handleResetView = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setView(defaultCenter, defaultZoom, { animate: true });
  };

  return (
    <div className={`relative ${heightClass} w-full rounded-2xl overflow-hidden border border-slate-300 shadow-inner bg-slate-100 flex flex-col`}>
      {/* Top Floating Controls */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 shadow-md text-xs">
        <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
        <span className="font-bold text-slate-800">
          จ.นราธิวาส ({schools.length} โรงเรียน)
        </span>
        <span className="text-[10px] text-slate-400 font-mono">EPSG:4326</span>
      </div>

      {/* Map Tile & Reset Controls */}
      <div className="absolute top-3 right-3 z-[1000] flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1 rounded-xl border border-slate-200 shadow-md text-xs">
        <button
          onClick={() => setMapTile('street')}
          className={`px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer text-[11px] ${
            mapTile === 'street' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
          title="แผนที่ถนนและภูมิศาสตร์ (Esri World Street Map)"
        >
          แผนที่ปกติ
        </button>
        <button
          onClick={() => setMapTile('satellite')}
          className={`px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer text-[11px] ${
            mapTile === 'satellite' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
          title="ภาพถ่ายดาวเทียมจริงความละเอียดสูง (Esri Satellite Imagery)"
        >
          ดาวเทียม
        </button>
        <button
          onClick={() => setMapTile('osm')}
          className={`px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer text-[11px] ${
            mapTile === 'osm' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
          title="แผนที่ OpenStreetMap (ภาษาไทย / เส้นทางชุมชน)"
        >
          OSM (ไทย)
        </button>

        <div className="w-[1px] h-4 bg-slate-200 mx-0.5"></div>

        <button
          onClick={handleResetView}
          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition-colors cursor-pointer"
          title="รีเซ็ตมุมมองแผนที่จังหวัดนราธิวาส"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Actual Leaflet Map View Container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Bottom Floating Legend Bar */}
      <div className="absolute bottom-3 left-3 right-3 z-[1000] flex items-center justify-between bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-200 shadow-md text-[11px] font-semibold flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span className="text-slate-500 font-bold">สัญลักษณ์:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-blue-600 text-white text-[9px] flex items-center justify-center font-bold shadow-xs">★</span>
            <span className="text-slate-700">สพม. มัธยม ({schools.filter(s => s.affiliation?.includes('มัธยม')).length})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white text-[9px] flex items-center justify-center font-bold shadow-xs">🏫</span>
            <span className="text-slate-700">สพป. ประถม ({schools.filter(s => s.affiliation?.includes('ประถม') || s.affiliation?.includes('สพป')).length})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-purple-600 text-white text-[9px] flex items-center justify-center font-bold shadow-xs">🕌</span>
            <span className="text-slate-700">สช. เอกชน ({schools.filter(s => s.affiliation?.includes('เอกชน') || s.affiliation?.includes('สช')).length})</span>
          </div>
        </div>

        <div className="text-slate-400 text-[10px] hidden sm:block">
          💡 คลิกที่หมุดบนแผนที่เพื่อดูข้อมูลโรงเรียนและพิกัด GPS จริง
        </div>
      </div>
    </div>
  );
};
