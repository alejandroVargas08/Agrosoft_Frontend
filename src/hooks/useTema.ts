import { useEffect, useState } from 'react';
import { aplicarTema, temaGuardado, type Tema } from '../utils/tema';

/** El tema actual y cómo cambiarlo; todos los botones quedan sincronizados. */
export function useTema() {
    const [tema, setTema] = useState<Tema>(temaGuardado);

    useEffect(() => {
        const escuchar = (e: Event) => setTema((e as CustomEvent<Tema>).detail);
        window.addEventListener('agrosoft-tema', escuchar);
        return () => window.removeEventListener('agrosoft-tema', escuchar);
    }, []);

    const alternar = () => aplicarTema(tema === 'oscuro' ? 'claro' : 'oscuro', true);
    return { tema, oscuro: tema === 'oscuro', alternar, cambiar: (t: Tema) => aplicarTema(t, true) };
}
