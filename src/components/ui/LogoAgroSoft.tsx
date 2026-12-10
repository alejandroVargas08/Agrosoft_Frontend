/**
 * Logo de AgroSoft (el que eligió el grupo): la A manuscrita con dos hojas,
 * un dron arriba y los surcos del terreno abajo. En vector; el verde del
 * fondo se aviva en modo nocturno.
 */
export function LogoAgroSoft({ className = 'w-10 h-10' }: { className?: string }) {
    return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="AgroSoft">
            <rect width="48" height="48" rx="11" className="fill-[#2d7a3e] dark:fill-[#3f9d55]" />
            {/* Surcos del terreno */}
            <g fill="none" stroke="#cdeccf" strokeWidth="1.6" strokeLinecap="round">
                <path d="M7 37.5 C15 34.5 33 34.5 41 37.5" />
                <path d="M9 40.5 C17 38 31 38 39 40.5" />
                <path d="M13 43.2 C19 41.5 29 41.5 35 43.2" />
            </g>
            {/* La A con sus hojas */}
            <g transform="translate(0.6 -3.6) scale(0.0318)" fill="none" stroke="#fff" strokeWidth="62" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1035 392 C 992 525 956 680 943 800 C 931 930 941 1118 1062 1178" />
                <path d="M1010 386 C 895 440 802 600 721 790 C 641 970 541 1120 431 1128 C 351 1132 329 1060 346 1000 C 373 880 521 800 701 800 C 801 800 901 816 961 815 C 1050 811 1120 790 1135 730 C 1142 700 1140 680 1140 660 C 1070 664 1012 690 1006 790" />
                <path d="M992 378 C 905 372 852 330 850 250 C 945 258 996 300 992 378 Z" />
            </g>
            {/* El dron */}
            <g transform="translate(13 12)" stroke="#fff" strokeLinecap="round" fill="none">
                <path d="M-5 0 H5" strokeWidth="1.6" />
                <path d="M-7.2 -1.6 H-2.8 M2.8 -1.6 H7.2" strokeWidth="1.2" />
                <path d="M-5 -1.6 V0 M5 -1.6 V0" strokeWidth="1.1" />
                <rect x="-2" y="-0.9" width="4" height="2.6" rx="1" fill="#fff" stroke="none" />
                <path d="M-1.6 1.7 L-2.4 3.2 M1.6 1.7 L2.4 3.2" strokeWidth="1" />
            </g>
        </svg>
    );
}
