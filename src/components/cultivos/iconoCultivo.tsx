import type { ComponentType, SVGProps } from 'react';
import { Banana, Bean, Citrus, Grape, Leaf } from 'lucide-react';

type Icono = ComponentType<{ size?: number; className?: string }>;

/** Aguacate partido con su semilla, con el trazo de lucide (que no lo trae). */
export const IconoAguacate = ({ size = 24, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        {...rest}
    >
        <path d="M12 2.5c-2.6 0-4 2.3-4.6 5.2C6.4 9.5 5 11.4 5 14.5c0 4.1 3.1 7 7 7s7-2.9 7-7c0-3.1-1.4-5-2.4-6.8C16 4.8 14.6 2.5 12 2.5z" />
        <circle cx="12" cy="15" r="2.8" />
    </svg>
);

/** Icono y color segun el cultivo (se mira el nombre). Los que no esten, la hoja verde. */
const CULTIVOS: { claves: string[]; icono: Icono; tono: string }[] = [
    { claves: ['cafe', 'café'], icono: Bean, tono: 'bg-amber-100 text-amber-800' },
    { claves: ['aguacate'], icono: IconoAguacate, tono: 'bg-green-100 text-green-700' },
    { claves: ['lulo', 'naranja', 'limon', 'limón', 'mandarina', 'citric'], icono: Citrus, tono: 'bg-[#FFF3E0] text-[#F16C07]' },
    { claves: ['mora', 'uva', 'fresa', 'arandano', 'arándano'], icono: Grape, tono: 'bg-purple-100 text-purple-700' },
    { claves: ['platano', 'plátano', 'banano', 'guineo'], icono: Banana, tono: 'bg-[#FFFAD1] text-[#E6B800]' },
];

export const iconoCultivo = (nombre: string): { icono: Icono; tono: string } => {
    const n = nombre.toLowerCase();
    return CULTIVOS.find((c) => c.claves.some((k) => n.includes(k))) ?? { icono: Leaf, tono: 'bg-icon-bg text-primary' };
};
