import { usePermisos } from './usePermisos';

const GESTIONAR_USUARIOS = 'usuarios.gestionar';
const ASIGNAR_ACTIVIDADES = 'actividades.asignar';
const VER_FINANZAS = 'finanzas.ver';

export type RolVista = 'administrador' | 'instructor' | 'aprendiz';

export function useVistaPorRol() {
    const { puede, cargando } = usePermisos();

    const rol: RolVista = puede(GESTIONAR_USUARIOS)
        ? 'administrador'
        : puede(ASIGNAR_ACTIVIDADES)
            ? 'instructor'
            : 'aprendiz';

    return {
        rol,
        cargando,
        verCultivos: true,
        verCosechas: true,
        verFinanzas: rol !== 'aprendiz' || puede(VER_FINANZAS),
    };
}
