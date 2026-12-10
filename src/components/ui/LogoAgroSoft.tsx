/**
 * Logo de AgroSoft: una A con brote arriba, hojas a los lados y surcos de
 * tierra abajo. En vector, para que se vea nítido en cualquier tamaño; el
 * verde del fondo se aviva en modo nocturno, como los botones.
 */
export function LogoAgroSoft({ className = 'w-10 h-10' }: { className?: string }) {
    return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="AgroSoft">
            <rect width="48" height="48" rx="11" className="fill-[#2d7a3e] dark:fill-[#3f9d55]" />
            <path d="M15 35 L24 14 L33 35 M19 27 H29" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M24 14 C20 12 19 8 21 5 C25 7 26 11 24 14 Z" fill="#fff" />
            <path d="M24 14 C27 12 31 12 33 9 C30 7 26 9 24 14 Z" fill="#cdeccf" />
            <path d="M17.5 30 C14 30 12 27 12 24 C15 24 17.5 26.5 17.5 30 Z" fill="#cdeccf" />
            <path d="M30.5 30 C34 30 36 27 36 24 C33 24 30.5 26.5 30.5 30 Z" fill="#cdeccf" />
            <path d="M10 39 C16 37 32 37 38 39 M14 42.5 C19 41 29 41 34 42.5" fill="none" stroke="#cdeccf" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
}
