import type { SVGProps } from 'react';

/**
 * Iconos propios para el inventario, con el mismo trazo que lucide
 * (24x24, linea de 2, puntas redondas) para que convivan con los demas.
 * Lucide no trae bulto, abono, guadana ni tijera de podar.
 */
type Props = SVGProps<SVGSVGElement> & { size?: number };

const Base = ({ size = 24, children, ...rest }: Props) => (
    <svg
        xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        {...rest}
    >
        {children}
    </svg>
);

/** Bulto de fertilizante amarrado arriba, con una hoja estampada. */
export const IconoBulto = (p: Props) => (
    <Base {...p}>
        <path d="M8 6.5L6.5 3.5" /><path d="M16 6.5l1.5-3" /><path d="M7 6.5h10" />
        <path d="M7 6.5c-1.6 2.6-2 8-1.3 12.6A2 2 0 0 0 7.7 21h8.6a2 2 0 0 0 2-1.9c.7-4.6.3-10-1.3-12.6" />
        <path d="M10 16.5c0-2.4 1.6-4 4-4 0 2.4-1.6 4-4 4z" /><path d="M10 16.5l1.6-1.6" />
    </Base>
);

/** Monton de abono con una planta naciendo. */
export const IconoAbono = (p: Props) => (
    <Base {...p}>
        <path d="M3 20h18" /><path d="M5 20c1-3.6 3.6-5.6 7-5.6s6 2 7 5.6" /><path d="M12 14.4V9.5" />
        <path d="M12 11.5c-2.6 0-4.2-1.6-4.2-4.2 2.6 0 4.2 1.6 4.2 4.2z" />
        <path d="M12 9.8c0-2.6 1.6-4.2 4.2-4.2 0 2.6-1.6 4.2-4.2 4.2z" />
        <path d="M8 18h.01" /><path d="M15.5 17.5h.01" /><path d="M12 18.5h.01" />
    </Base>
);

/** Atomizador rociando: fungicidas, insecticidas, herbicidas. */
export const IconoAtomizador = (p: Props) => (
    <Base {...p}>
        <path d="M7.5 12h7a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z" />
        <path d="M9 12V9h4v3" /><path d="M8 9V6.5a1 1 0 0 1 1-1h6l1.5 1.5H16" /><path d="M13.5 9l1 2" />
        <path d="M19 4h.01" /><path d="M20.5 6.5h.01" /><path d="M19 9h.01" /><path d="M9.5 16h3" />
    </Base>
);

/** Tijera de podar (podadora de mano). */
export const IconoTijeraPodar = (p: Props) => (
    <Base {...p}>
        <path d="M12 10.5L9.2 2.5c2.6.6 4.2 3.8 2.8 8z" />
        <path d="M12 10.5c.6-3 2.6-5.2 5.2-5.4-.3 2.6-2.4 4.8-5.2 5.4z" />
        <path d="M11 11.5L6.3 20a1.4 1.4 0 0 0 2.4 1.4L12.2 13" />
        <path d="M13 11.5L17.7 20a1.4 1.4 0 0 1-2.4 1.4L11.8 13" />
        <circle cx="12" cy="11.3" r=".9" />
    </Base>
);

/** Guadana: motor arriba, manubrio y disco de corte abajo. */
export const IconoGuadana = (p: Props) => (
    <Base {...p}>
        <path d="M18 5L7.5 15.5" /><path d="M15.5 2.5l4 4-2 2-4-4z" /><path d="M9.5 8.5l5 5" />
        <path d="M8 10l1.5-1.5" /><path d="M14.5 13.5L16 12" /><path d="M2.5 15.5a5 5 0 0 1 6-1" />
        <circle cx="5.5" cy="18.5" r="3" /><circle cx="5.5" cy="18.5" r=".5" />
    </Base>
);
