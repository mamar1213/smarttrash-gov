import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// ── Types ─────────────────────────────────────────────────────────

export interface RouteStop {
    order: number;
    tps_id: number;
    status: 'pending' | 'selesai' | 'kendala';
    tiba_at: string | null;
    catatan: string | null;
    tps: {
        id: number;
        name: string;
        code: string;
        address: string | null;
        kelurahan: string | null;
        kecamatan: string | null;
        status: string;
        lat: number;
        lng: number;
    } | null;
}

interface Props {
    stops: RouteStop[];
    routeStatus: string;
}

// ── Icon factory ──────────────────────────────────────────────────

const STOP_COLORS = {
    selesai: { bg: '#16a34a', border: '#14532d' },
    kendala: { bg: '#dc2626', border: '#7f1d1d' },
    pending: { bg: '#6b7280', border: '#374151' },
    current: { bg: '#ea580c', border: '#9a3412' },
};

function makeStopIcon(num: number, status: 'pending' | 'selesai' | 'kendala', isCurrent: boolean): L.DivIcon {
    const col = isCurrent ? STOP_COLORS.current : STOP_COLORS[status];
    const size = isCurrent ? 34 : 28;
    const inner = status === 'selesai' ? '✓' : status === 'kendala' ? '!' : String(num);
    return L.divIcon({
        className: '',
        html: `<div style="
            width:${size}px;height:${size}px;
            background:${col.bg};
            border:3px solid white;
            border-radius:50%;
            display:flex;align-items:center;justify-content:center;
            color:white;font-weight:700;font-size:${size > 30 ? 13 : 11}px;
            box-shadow:0 2px 8px rgba(0,0,0,0.35);
            ${isCurrent ? 'outline:3px solid ' + col.bg + '55' : ''}
        ">${inner}</div>`,
        iconSize:    [size, size],
        iconAnchor:  [size / 2, size / 2],
        popupAnchor: [0, -(size / 2 + 4)],
    });
}

// ── Auto-fit bounds ───────────────────────────────────────────────

function FitBounds({ stops }: { stops: RouteStop[] }) {
    const map = useMap();
    useEffect(() => {
        const points = stops.filter(s => s.tps).map(s => [s.tps!.lat, s.tps!.lng] as [number, number]);
        if (points.length > 0) {
            map.fitBounds(L.latLngBounds(points), { padding: [40, 40] });
        }
    }, []);
    return null;
}

// ── Main ──────────────────────────────────────────────────────────

const SBY: [number, number] = [-7.2575, 112.7521];

export default function RouteMap({ stops, routeStatus }: Props) {
    // Index of first "pending" stop = current target
    const currentIdx = stops.findIndex(s => s.status === 'pending');

    // Polyline: coordinates in order
    const polylinePoints: [number, number][] = stops
        .filter(s => s.tps)
        .sort((a, b) => a.order - b.order)
        .map(s => [s.tps!.lat, s.tps!.lng]);

    // Split polyline into done (green) and remaining (gray)
    const donePoints   = polylinePoints.slice(0, currentIdx === -1 ? polylinePoints.length : currentIdx + 1);
    const remainPoints = polylinePoints.slice(currentIdx === -1 ? polylinePoints.length : currentIdx);

    return (
        <MapContainer center={SBY} zoom={13} className="w-full h-full" zoomControl>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitBounds stops={stops} />

            {/* Garis rute yang sudah dilalui */}
            {donePoints.length >= 2 && (
                <Polyline positions={donePoints} pathOptions={{ color: '#16a34a', weight: 4, opacity: 0.8 }} />
            )}
            {/* Garis rute yang belum dilalui */}
            {remainPoints.length >= 2 && (
                <Polyline
                    positions={remainPoints}
                    pathOptions={{ color: '#9ca3af', weight: 3, opacity: 0.6, dashArray: '8 6' }}
                />
            )}

            {/* Markers per stop */}
            {stops.map((stop, idx) => {
                if (!stop.tps) return null;
                const isCurrent = idx === currentIdx;
                return (
                    <Marker
                        key={stop.tps_id}
                        position={[stop.tps.lat, stop.tps.lng]}
                        icon={makeStopIcon(stop.order, stop.status as any, isCurrent)}
                    >
                        <Popup minWidth={200}>
                            <div className="text-sm">
                                <div className="font-semibold text-gray-800 mb-1">
                                    #{stop.order} {stop.tps.name}
                                </div>
                                <div className="text-xs text-gray-400 mb-2">{stop.tps.code}</div>
                                <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${
                                    stop.status === 'selesai' ? 'bg-green-100 text-green-700' :
                                    stop.status === 'kendala' ? 'bg-red-100 text-red-700' :
                                    isCurrent ? 'bg-orange-100 text-orange-700' :
                                    'bg-gray-100 text-gray-600'
                                }`}>
                                    {stop.status === 'selesai' ? '✓ Selesai' :
                                     stop.status === 'kendala' ? '⚠ Kendala' :
                                     isCurrent ? '▶ Tujuan Berikutnya' : 'Menunggu'}
                                </span>
                                {stop.tps.address && (
                                    <p className="text-xs text-gray-500 mt-2">{stop.tps.address}</p>
                                )}
                                {stop.catatan && (
                                    <p className="text-xs text-red-600 mt-1 font-medium">
                                        Kendala: {stop.catatan}
                                    </p>
                                )}
                                {stop.tiba_at && (
                                    <p className="text-xs text-gray-400 mt-1">
                                        {new Date(stop.tiba_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                );
            })}
        </MapContainer>
    );
}
