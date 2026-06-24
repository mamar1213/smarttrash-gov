export type Role = 'warga' | 'petugas' | 'admin';

export interface User {
    id: number;
    name: string;
    email: string;
    role: Role;
    kelurahan: string | null;
    kecamatan: string | null;
    phone: string | null;
    avatar_url: string | null;
    is_active: boolean;
    email_verified_at: string | null;
    created_at: string;
}

export interface TpsStation {
    id: number;
    name: string;
    code: string;
    address: string | null;
    kelurahan: string | null;
    kecamatan: string | null;
    status: 'kosong' | 'normal' | 'penuh' | 'overflow' | 'nonaktif';
    kapasitas_m3: number | null;
    volume_saat_ini: number | null;
    presentase_penuh: number;
    warna_marker: 'green' | 'blue' | 'orange' | 'red' | 'gray';
    jadwal_angkut: string[] | null;
    koordinat: { lat: number; lng: number } | null;
    is_active: boolean;
    jarak_meter?: number;
}

export interface WasteReport {
    id: number;
    reporter_id: number;
    tps_id: number | null;
    address_detail: string | null;
    kategori: string;
    deskripsi: string | null;
    status: 'submitted' | 'verified' | 'in_progress' | 'resolved' | 'rejected';
    priority: 1 | 2 | 3 | 4;
    label_priority: string;
    koordinat: { lat: number; lng: number } | null;
    poin_diberikan: number | null;
    verified_at: string | null;
    resolved_at: string | null;
    created_at: string;
}

export interface UserStats {
    total_poin: number;
    laporan_dibuat: number;
    laporan_verified: number;
    kuis_selesai: number;
    kuis_sempurna: number;
    rank_kelurahan: number | null;
    badges: Array<{ id: string; diraih_at: string }>;
}

export interface CollectionRoute {
    id: number;
    petugas_id: number;
    tanggal: string;
    status: 'pending' | 'active' | 'completed' | 'cancelled';
    tps_sequence: Array<{ tps_id: number; order: number; status: string; tiba_at?: string }>;
    total_distance_m: number | null;
    estimasi_durasi: number | null;
    estimasi_durasi_format: string;
    jarak_format: string;
    polyline: [number, number][];
    engine_used: string | null;
    started_at: string | null;
    completed_at: string | null;
}

export interface PageProps {
    auth: { user: User };
    flash?: { success?: string; error?: string };
    errors?: Record<string, string>;
}
