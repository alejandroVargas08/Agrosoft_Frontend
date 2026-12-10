/** Los archivos del backend (/uploads/...) se sirven fuera de /api: se arma la URL con el origen del API. */
export const urlArchivo = (ruta?: string | null): string | null => {
    if (!ruta) return null;
    if (/^https?:\/\//.test(ruta)) return ruta;
    try {
        return new URL(ruta, import.meta.env.VITE_API_URL).href;
    } catch {
        return ruta;
    }
};
