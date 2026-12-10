/**
 * Logo de AgroSoft (el que eligió el grupo): una A manuscrita de un solo trazo
 * con dos hojas. En vector, con el trazo engrosado para que se lea bien en el
 * menú y en la pestaña; el verde del fondo se aviva en modo nocturno.
 */
export function LogoAgroSoft({ className = 'w-10 h-10' }: { className?: string }) {
    return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="AgroSoft">
            <rect width="48" height="48" rx="11" className="fill-[#2d7a3e] dark:fill-[#3f9d55]" />
            <g transform="translate(-2.6 -1.6) scale(0.0362)" fill="none" stroke="#fff" strokeWidth="56" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1035 392 C 992 525 956 680 943 800 C 931 930 941 1118 1062 1178" />
                <path d="M1010 386 C 895 440 802 600 721 790 C 641 970 541 1120 431 1128 C 351 1132 329 1060 346 1000 C 373 880 521 800 701 800 C 801 800 901 816 961 815 C 1050 811 1120 790 1135 730 C 1142 700 1140 680 1140 660 C 1070 664 1012 690 1006 790" />
                <path d="M992 378 C 905 372 852 330 850 250 C 945 258 996 300 992 378 Z" />
            </g>
        </svg>
    );
}
