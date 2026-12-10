/** Modo claro / nocturno. Se guarda en el navegador y se aplica con la clase .dark en <html>. */
export type Tema = 'claro' | 'oscuro';

const CLAVE = 'agrosoft-tema';

export const temaGuardado = (): Tema => {
    try {
        const t = localStorage.getItem(CLAVE);
        if (t === 'claro' || t === 'oscuro') return t;
    } catch { /* sin almacenamiento: claro */ }
    return 'claro';
};

export const aplicarTema = (tema: Tema, suave = false) => {
    const html = document.documentElement;
    if (suave) {
        html.classList.add('cambiando-tema');
        window.setTimeout(() => html.classList.remove('cambiando-tema'), 300);
    }
    html.classList.toggle('dark', tema === 'oscuro');
    try { localStorage.setItem(CLAVE, tema); } catch { /* nada */ }
    window.dispatchEvent(new CustomEvent('agrosoft-tema', { detail: tema }));
};
