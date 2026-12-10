import type { ComponentType } from 'react';
import { Bean, Droplets, FlaskConical, Fuel, Wrench } from 'lucide-react';
import {
    IconoAbono, IconoAtomizador, IconoBulto, IconoGuadana, IconoTijeraPodar,
} from './IconosInsumo';

/** Icono y color segun lo que es el insumo (se mira la categoria y el nombre). */
export type Icono = ComponentType<{ size?: number; className?: string }>;

const ICONO_INSUMO: { claves: string[]; icono: Icono; color: string }[] = [
    { claves: ['tijera'], icono: IconoTijeraPodar, color: 'bg-[#FFF3E0] text-[#F16C07]' },
    { claves: ['guadaña', 'guadana', 'desbrozadora'], icono: IconoGuadana, color: 'bg-[#FFF3E0] text-[#F16C07]' },
    { claves: ['abono', 'compost', 'organic'], icono: IconoAbono, color: 'bg-amber-100 text-amber-800' },
    { claves: ['fertiliz', 'nutri', 'foliar'], icono: IconoBulto, color: 'bg-emerald-100 text-emerald-700' },
    { claves: ['fungic', 'insectic', 'herbic', 'plaguic', 'pestic', 'agroquim'], icono: IconoAtomizador, color: 'bg-violet-100 text-violet-700' },
    { claves: ['semilla', 'colino', 'plántula', 'plantula'], icono: Bean, color: 'bg-amber-100 text-amber-700' },
    { claves: ['riego', 'manguera', 'gotero', 'agua'], icono: Droplets, color: 'bg-sky-100 text-sky-700' },
    { claves: ['combustible', 'gasolina', 'aceite'], icono: Fuel, color: 'bg-slate-100 text-slate-700' },
];

export const iconoInsumo = (nombre: string, categoria: string, esHerramienta: boolean): { icono: Icono; color: string } => {
    // Sin tildes: "orgánico" y "organico" encuentran el mismo icono
    const texto = `${nombre} ${categoria}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const hallado = ICONO_INSUMO.find((i) => i.claves.some((c) => texto.includes(c)));
    if (hallado) return hallado;
    return esHerramienta
        ? { icono: Wrench, color: 'bg-[#FFF3E0] text-[#F16C07]' }
        : { icono: FlaskConical, color: 'bg-icon-bg text-primary' };
};
