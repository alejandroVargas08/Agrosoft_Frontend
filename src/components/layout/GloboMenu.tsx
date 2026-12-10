import { useState, type MouseEvent } from 'react';

/**
 * El nombre de cada icono cuando el menú está minimizado: un globo a la
 * derecha del icono. Es "fixed" para que no lo corte el scroll del menú.
 */
export function useGloboMenu() {
    const [globo, setGlobo] = useState<{ texto: string; top: number; left: number } | null>(null);

    const props = (texto: string) => ({
        'aria-label': texto,
        onMouseEnter: (e: MouseEvent<HTMLElement>) => {
            const r = e.currentTarget.getBoundingClientRect();
            setGlobo({ texto, top: r.top + r.height / 2, left: r.right + 10 });
        },
        onMouseLeave: () => setGlobo(null),
    });

    const elemento = globo && (
        <div
            role="tooltip"
            style={{ top: globo.top, left: globo.left }}
            className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-lg"
        >
            {globo.texto}
        </div>
    );

    return { props, elemento };
}
