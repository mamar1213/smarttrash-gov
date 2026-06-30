import {
    Send, CheckCircle2, Loader2, CheckCheck, XCircle,
    type LucideIcon,
} from 'lucide-react';

export interface StatusConfig {
    label: string;
    badge: string;
    iconClass: string;
    Icon: LucideIcon;
    spin?: boolean;
}

export const STATUS_CONFIG: Record<string, StatusConfig> = {
    submitted:   { label: 'Terkirim',     badge: 'bg-blue-100/80 text-blue-700',     iconClass: 'text-blue-500',   Icon: Send         },
    verified:    { label: 'Diverifikasi', badge: 'bg-purple-100/80 text-purple-700', iconClass: 'text-purple-500', Icon: CheckCircle2 },
    in_progress: { label: 'Diproses',     badge: 'bg-orange-100/80 text-orange-700', iconClass: 'text-orange-500', Icon: Loader2,      spin: true },
    resolved:    { label: 'Selesai',      badge: 'bg-green-100/80 text-green-700',   iconClass: 'text-green-600',  Icon: CheckCheck   },
    rejected:    { label: 'Ditolak',      badge: 'bg-red-100/80 text-red-700',       iconClass: 'text-red-500',    Icon: XCircle      },
};
