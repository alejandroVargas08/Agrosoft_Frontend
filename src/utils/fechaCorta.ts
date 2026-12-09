/** "2026-12-19" -> "19 dic 2026", sin correr el dia por la zona horaria. */
export const fechaCorta = (iso?: string | null) => {
    if (!iso) return '';
    const [anio, mes, dia] = iso.slice(0, 10).split('-').map(Number);
    if (!anio || !mes || !dia) return iso;
    return new Date(anio, mes - 1, dia).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
};
