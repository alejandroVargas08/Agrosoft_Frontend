import type { SVGProps } from 'react';

/**
 * Dron cuadricoptero visto desde arriba, con el mismo trazo que lucide
 * (24x24, linea de 2). Lucide no trae icono de dron.
 */
export const IconoDron = ({ size = 24, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        {...rest}
    >
        <path d="M7.3 7.3L10 10" /><path d="M16.7 7.3L14 10" />
        <path d="M7.3 16.7L10 14" /><path d="M16.7 16.7L14 14" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="1.2" />
        <circle cx="5.5" cy="5.5" r="2.5" /><circle cx="18.5" cy="5.5" r="2.5" />
        <circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
);
