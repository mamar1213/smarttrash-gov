import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';

// ── Types ─────────────────────────────────────────────────────────

export interface TpsPoint {
    id: number;
    name: string;
    code: string;
    address: string | null;
    kelurahan: string | null;
    kecamatan: string | null;
    status: 'kosong' | 'normal' | 'penuh' | 'overflow' | 'nonaktif';
    kapasitas_m3: number | null;
    volume_saat_ini: number | null;
    jadwal_angkut: string[];
    lat: number;
    lng: number;
    jarak_meter?: number;
}

interface Props {
    tpsStations: TpsPoint[];
    userLat?: number | null;
    userLng?: number | null;
    highlightIds?: number[];
    onMarkerClick?: (tps: TpsPoint) => void;
}

// ── Marker factory ────────────────────────────────────────────────

const STATUS_COLOR: Record<string, string> = {
    kosong:   '#16a34a',
    normal:   '#2563eb',
    penuh:    '#ea580c',
    overflow: '#dc2626',
    nonaktif: '#9ca3af',
};

function makeIcon(status: string, highlighted = false): L.DivIcon {
    const fill  = STATUS_COLOR[status] ?? '#2563eb';
    const size  = highlighted ? 26 : 18;
    const ring  = highlighted ? `box-shadow:0 0 0 3px ${fill}44,0 2px 6px rgba(0,0,0,.35)` : 'box-shadow:0 2px 4px rgba(0,0,0,.3)';
    return L.divIcon({
        className: '',
        html: `<div style="width:${size}px;height:${size}px;background:${fill};border:3px solid white;border-radius:50%;${ring}"></div>`,
        iconSize:    [size, size],
        iconAnchor:  [size / 2, size / 2],
        popupAnchor: [0, -(size / 2 + 4)],
    });
}

function makeUserIcon(): L.DivIcon {
    return L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;background:#7c3aed;border:3px solid white;border-radius:50%;box-shadow:0 0 0 4px #7c3aed44,0 2px 6px rgba(0,0,0,.3)"></div>`,
        iconSize:    [16, 16],
        iconAnchor:  [8, 8],
        popupAnchor: [0, -12],
    });
}

// ── Auto-pan ke user location ─────────────────────────────────────

function FlyToUser({ lat, lng }: { lat: number; lng: number }) {
    const map = useMap();
    useEffect(() => {
        map.flyTo([lat, lng], 15, { duration: 1.2 });
    }, [lat, lng, map]);
    return null;
}

// ── Status helpers ────────────────────────────────────────────────

const STATUS_LABEL: Record<string, string>  = { kosong: 'Kosong', normal: 'Normal', penuh: 'Penuh', overflow: 'Meluap', nonaktif: 'Nonaktif' };
const STATUS_BADGE: Record<string, string>  = {
    kosong:   'bg-green-100 text-green-700',
    normal:   'bg-blue-100 text-blue-700',
    penuh:    'bg-orange-100 text-orange-700',
    overflow: 'bg-red-100 text-red-700',
    nonaktif: 'bg-gray-100 text-gray-500',
};

function persenVolume(tps: TpsPoint): number {
    if (!tps.kapasitas_m3 || tps.kapasitas_m3 === 0) return 0;
    return Math.round(((tps.volume_saat_ini ?? 0) / tps.kapasitas_m3) * 100);
}

function formatJadwal(jadwal: string[]): string {
    const MAP: Record<string, string> = {
        senin: 'Sen', selasa: 'Sel', rabu: 'Rab', kamis: 'Kam',
        jumat: 'Jum', sabtu: 'Sab', minggu: 'Min', setiap_hari: 'Setiap hari',
    };
    return jadwal.map(j => MAP[j] ?? j).join(', ');
}

// ── Main Component ────────────────────────────────────────────────

// Surabaya center
const SBY: [number, number] = [-7.2575, 112.7521];

export default function TpsMap({ tpsStations, userLat, userLng, highlightIds = [], onMarkerClick }: Props) {
    return (
        <MapContainer
            center={SBY}
            zoom={13}
            className="w-full h-full"
            zoomControl={true}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Marker TPS */}
            {tpsStations.map(tps => (
                <Marker
                    key={tps.id}
                    position={[tps.lat, tps.lng]}
                    icon={makeIcon(tps.status, highlightIds.includes(tps.id))}
                    eventHandlers={{
                        click: () => onMarkerClick?.(tps),
                    }}
                >
                    <Popup minWidth={220} maxWidth={280}>
                        <div className="text-sm leading-relaxed">
                            <div className="font-semibold text-gray-800 mb-1">{tps.name}</div>
                            <div className="text-xs text-gray-400 mb-2">{tps.code}</div>

                            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${STATUS_BADGE[tps.status]}`}>
                                {STATUS_LABEL[tps.status]}
                            </span>

                            {tps.address && (
                                <p className="text-gray-600 text-xs mb-1">{tps.address}</p>
                            )}

                            {tps.kapasitas_m3 && (
                                <div className="mb-2">
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span>Volume</span>
                                        <span>{persenVolume(tps)}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                                        <div
                                            className="h-1.5 rounded-full transition-all"
                                            style={{
                                                width: `${persenVolume(tps)}%`,
                                                background: STATUS_COLOR[tps.status],
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-0.5">
                                        {tps.volume_saat_ini ?? 0} / {tps.kapasitas_m3} m³
                                    </p>
                                </div>
                            )}

                            {tps.jadwal_angkut.length > 0 && (
                                <p className="text-xs text-gray-500">
                                    Jadwal: {formatJadwal(tps.jadwal_angkut)}
                                </p>
                            )}

                            {tps.jarak_meter !== undefined && (
                                <p className="text-xs font-medium text-purple-600 mt-1">
                                    {tps.jarak_meter >= 1000
                                        ? `${(tps.jarak_meter / 1000).toFixed(1)} km dari lokasi Anda`
                                        : `${tps.jarak_meter} m dari lokasi Anda`}
                                </p>
                            )}
                        </div>
                    </Popup>
                </Marker>
            ))}

            {/* Marker lokasi user */}
            {userLat != null && userLng != null && (
                <>
                    <Marker position={[userLat, userLng]} icon={makeUserIcon()}>
                        <Popup>
                            <span className="text-sm font-medium text-purple-700">Lokasi Anda</span>
                        </Popup>
                    </Marker>
                    <Circle
                        center={[userLat, userLng]}
                        radius={2000}
                        pathOptions={{ color: '#7c3aed', fillColor: '#7c3aed', fillOpacity: 0.05, weight: 1.5, dashArray: '4 4' }}
                    />
                    <FlyToUser lat={userLat} lng={userLng} />
                </>
            )}
        </MapContainer>
    );
}
