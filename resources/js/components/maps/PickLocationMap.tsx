import { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, Circle } from 'react-leaflet';
import L from 'leaflet';

// ── Types ─────────────────────────────────────────────────────────

export interface TpsMarker {
    id: number;
    name: string;
    status: string;
    lat: number;
    lng: number;
}

interface Props {
    onLocationPick: (lat: number, lng: number) => void;
    pickedLat: number | null;
    pickedLng: number | null;
    tpsMarkers?: TpsMarker[];
    userLat?: number | null;
    userLng?: number | null;
}

// ── Icons ─────────────────────────────────────────────────────────

const PIN_ICON = L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;background:#dc2626;border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 3px 8px rgba(0,0,0,0.35)"></div>`,
    iconSize:    [28, 28],
    iconAnchor:  [14, 28],
    popupAnchor: [0, -30],
});

const USER_ICON = L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;background:#7c3aed;border:3px solid white;border-radius:50%;box-shadow:0 0 0 4px #7c3aed33"></div>`,
    iconSize:    [14, 14],
    iconAnchor:  [7, 7],
});

const TPS_STATUS_COLOR: Record<string, string> = {
    kosong: '#16a34a', normal: '#2563eb', penuh: '#ea580c', overflow: '#dc2626',
};

function tpsIcon(status: string): L.DivIcon {
    const c = TPS_STATUS_COLOR[status] ?? '#6b7280';
    return L.divIcon({
        className: '',
        html: `<div style="width:10px;height:10px;background:${c};border:2px solid white;border-radius:50%;box-shadow:0 1px 3px rgba(0,0,0,.3)"></div>`,
        iconSize: [10, 10],
        iconAnchor: [5, 5],
    });
}

// ── Click handler inside map ──────────────────────────────────────

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
    useMapEvents({
        click(e) { onPick(e.latlng.lat, e.latlng.lng); },
    });
    return null;
}

// ── Main Component ────────────────────────────────────────────────

const SBY: [number, number] = [-7.2575, 112.7521];

export default function PickLocationMap({ onLocationPick, pickedLat, pickedLng, tpsMarkers = [], userLat, userLng }: Props) {
    return (
        <MapContainer center={SBY} zoom={13} className="w-full h-full" zoomControl>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <ClickHandler onPick={onLocationPick} />

            {/* Lokasi yang dipilih */}
            {pickedLat !== null && pickedLng !== null && (
                <>
                    <Marker position={[pickedLat, pickedLng]} icon={PIN_ICON} />
                    <Circle
                        center={[pickedLat, pickedLng]}
                        radius={150}
                        pathOptions={{ color: '#dc2626', fillColor: '#dc2626', fillOpacity: 0.1, weight: 1.5 }}
                    />
                </>
            )}

            {/* Lokasi user */}
            {userLat != null && userLng != null && (
                <Marker position={[userLat, userLng]} icon={USER_ICON} />
            )}

            {/* TPS markers (kecil, referensi) */}
            {tpsMarkers.map(t => (
                <Marker key={t.id} position={[t.lat, t.lng]} icon={tpsIcon(t.status)} />
            ))}
        </MapContainer>
    );
}
