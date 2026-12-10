import { useEffect, useState } from 'react';

/** Menú lateral completo o solo iconos (en computador). Se recuerda en el navegador. */
const CLAVE = 'agrosoft-menu-compacto';

const leer = () => {
    try { return localStorage.getItem(CLAVE) === '1'; } catch { return false; }
};

export function useMenuCompacto() {
    const [compacto, setCompacto] = useState(leer);

    useEffect(() => {
        const escuchar = (e: Event) => setCompacto((e as CustomEvent<boolean>).detail);
        window.addEventListener('agrosoft-menu', escuchar);
        return () => window.removeEventListener('agrosoft-menu', escuchar);
    }, []);

    const alternar = () => {
        const nuevo = !compacto;
        try { localStorage.setItem(CLAVE, nuevo ? '1' : '0'); } catch { /* nada */ }
        window.dispatchEvent(new CustomEvent('agrosoft-menu', { detail: nuevo }));
    };

    return { compacto, alternar };
}
