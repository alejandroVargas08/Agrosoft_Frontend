import { useId } from 'react';

/**
 * Logo de AgroSoft: una A cuya pata izquierda es un tallo con dos hojas, con
 * surcos de cultivo adentro y un dron sobre la pata derecha. En vector, con
 * los colores del proyecto; el verde del fondo se aviva en modo nocturno.
 */
export function LogoAgroSoft({ className = 'w-10 h-10' }: { className?: string }) {
    const campo = useId();
    // El dron va encima de la pata blanca: un borde del color del fondo lo separa
    const fondo = 'fill-[#2d7a3e] dark:fill-[#3f9d55]';
    const recorte = 'stroke-[#2d7a3e] dark:stroke-[#3f9d55]';
    return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="AgroSoft">
            <rect width="48" height="48" rx="11" className={fondo} />
            <defs>
                <clipPath id={campo}>
                    <path d="M60 158 C 76 136 86 118 92 108 L 128 104 L 150 158 Z" />
                </clipPath>
            </defs>
            <g transform="translate(0 0.6) scale(0.24)">
                <g clipPath={`url(#${campo})`} fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round">
                    <path d="M70 132 C 92 122 116 120 140 124" />
                    <path d="M66 144 C 92 134 120 132 146 137" />
                    <path d="M62 156 C 90 146 122 144 152 150" />
                </g>
                <path d="M97 30 L117 30 L163 158 L141 158 Z" fill="#fff" />
                <path d="M134 158 H170" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
                <path d="M46 158 C 72 128 86 82 104 32" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
                <path d="M36 158 H70" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
                <path d="M73 100 C 68 90 62 82 54 75" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
                <path d="M54 75 C 36 71 28 59 26 45 C 42 45 56 55 58 73 Z" fill="#9fd3a6" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
                <path d="M98 52 C 100 34 112 22 130 18 C 130 36 118 50 98 52 Z" fill="#9fd3a6" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
                <path d="M82 112 C 98 103 116 100 132 101" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
                <g className={`${recorte} ${fondo}`} strokeLinecap="round" strokeLinejoin="round" strokeWidth="7">
                    <path d="M122 90 H140 M156 90 H174 M131 90 V97 M165 90 V97 M126 98 H170 M141 103 C 139 109 139 113 142 115 M155 103 C 157 109 157 113 154 115" />
                    <rect x="140" y="94" width="16" height="10" rx="3" />
                </g>
                <g stroke="#fff" strokeLinecap="round" fill="none">
                    <path d="M122 90 H140 M156 90 H174" strokeWidth="3" />
                    <path d="M131 90 V97 M165 90 V97" strokeWidth="3" />
                    <path d="M126 98 H170" strokeWidth="4.5" />
                    <path d="M141 103 C 139 109 139 113 142 115 M155 103 C 157 109 157 113 154 115" strokeWidth="3" />
                </g>
                <rect x="140" y="94" width="16" height="10" rx="3" fill="#fff" />
            </g>
        </svg>
    );
}
