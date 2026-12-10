import type { LucideIcon } from 'lucide-react';
import { ClipboardList, Droplets, ScanSearch, Scissors, Sprout, SprayCan, Wheat } from 'lucide-react';

/**
 * Icono y color segun el tipo de actividad, con los colores del resto del
 * sitio: cosecha naranja (como "Total cosechado"), riego azul cielo (agua),
 * fitosanitario violeta (como los fungicidas del inventario).
 */
const ACTIVIDADES: { claves: string[]; icono: LucideIcon; tono: string }[] = [
    { claves: ['cosecha', 'recolec'], icono: Wheat, tono: 'bg-[#FFF3E0] text-[#F16C07]' },
    { claves: ['riego'], icono: Droplets, tono: 'bg-sky-100 text-sky-700' },
    { claves: ['fitosanit', 'fumig', 'fungic', 'control'], icono: SprayCan, tono: 'bg-violet-100 text-violet-700' },
    { claves: ['fertiliz', 'siembra', 'resiembra', 'abono'], icono: Sprout, tono: 'bg-emerald-100 text-emerald-700' },
    { claves: ['monitoreo', 'muestreo', 'inspecc'], icono: ScanSearch, tono: 'bg-blue-100 text-blue-700' },
    { claves: ['labor', 'poda', 'desyerba', 'deshije', 'tutorado', 'plateo'], icono: Scissors, tono: 'bg-amber-100 text-amber-800' },
];

export const iconoActividad = (tipo: string): { icono: LucideIcon; tono: string } => {
    const t = (tipo ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return ACTIVIDADES.find((a) => a.claves.some((k) => t.includes(k)))
        ?? { icono: ClipboardList, tono: 'bg-icon-bg text-primary' };
};
