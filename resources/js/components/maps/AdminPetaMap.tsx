import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// ── Types ─────────────────────────────────────────────────────────
interface TpsPoint {
    id: number; name: string; code: string; address: string | null;
    kelurahan: string | null; kecamatan: string | null; status: string;
    kapasitas_m3: number | null; volume_saat_ini: number | null;
    lat: number; lng: number;
}
interface LaporanPoint {
    id: number; kategori: string; status: string; priority: number;
    created_at: string; lat: number; lng: number; reporter_name: string;
}
interface Props {
    tpsPoints: TpsPoint[];
    laporanPoints: LaporanPoint[];
    showLaporan: boolean;
    filterStatus: string;
}

// ── Config ────────────────────────────────────────────────────────
const TPS_COLORS: Record<string, string> = {
    kosong: '#16a34a', normal: '#2563eb', penuh: '#ea580c', overflow: '#dc2626', nonaktif: '#9ca3af',
};
const TPS_LABELS: Record<string, string> = {
    kosong: 'Kosong', normal: 'Normal', penuh: 'Penuh', overflow: 'Meluap', nonaktif: 'Nonaktif',
};
const LAPORAN_STATUS_COLORS: Record<string, string> = {
    submitted: '#3b82f6', verified: '#8b5cf6', in_progress: '#f97316', resolved: '#16a34a', rejected: '#9ca3af',
};

function tglShort(iso: string) {
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function persenVolume(tps: TpsPoint): number {
    if (!tps.kapasitas_m3) return 0;
    return Math.round(((tps.volume_saat_ini ?? 0) / tps.kapasitas_m3) * 100);
}

function createTpsIcon(status: string, vol: number) {
    const color = TPS_COLORS[status] ?? '#6b7280';
    const ring = vol >= 80 ? '#dc2626' : 'white';
    return L.divIcon({
        className: '',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        html: `<div style="
            width:30px;height:30px;border-radius:50%;
            background:${color};border:3px solid ${ring};
            display:flex;align-items:center;justify-content:center;
            font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,.35);
            cursor:pointer;
        ">🗑️</div>`,
    });
}

// ── Map ────────────────────────────────────────────────────────────
export default function AdminPetaMap({ tpsPoints, laporanPoints, showLaporan, filterStatus }: Props) {
    const visibleTps = tpsPoints.filter(t => {
        if (!t.lat || !t.lng) return false;
        return filterStatus === 'all' || t.status === filterStatus;
    });

    return (
        <MapContainer
            center={[-7.2575, 112.7521]}
            zoom={12}
            style={{ width: '100%', height: '100%' }}
            className="rounded-xl"
        >
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
            />

            {/* TPS Markers */}
            {visibleTps.map(tps => (
                <CircleMarker
                    key={`tps-${tps.id}`}
                    center={[tps.lat, tps.lng]}
                    radius={14}
                    pathOptions={{
                        fillColor: TPS_COLORS[tps.status] ?? '#6b7280',
                        color: persenVolume(tps) >= 80 ? '#dc2626' : 'white',
                        weight: 2.5,
                        fillOpacity: 0.9,
                    }}
                >
                    <Popup minWidth={200}>
                        <div className="text-sm">
                            <div className="font-bold text-gray-800 mb-1">{tps.name}</div>
                            <div className="text-xs text-gray-500 mb-2">{tps.kecamatan} · {tps.code}</div>
                            <div className="flex items-center gap-2 mb-2">
                                <span
                                    className="text-xs px-2 py-0.5 rounded-full text-white font-semibold"
                                    style={{ background: TPS_COLORS[tps.status] }}
                                >
                                    {TPS_LABELS[tps.status]}
                                </span>
                            </div>
                            {tps.kapasitas_m3 && (
                                <div>
                                    <div className="text-xs text-gray-500 mb-1">
                                        Volume: {tps.volume_saat_ini ?? 0}/{tps.kapasitas_m3} m³ ({persenVolume(tps)}%)
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2">
                                        <div
                                            className="h-2 rounded-full"
                                            style={{
                                                width: `${persenVolume(tps)}%`,
                                                background: persenVolume(tps) >= 80 ? '#dc2626' : persenVolume(tps) >= 60 ? '#ea580c' : '#16a34a'
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                            <a
                                href="/admin/tps"
                                className="block mt-2 text-xs text-blue-600 hover:underline text-center"
                            >
                                Edit Status →
                            </a>
                        </div>
                    </Popup>
                </CircleMarker>
            ))}

            {/* Laporan Markers */}
            {showLaporan && laporanPoints.map(r => (
                <CircleMarker
                    key={`laporan-${r.id}`}
                    center={[r.lat, r.lng]}
                    radius={6}
                    pathOptions={{
                        fillColor: LAPORAN_STATUS_COLORS[r.status] ?? '#6b7280',
                        color: 'white',
                        weight: 1.5,
                        fillOpacity: 0.85,
                    }}
                >
                    <Popup minWidth={160}>
                        <div className="text-sm">
                            <div className="font-semibold text-gray-800 mb-0.5">{r.kategori}</div>
                            <div className="text-xs text-gray-500">Oleh: {r.reporter_name}</div>
                            <div className="text-xs text-gray-500">{tglShort(r.created_at)}</div>
                            <div className="mt-1">
                                <span
                                    className="text-xs px-1.5 py-0.5 rounded-full text-white"
                                    style={{ background: LAPORAN_STATUS_COLORS[r.status] }}
                                >
                                    {r.status}
                                </span>
                            </div>
                            <a href="/admin/laporan" className="block mt-1 text-xs text-blue-600 hover:underline">Lihat laporan →</a>
                        </div>
                    </Popup>
                </CircleMarker>
            ))}
        </MapContainer>
    );
}
